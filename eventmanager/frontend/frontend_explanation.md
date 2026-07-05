# Detailed Frontend Code Walkthrough

This document provides a line-by-line and block-by-block explanation of the entire React frontend code.

---

## 1. App Entry Point: [index.jsx](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/frontend/src/index.jsx)

This is the bootstrapper that connects the React application with Django's HTML layout.

```javascript
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './components/App';

// 1. Locates <div id="app"></div> inside the index.html page served by Django.
const container = document.getElementById('app');

// 2. Initializes React's virtual DOM rendering tree on the container.
const root = createRoot(container);

// 3. Renders the top-level <App /> component wrapped in StrictMode for validation checkups.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

---

## 2. Main Controller: [components/App.jsx](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/frontend/src/components/App.jsx)

This is the central engine of the frontend. It holds all state hooks, handles API communications with Django, and coordinates all presentation components.

### imports & Setup
```javascript
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from './Header';
import FilterBar from './FilterBar';
import EventCard from './EventCard';
import BookingModal from './BookingModal';
import OrganizerForm from './OrganizerForm';
import MyBookingsList from './MyBookingsList';
```
*Imports React hooks, `axios` for fetching network requests, and all child subcomponents.*

### State Declarations
```javascript
const App = () => {
  const [events, setEvents] = useState([]);          // List of events fetched from API
  const [bookings, setBookings] = useState([]);      // List of active bookings
  const [activeTab, setActiveTab] = useState('attendee'); // Controls tab state: 'attendee', 'organizer', 'my_bookings'

  // Search & Filter parameters
  const [searchCategory, setSearchCategory] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [searchDate, setSearchDate] = useState('');

  // Event form inputs state (Organizer tab)
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    date: '',
    venue: '',
    capacity: '',
    category: 'Technology',
    location: '',
    price: '0.00'
  });

  // Ticket checkout form inputs state (Booking Modal)
  const [selectedEvent, setSelectedEvent] = useState(null); // The event currently selected for booking
  const [bookingForm, setBookingForm] = useState({
    name: '',
    email: '',
    quantity: 1,
    cardNum: '4242 4242 4242 4242',
    cardExpiry: '12/29',
    cardCvc: '123'
  });

  // Status and feedback parameters
  const [loading, setLoading] = useState(true);      // Loader control
  const [submitting, setSubmitting] = useState(false); // Disable buttons on click
  const [errorMsg, setErrorMsg] = useState('');      // Red banner alert text
  const [successMsg, setSuccessMsg] = useState('');  // Green banner alert text
  const [latestTicket, setLatestTicket] = useState(null); // Newly created booking data (QR modal)
```

### API Methods
```javascript
  // 1. Fetch Events from Django REST API
  const fetchEvents = () => {
    setLoading(true);
    let params = [];
    if (searchCategory) params.push(`category=${searchCategory}`);
    if (searchLocation) params.push(`location=${searchLocation}`);
    if (searchDate) params.push(`date=${searchDate}`);
    const query = params.length > 0 ? `?${params.join('&')}` : '';

    axios.get(`/api/events/${query}`)
      .then(res => {
        setEvents(res.data);
        setLoading(false);
      })
      .catch(err => {
        setErrorMsg('Failed to load events');
        setLoading(false);
      });
  };

  // 2. Fetch Bookings from Django REST API
  const fetchBookings = () => {
    axios.get('/api/bookings/')
      .then(res => {
        setBookings(res.data);
      })
      .catch(err => {
        console.error('Failed to load bookings:', err);
      });
  };
```

### React Lifecycle & Filter Sync (`useEffect`)
```javascript
  // Fires whenever activeTab changes (e.g. refreshes lists when opening Browse/Bookings)
  useEffect(() => {
    fetchEvents();
    fetchBookings();
  }, [activeTab]);

  // Reactive Effect: triggers API fetch automatically when a user adjusts category/location/date
  useEffect(() => {
    fetchEvents();
  }, [searchCategory, searchLocation, searchDate]);
```

### Event Handlers
```javascript
  // Syncs input boxes inside FilterBar
  const handleFilterChange = e => {
    const { name, value } = e.target;
    if (name === 'searchCategory') setSearchCategory(value);
    if (name === 'searchLocation') setSearchLocation(value);
    if (name === 'searchDate') setSearchDate(value);
  };

  // Resets filters back to initial empty states
  const handleResetFilters = () => {
    setSearchCategory('');
    setSearchLocation('');
    setSearchDate('');
  };

  // Captures changes inside OrganizerForm
  const handleEventFormChange = e => {
    const { name, value } = e.target;
    const key = name.replace('event', '').toLowerCase(); // Maps "eventTitle" to "title"
    setEventForm(prev => ({ ...prev, [key]: value }));
  };

  // Captures changes inside BookingModal checkout
  const handleBookingFormChange = e => {
    const { name, value } = e.target;
    let key = name;
    if (name.startsWith('booking')) {
      key = name.replace('booking', '').toLowerCase();   // Maps "bookingName" to "name"
    }
    setBookingForm(prev => ({ ...prev, [key]: value }));
  };
```

### API Submissions (POST & DELETE)
```javascript
  // Submits a new event to the DB
  const onAddEvent = e => {
    e.preventDefault();
    if (!eventForm.title || !eventForm.date || !eventForm.venue || !eventForm.capacity || !eventForm.location) {
      setErrorMsg('Please fill in all required event details.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    axios.post('/api/events/', {
      title: eventForm.title,
      description: eventForm.description,
      date: eventForm.date,
      venue: eventForm.venue,
      capacity: parseInt(eventForm.capacity),
      category: eventForm.category,
      location: eventForm.location,
      price: parseFloat(eventForm.price),
    })
      .then(res => {
        setEventForm({ title: '', description: '', date: '', venue: '', capacity: '', category: 'Technology', location: '', price: '0.00' });
        setSuccessMsg('Event created successfully!');
        setSubmitting(false);
        fetchEvents();
      })
      .catch(err => {
        setErrorMsg('Failed to create event');
        setSubmitting(false);
      });
  };

  // Submits ticket booking request
  const onBookTicket = e => {
    e.preventDefault();
    if (!bookingForm.name || !bookingForm.email || !bookingForm.quantity) {
      setErrorMsg('Attendee Name and Email are required!');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    axios.post('/api/bookings/', {
      event: selectedEvent.id,
      attendee_name: bookingForm.name,
      email: bookingForm.email,
      quantity: parseInt(bookingForm.quantity),
    })
      .then(res => {
        setBookingForm({ name: '', email: '', quantity: 1, cardNum: '4242 4242 4242 4242', cardExpiry: '12/29', cardCvc: '123' });
        setLatestTicket(res.data); // Stores returned ticket (with hash) in state to trigger receipt dialog
        setSuccessMsg('Tickets booked successfully! Payment processed via Stripe Test Mode.');
        setSubmitting(false);
        fetchEvents();
        fetchBookings();
      })
      .catch(err => {
        let msg = 'Failed to book tickets';
        if (err.response && err.response.data && err.response.data.non_field_errors) {
          msg = err.response.data.non_field_errors[0]; // Captures "Overbooking error" raised by serializer
        }
        setErrorMsg(msg);
        setSubmitting(false);
      });
  };

  // Cancels a booking
  const deleteBooking = id => {
    axios.delete(`/api/bookings/${id}/`)
      .then(res => {
        setSuccessMsg('Booking canceled successfully!');
        fetchBookings();
        fetchEvents();
      })
      .catch(err => {
        setErrorMsg('Failed to cancel booking');
      });
  };

  // Switches navigation tabs
  const changeTab = tab => {
    setActiveTab(tab);
    setErrorMsg('');
    setSuccessMsg('');
    setLatestTicket(null);
  };
```

---

## 3. Navigation Header: [components/Header.jsx](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/frontend/src/components/Header.jsx)

Renders the top branding header and switches tabs.

```javascript
import React from 'react';

const Header = ({ activeTab, setActiveTab, bookingsCount }) => {
  return (
    <header className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Brand logo */}
        <h1 className="text-xl sm:text-2xl font-black tracking-tight">
          EVENT<span className="text-rose-500">TIX</span>
        </h1>

        {/* Tab triggers */}
        <nav className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700">
          <button
            onClick={() => setActiveTab('attendee')}
            className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
              activeTab === 'attendee' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Browse Events
          </button>
          <button
            onClick={() => setActiveTab('organizer')}
            className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
              activeTab === 'organizer' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Create Event
          </button>
          <button
            onClick={() => setActiveTab('my_bookings')}
            className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
              activeTab === 'my_bookings' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            My Bookings ({bookingsCount})
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
```

---

## 4. Search Bar: [components/FilterBar.jsx](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/frontend/src/components/FilterBar.jsx)

Provides filter inputs for category, city/location, and date ranges.

```javascript
import React from 'react';

const FilterBar = ({
  searchCategory,
  searchLocation,
  searchDate,
  handleFilterChange,
  handleResetFilters,
}) => {
  return (
    <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
      {/* Category selector */}
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Category</label>
        <select
          name="searchCategory"
          value={searchCategory}
          onChange={handleFilterChange}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
        >
          <option value="">All Categories</option>
          <option value="Technology">Technology</option>
          <option value="Music">Music</option>
          <option value="Conference">Conference</option>
          <option value="Sports">Sports</option>
          <option value="Theater">Theater</option>
        </select>
      </div>

      {/* Location text input */}
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Location</label>
        <input
          type="text"
          name="searchLocation"
          value={searchLocation}
          onChange={handleFilterChange}
          placeholder="Search by city/country"
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
        />
      </div>

      {/* Date selector */}
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Date (On or After)</label>
        <input
          type="date"
          name="searchDate"
          value={searchDate}
          onChange={handleFilterChange}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
        />
      </div>

      {/* Reset button */}
      <button
        onClick={handleResetFilters}
        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm transition-colors"
      >
        Clear Filters
      </button>
    </section>
  );
};

export default FilterBar;
```

---

## 5. Event Display Card: [components/EventCard.jsx](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/frontend/src/components/EventCard.jsx)

Renders detailed cards for single events with visual indicators of seat status.

```javascript
import React from 'react';

const EventCard = ({ event, onBookClick }) => {
  // Calculates tickets remaining
  const remaining = event.capacity - event.booked_tickets;
  // Calculates percentage booked for the gauge (bound between 0 and 100)
  const pct = Math.max(0, Math.min(100, (event.booked_tickets / event.capacity) * 100));

  return (
    <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full group">
      {/* Category header banner */}
      <div className="h-28 bg-gradient-to-r from-rose-500 to-orange-500 relative flex items-center p-6 text-white">
        <span className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border border-white/20">
          {event.category}
        </span>
        <h3 className="font-extrabold text-lg line-clamp-2 leading-snug pr-12">{event.title}</h3>
      </div>

      {/* Body specifications */}
      <div className="p-5 flex flex-col flex-grow">
        <p className="text-slate-500 text-xs sm:text-sm line-clamp-3 mb-4">{event.description}</p>
        
        <div className="space-y-2.5 text-xs text-slate-500 font-semibold mb-6">
          <div className="flex items-center justify-between">
            <span>📅 Date:</span>
            <span className="text-slate-800">{new Date(event.date).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>📍 Venue:</span>
            <span className="text-slate-800 line-clamp-1">{event.venue} ({event.location})</span>
          </div>
          <div className="flex items-center justify-between">
            <span>🎟️ Price:</span>
            <span className="text-rose-600 font-extrabold text-sm">${event.price}</span>
          </div>
        </div>

        {/* Capacity Gauges */}
        <div className="mt-auto">
          <div className="flex justify-between items-center text-xs font-bold mb-1.5">
            <span className={remaining === 0 ? "text-rose-600" : "text-slate-600"}>
              {remaining === 0 ? "Sold Out" : `${remaining} Seats Available`}
            </span>
            <span className="text-slate-400">{event.booked_tickets}/{event.capacity} Booked</span>
          </div>
          {/* Progress gauge wrapper */}
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-5">
            <div
              style={{ width: `${pct}%` }}
              className={`h-full transition-all duration-500 ${
                pct >= 90 ? 'bg-rose-600' : 'bg-rose-500'
              }`}
            />
          </div>

          {/* Trigger modal button */}
          <button
            disabled={remaining === 0}
            onClick={() => onBookClick(event)}
            className="w-full bg-slate-900 hover:bg-rose-600 text-white font-bold py-3 rounded-xl transition-all shadow-sm group-hover:shadow-md text-xs sm:text-sm uppercase tracking-wider disabled:opacity-40"
          >
            {remaining === 0 ? 'Unavailable' : 'Book Tickets'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
```

---

## 6. Checkout Modal: [components/BookingModal.jsx](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/frontend/src/components/BookingModal.jsx)

Renders checkout forms, payment simulation fields, or confirmation receipts.

```javascript
import React from 'react';

const BookingModal = ({
  selectedEvent,
  bookingName,
  bookingEmail,
  bookingQuantity,
  cardNum,
  cardExpiry,
  cardCvc,
  submitting,
  latestTicket,
  onChange,
  onBookTicket,
  onClose,
}) => {
  if (!selectedEvent) return null; // Returns empty if no event is active in modal state

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100 my-8">
        
        {/* Close trigger */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-extrabold text-xl p-1"
        >
          ✕
        </button>

        {/* Conditional render: Form vs Receipt Confirmation */}
        {!latestTicket ? (
          <div>
            <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider bg-rose-50 text-rose-600 px-3 py-1 rounded-full mb-3">
              Stripe Test Checkout
            </span>
            <h3 className="text-xl font-extrabold text-slate-800 mb-2">Book Tickets</h3>
            <p className="text-xs sm:text-sm text-slate-500 mb-6">{selectedEvent.title}</p>

            <form onSubmit={onBookTicket} className="space-y-4">
              {/* Attendee Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Attendee Name</label>
                <input
                  type="text"
                  name="bookingName"
                  value={bookingName}
                  onChange={onChange}
                  placeholder="Full Name"
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              {/* Attendee Email */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Email Address</label>
                <input
                  type="email"
                  name="bookingEmail"
                  value={bookingEmail}
                  onChange={onChange}
                  placeholder="you@example.com"
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              {/* Quantity selector & total price box */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Quantity</label>
                  <input
                    type="number"
                    name="bookingQuantity"
                    value={bookingQuantity}
                    onChange={onChange}
                    min="1"
                    max={selectedEvent.capacity - selectedEvent.booked_tickets}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Total Amount</label>
                  <div className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-extrabold text-rose-600 flex items-center">
                    ${(selectedEvent.price * (parseInt(bookingQuantity) || 1)).toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Credit card fields */}
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl mt-4">
                <span className="block text-[10px] font-black uppercase text-slate-400 mb-3 tracking-wide">
                  Card Details (Simulated Stripe)
                </span>
                <div className="space-y-3">
                  <input
                    type="text"
                    name="cardNum"
                    value={cardNum}
                    onChange={onChange}
                    placeholder="4242 4242 4242 4242"
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      name="cardExpiry"
                      value={cardExpiry}
                      onChange={onChange}
                      placeholder="MM/YY"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                    <input
                      type="text"
                      name="cardCvc"
                      value={cardCvc}
                      onChange={onChange}
                      placeholder="CVC"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 rounded-xl shadow-lg transition-all text-xs uppercase tracking-wider mt-4 disabled:opacity-50"
              >
                {submitting ? 'Processing Payment...' : 'Pay & Confirm Reservation'}
              </button>
            </form>
          </div>
        ) : (
          /* Ticket Confirmation receipt overlay */
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100">
              ✓
            </div>
            <h3 className="text-xl font-extrabold text-slate-800 mb-1">Booking Confirmed!</h3>
            <p className="text-xs text-slate-500 mb-6">Your ticket code has been generated</p>

            {/* QR Code fetched dynamically from qrserver API pointing to ticket code */}
            <div className="bg-slate-50 p-4 border rounded-2xl w-fit mx-auto mb-6 shadow-inner">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${latestTicket.ticket_code}`}
                alt="Ticket QR Code"
                className="w-36 h-36 mx-auto rounded-lg"
              />
            </div>

            <div className="bg-slate-50 p-4 border border-slate-100 rounded-2xl max-w-xs mx-auto text-left text-xs font-semibold text-slate-500 space-y-1.5 mb-6">
              <div className="flex justify-between">
                <span>Ticket Hash:</span>
                <span className="text-slate-800 font-mono text-[10px]">{latestTicket.ticket_code}</span>
              </div>
              <div className="flex justify-between">
                <span>Attendee:</span>
                <span className="text-slate-800">{latestTicket.attendee_name}</span>
              </div>
              <div className="flex justify-between">
                <span>Qty:</span>
                <span className="text-slate-800">{latestTicket.quantity}</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="bg-slate-900 hover:bg-rose-600 text-white font-bold px-6 py-2.5 rounded-xl transition-all text-xs uppercase"
            >
              Close Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingModal;
```

---

## 7. Event Listing Form: [components/OrganizerForm.jsx](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/frontend/src/components/OrganizerForm.jsx)

Standard input fields for organizers to add events.

```javascript
import React from 'react';

const OrganizerForm = ({
  eventTitle,
  eventDescription,
  eventDate,
  eventVenue,
  eventCapacity,
  eventCategory,
  eventLocation,
  eventPrice,
  submitting,
  onChange,
  onAddEvent,
}) => {
  return (
    <div className="max-w-2xl mx-auto">
      <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100">
        <div className="border-b pb-4 mb-6">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-800">Publish New Event</h2>
          <p className="text-xs text-slate-500 mt-1">Fill out the event specifics to list it on our ticketing marketplace</p>
        </div>

        <form onSubmit={onAddEvent} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Title */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Event Title*</label>
              <input
                type="text"
                name="eventTitle"
                value={eventTitle}
                onChange={onChange}
                placeholder="e.g. Developer Hackathon 2026"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
            {/* Category dropdown */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Category*</label>
              <select
                name="eventCategory"
                value={eventCategory}
                onChange={onChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="Technology">Technology</option>
                <option value="Music">Music</option>
                <option value="Conference">Conference</option>
                <option value="Sports">Sports</option>
                <option value="Theater">Theater</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Description</label>
            <textarea
              name="eventDescription"
              value={eventDescription}
              onChange={onChange}
              placeholder="Event details and instructions..."
              rows="4"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Date */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Date & Time*</label>
              <input
                type="datetime-local"
                name="eventDate"
                value={eventDate}
                onChange={onChange}
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
            {/* Capacity */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Capacity*</label>
              <input
                type="number"
                name="eventCapacity"
                value={eventCapacity}
                onChange={onChange}
                placeholder="e.g. 150"
                min="1"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Venue Address */}
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Venue Address*</label>
              <input
                type="text"
                name="eventVenue"
                value={eventVenue}
                onChange={onChange}
                placeholder="Convention Hall A"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
            {/* City */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">City/Location*</label>
              <input
                type="text"
                name="eventLocation"
                value={eventLocation}
                onChange={onChange}
                placeholder="New York, US"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          {/* Ticket Price */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Ticket Price ($)*</label>
            <input
              type="number"
              name="eventPrice"
              value={eventPrice}
              onChange={onChange}
              step="0.01"
              min="0.00"
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all text-xs uppercase tracking-wider disabled:opacity-50"
          >
            {submitting ? 'Publishing...' : 'Create & Publish Event'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default OrganizerForm;
```

---

## 8. Bookings and Tickets List: [components/MyBookingsList.jsx](file:///d:/nextjs%20project/Django/Event-Booking-Platform/eventmanager/frontend/src/components/MyBookingsList.jsx)

Lists tickets held by the user and offers cancellation links.

```javascript
import React from 'react';

const MyBookingsList = ({ bookings, events, onCancelBooking }) => {
  return (
    <div className="max-w-4xl mx-auto">
      <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-8 border-b pb-4">
          <h2 className="text-lg font-bold text-slate-800">Your Tickets</h2>
          <span className="text-xs bg-slate-100 text-slate-500 font-bold px-3 py-1.5 rounded-full">
            {bookings.length} {bookings.length === 1 ? 'Booking' : 'Bookings'}
          </span>
        </div>

        {bookings.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-slate-200 rounded-2xl">
            <p className="text-slate-400 text-sm">No reservations found. Go back to browse and book tickets!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map(booking => {
              // 1. Matches booking.event (ID) with event in the events list
              const matchingEvent = events.find(e => e.id === booking.event);
              const eventTitle = matchingEvent ? matchingEvent.title : `Event ID: ${booking.event}`;
              const eventDetails = matchingEvent ? `${new Date(matchingEvent.date).toLocaleDateString()} at ${matchingEvent.venue}` : '';

              return (
                <div
                  key={booking.id}
                  className="p-5 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-6 group hover:border-slate-200 transition-all shadow-sm"
                >
                  <div className="flex items-start gap-5 w-full sm:w-auto">
                    {/* QR Code thumbnail */}
                    <div className="bg-white p-2 border rounded-xl flex-shrink-0">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${booking.ticket_code}`}
                        alt="QR Code"
                        className="w-16 h-16 rounded-md"
                      />
                    </div>
                    {/* Attendee Details */}
                    <div className="flex-grow">
                      <h3 className="font-extrabold text-slate-800 text-base sm:text-lg">{eventTitle}</h3>
                      <p className="text-slate-500 text-xs mt-1 font-semibold">{eventDetails}</p>
                      
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-slate-400 mt-3 pt-3 border-t">
                        <span>👤 Attendee: <span className="text-slate-600">{booking.attendee_name}</span></span>
                        <span>📧 Email: <span className="text-slate-600">{booking.email}</span></span>
                        <span>🎟️ Qty: <span className="text-rose-600">{booking.quantity}</span></span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
                    <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest font-mono select-all">
                      {booking.ticket_code}
                    </span>
                    {/* Triggers delete request on cancel click */}
                    <button
                      onClick={() => onCancelBooking(booking.id)}
                      className="text-xs font-bold text-rose-600 hover:text-white border border-rose-100 hover:bg-rose-600 rounded-lg px-4 py-2 transition-all shadow-sm w-full sm:w-auto text-center"
                    >
                      Cancel Booking
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default MyBookingsList;
```
