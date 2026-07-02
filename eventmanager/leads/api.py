from leads.models import Event, Booking
from rest_framework import viewsets, permissions
from .serializers import EventSerializer, BookingSerializer
import uuid

class EventViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.AllowAny]
    serializer_class = EventSerializer

    def get_queryset(self):
        queryset = Event.objects.all()
        category = self.request.query_params.get('category')
        location = self.request.query_params.get('location')
        date = self.request.query_params.get('date')

        if category:
            queryset = queryset.filter(category__iexact=category)
        if location:
            queryset = queryset.filter(location__icontains=location)
        if date:
            queryset = queryset.filter(date__gte=date)
            
        return queryset

class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = BookingSerializer

    def perform_create(self, serializer):
        # Generate a unique ticket code
        ticket_code = f"TICKET-{uuid.uuid4().hex[:8].upper()}"
        booking = serializer.save(ticket_code=ticket_code)
        
        # Update event's booked_tickets count
        event = booking.event
        event.booked_tickets += booking.quantity
        event.save()