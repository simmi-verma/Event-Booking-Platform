# Event Booking Platform: Action Flows & Code Mechanics

This document explains the runtime flows of the Event Booking Platform and details how the individual files work together.

---

## 1. Application Execution Flows

### Flow A: Creating a New Event
When an organizer logs in and publishes a new event, the system executes the following steps:

```mermaid
sequenceDiagram
    autonumber
    actor Organizer
    participant UI as React UI (OrganizerForm)
    participant App as React App (App.jsx)
    participant Django as Django Router (urls.py)
    participant API as Django API ViewSet (api.py)
    participant DB as SQLite Database

    Organizer->>UI: Fills inputs & clicks "Create & Publish Event"
    UI->>App: onSubmit triggers onAddEvent(e)
    App->>App: Validates required inputs & sets submitting=true
    App->>Django: POST /api/events/ with event payload
    Django->>API: routes to EventViewSet (ModelViewSet)
    API->>API: EventSerializer validates data types & formats
    API->>DB: Saves new Event record
    DB-->>API: Confirms Event saved (ID generated)
    API-->>App: Sends HTTP 201 Created with saved event JSON
    App->>App: Resets form inputs & sets successMsg
    App->>App: Calls fetchEvents() to pull updated listings
    App->>UI: Renders updated event list
```

1.  **Form Input**: The organizer fills in Title, Category, Description, Date/Time, Capacity, Venue, City, and Price in [OrganizerForm.jsx](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/frontend/src/components/OrganizerForm.jsx).
2.  **Submit Handler**: Pressing "Create" fires `onSubmit`, calling `onAddEvent(e)` in [App.jsx](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/frontend/src/components/App.jsx).
3.  **Client-Side Validation**: `App.jsx` checks if all fields are filled, toggles `submitting: true`, and clears alerts.
4.  **API Call**: An `axios.post('/api/events/', ...)` request is fired with the event metadata.
5.  **Django Route**: Routed via the main URLs to the REST API router in [leads/urls.py](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/leads/urls.py), mapping directly to `EventViewSet` in [leads/api.py](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/leads/api.py).
6.  **Validation & Save**: `EventSerializer` validates the types (e.g. converting price string to decimal). If correct, DRF saves the instance to SQLite.
7.  **Response & Refresh**: The server returns `201 Created` with the JSON. React catches it, resets the form inputs, sets `successMsg: "Event created successfully!"`, and triggers `fetchEvents()` to refresh the dashboard.

---

### Flow B: Booking/Reserving Tickets
What happens when an attendee registers for an event:

```mermaid
sequenceDiagram
    autonumber
    actor Attendee
    participant UI as React UI (BookingModal)
    participant App as React App (App.jsx)
    participant API as Django API ViewSet (api.py)
    participant Serializer as BookingSerializer (serializers.py)
    participant DB as SQLite Database

    Attendee->>UI: Enters Name, Email, Qty & clicks "Pay"
    UI->>App: onSubmit triggers onBookTicket(e)
    App->>API: POST /api/bookings/ with booking payload
    API->>Serializer: Validates booking data
    Note over Serializer: validate() checks if (booked + requested) > capacity
    alt Over capacity
        Serializer-->>API: Raises ValidationError
        API-->>App: Returns HTTP 400 Bad Request
        App->>Attendee: Renders "Overbooking error: Not enough seats..."
    else Capacity Available
        Serializer-->>API: Validation passes
        API->>API: perform_create generates ticket_code (TICKET-XXXX)
        API->>DB: Saves Booking & updates Event.booked_tickets
        DB-->>API: Commits transactions
        API-->>App: Returns HTTP 201 with ticket JSON (including ticket_code)
        App->>App: Toggles latestTicket state & displays QR Code modal
    end
```

1.  **Form Input**: The user enters their Name, Email, and ticket Quantity in [BookingModal.jsx](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/frontend/src/components/BookingModal.jsx).
2.  **Submit Handler**: Pressing "Pay & Confirm" triggers `onBookTicket(e)` in [App.jsx](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/frontend/src/components/App.jsx).
3.  **API Call**: Triggers `axios.post('/api/bookings/', { event, attendee_name, email, quantity })`.
4.  **DRF Serializer Validation**:
    * The input passes through `BookingSerializer.validate(data)` in [leads/serializers.py](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/leads/serializers.py).
    * It checks: `event.booked_tickets + quantity > event.capacity`. If true, it raises a `ValidationError` ("Overbooking error: Not enough seats remaining.").
5.  **Create & Save Override**:
    * If validation succeeds, `BookingViewSet.perform_create` in [leads/api.py](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/leads/api.py) is called.
    * It generates a random ticket code: `TICKET-<8-chars-hash>`.
    * It saves the booking, then increments the event's `booked_tickets` count and updates the database.
6.  **Ticket & QR Code Display**:
    * The API returns the ticket JSON.
    * React sets `latestTicket` to the response data, clearing inputs.
    * The modal renders an image calling `https://api.qrserver.com/` pointing to the ticket code, displaying a valid check-in QR code.

---

### Flow C: Filtering/Searching Events
1.  **Inputs changed**: The user updates a filter (e.g. selects "Technology" or types "NY") in [FilterBar.jsx](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/frontend/src/components/FilterBar.jsx).
2.  **Filter triggers**: Invokes `handleFilterChange(e)` in `App.jsx`, which saves the search values to state, and runs a callback to `fetchEvents()`.
3.  **Query Parameter construction**: `fetchEvents()` compiles a list of parameters: `?category=Technology&location=NY`.
4.  **API Call**: Fires `axios.get('/api/events/?category=Technology&location=NY')`.
5.  **Django filtering logic**:
    * Mapped to `EventViewSet.get_queryset()` in [leads/api.py](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/leads/api.py).
    * Extracts parameters and applies filters:
      ```python
      if category: queryset = queryset.filter(category__iexact=category)
      if location: queryset = queryset.filter(location__icontains=location)
      if date:     queryset = queryset.filter(date__gte=date)
      ```
6.  **Update UI**: Returned array updates `state.events` and redraws the cards.

---

## 2. Key Code Files and Line-by-Line Detail

### Backend Models: [leads/models.py](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/leads/models.py)
Defines the database schemas for storing event and booking details.

```python
from django.db import models

class Event(models.Model):
    title = models.CharField(max_length=200)               # Title string, max 200 chars
    description = models.TextField(blank=True)             # Long description, optional
    date = models.DateTimeField()                          # Date and time of the event
    venue = models.CharField(max_length=200)               # Venue location details (e.g. Hall A)
    capacity = models.IntegerField()                        # Maximum number of tickets available
    booked_tickets = models.IntegerField(default=0)        # Number of tickets sold, starts at 0
    category = models.CharField(max_length=100)            # Classification tag
    location = models.CharField(max_length=200)            # City or country string
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00) # Price per ticket

    def __str__(self):
        return self.title                                  # Return the title as the object name

class Booking(models.Model):
    # Foreign key links each booking to an Event; cascades delete and enables event.bookings search
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='bookings')
    attendee_name = models.CharField(max_length=100)       # Attendee full name
    email = models.EmailField()                            # Email address of attendee
    quantity = models.IntegerField()                       # Tickets reserved in this booking
    ticket_code = models.CharField(max_length=100, unique=True) # Unique ticket checking string
    created_at = models.DateTimeField(auto_now_add=True)  # Automatic timestamp on create

    def __str__(self):
        return f"{self.attendee_name} - {self.event.title}" # Description representation
```

---

### REST Serializers: [leads/serializers.py](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/leads/serializers.py)
Converts models into JSON format and validates request parameters.

```python
from rest_framework import serializers
from leads.models import Event, Booking

class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = '__all__'                                 # Serialize all fields in the Event model

class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ['ticket_code']                 # Excludes ticket_code from validation checks during creation

    def validate(self, data):
        event = data['event']                              # Get reference to the Event
        quantity = data['quantity']                        # Get requested quantity
        # Prevent reservation if the booking exceeds available spots
        if event.booked_tickets + quantity > event.capacity:
            raise serializers.ValidationError("Overbooking error: Not enough seats remaining.")
        return data                                        # Return clean data
```

---

### Backend API Controllers: [leads/api.py](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/leads/api.py)
Processes requests and overrides object saving logic.

```python
from leads.models import Event, Booking
from rest_framework import viewsets, permissions
from .serializers import EventSerializer, BookingSerializer
import uuid

class EventViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.AllowAny]           # Allows any public request
    serializer_class = EventSerializer

    def get_queryset(self):
        queryset = Event.objects.all()                     # Fetch all events initially
        category = self.request.query_params.get('category')
        location = self.request.query_params.get('location')
        date = self.request.query_params.get('date')

        if category:
            queryset = queryset.filter(category__iexact=category) # Case-insensitive category match
        if location:
            queryset = queryset.filter(location__icontains=location) # Substring location match
        if date:
            queryset = queryset.filter(date__gte=date)     # Filter on or after specified date
            
        return queryset

class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = BookingSerializer

    def perform_create(self, serializer):
        # Generate a unique ticket code using a 8-character uuid hash
        ticket_code = f"TICKET-{uuid.uuid4().hex[:8].upper()}"
        booking = serializer.save(ticket_code=ticket_code) # Save booking with generated code
        
        # Increment parent Event's booked_tickets field
        event = booking.event
        event.booked_tickets += booking.quantity
        event.save()
```
