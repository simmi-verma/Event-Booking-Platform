import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from './Header';
import FilterBar from './FilterBar';
import EventCard from './EventCard';
import BookingModal from './BookingModal';
import OrganizerForm from './OrganizerForm';
import MyBookingsList from './MyBookingsList';

const App = () => {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('attendee');

  // Search / Filter inputs
  const [searchCategory, setSearchCategory] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [searchDate, setSearchDate] = useState('');

  // Event form inputs (for organizers)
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

  // Booking form inputs (for attendees)
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    name: '',
    email: '',
    quantity: 1,
    cardNum: '4242 4242 4242 4242',
    cardExpiry: '12/29',
    cardCvc: '123'
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [latestTicket, setLatestTicket] = useState(null);

  // Fetch all events matching filters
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

  // Fetch all bookings
  const fetchBookings = () => {
    axios.get('/api/bookings/')
      .then(res => {
        setBookings(res.data);
      })
      .catch(err => {
        console.error('Failed to load bookings:', err);
      });
  };

  // Load bookings and events initially and whenever tab changes
  useEffect(() => {
    fetchEvents();
    fetchBookings();
  }, [activeTab]);

  // Reactive event fetching when filters change
  useEffect(() => {
    fetchEvents();
  }, [searchCategory, searchLocation, searchDate]);

  // Handles search inputs updates
  const handleFilterChange = e => {
    const { name, value } = e.target;
    if (name === 'searchCategory') setSearchCategory(value);
    if (name === 'searchLocation') setSearchLocation(value);
    if (name === 'searchDate') setSearchDate(value);
  };

  // Resets all filters
  const handleResetFilters = () => {
    setSearchCategory('');
    setSearchLocation('');
    setSearchDate('');
  };

  // Event form inputs handler
  const handleEventFormChange = e => {
    const { name, value } = e.target;
    const key = name.replace('event', '').toLowerCase();
    setEventForm(prev => ({ ...prev, [key]: value }));
  };

  // Booking form inputs handler
  const handleBookingFormChange = e => {
    const { name, value } = e.target;
    let key = name;
    if (name.startsWith('booking')) {
      key = name.replace('booking', '').toLowerCase();
    }
    setBookingForm(prev => ({ ...prev, [key]: value }));
  };

  // Action: Add/Publish Event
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
        setEventForm({
          title: '',
          description: '',
          date: '',
          venue: '',
          capacity: '',
          category: 'Technology',
          location: '',
          price: '0.00'
        });
        setSuccessMsg('Event created successfully!');
        setSubmitting(false);
        fetchEvents();
      })
      .catch(err => {
        setErrorMsg('Failed to create event');
        setSubmitting(false);
      });
  };

  // Action: Book Ticket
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
        setBookingForm({
          name: '',
          email: '',
          quantity: 1,
          cardNum: '4242 4242 4242 4242',
          cardExpiry: '12/29',
          cardCvc: '123'
        });
        setLatestTicket(res.data);
        setSuccessMsg('Tickets booked successfully! Payment processed via Stripe Test Mode.');
        setSubmitting(false);
        fetchEvents();
        fetchBookings();
      })
      .catch(err => {
        let msg = 'Failed to book tickets';
        if (err.response && err.response.data && err.response.data.non_field_errors) {
          msg = err.response.data.non_field_errors[0];
        }
        setErrorMsg(msg);
        setSubmitting(false);
      });
  };

  // Action: Cancel Booking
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

  // Change tab helper
  const changeTab = tab => {
    setActiveTab(tab);
    setErrorMsg('');
    setSuccessMsg('');
    setLatestTicket(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      
      {/* Navigation Header */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={changeTab} 
        bookingsCount={bookings.length} 
      />

      {/* Alerts Center */}
      {errorMsg && (
        <div className="max-w-7xl mx-auto px-6 mt-6 w-full">
          <div className="bg-rose-50 border border-rose-100 text-rose-600 text-xs sm:text-sm font-semibold p-4 rounded-2xl shadow-sm">
            {errorMsg}
          </div>
        </div>
      )}
      {successMsg && (
        <div className="max-w-7xl mx-auto px-6 mt-6 w-full">
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs sm:text-sm font-semibold p-4 rounded-2xl shadow-sm">
            {successMsg}
          </div>
        </div>
      )}

      {/* Dynamic Pages */}
      <main className="flex-grow max-w-7xl mx-auto px-6 py-8 w-full">
        
        {/* TAB 1: BROWSE EVENTS */}
        {activeTab === 'attendee' && (
          <div className="space-y-8">
            
            {/* Search & Filter Bar */}
            <FilterBar
              searchCategory={searchCategory}
              searchLocation={searchLocation}
              searchDate={searchDate}
              handleFilterChange={handleFilterChange}
              handleResetFilters={handleResetFilters}
            />

            {/* Events Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-2xl" />
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="bg-white rounded-2xl p-16 text-center border border-slate-100 shadow-sm">
                <p className="text-slate-400 text-sm">No upcoming events match your filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map(event => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onBookClick={ev => {
                      setSelectedEvent(ev);
                      setLatestTicket(null);
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                  />
                ))}
              </div>
            )}

            {/* Stripe Checkout Dialog */}
            <BookingModal
              selectedEvent={selectedEvent}
              bookingName={bookingForm.name}
              bookingEmail={bookingForm.email}
              bookingQuantity={bookingForm.quantity}
              cardNum={bookingForm.cardNum}
              cardExpiry={bookingForm.cardExpiry}
              cardCvc={bookingForm.cardCvc}
              submitting={submitting}
              latestTicket={latestTicket}
              onChange={handleBookingFormChange}
              onBookTicket={onBookTicket}
              onClose={() => {
                setSelectedEvent(null);
                setLatestTicket(null);
                setSuccessMsg('');
                setErrorMsg('');
              }}
            />
          </div>
        )}

        {/* TAB 2: ORGANIZER (CREATE EVENT) */}
        {activeTab === 'organizer' && (
          <OrganizerForm
            eventTitle={eventForm.title}
            eventDescription={eventForm.description}
            eventDate={eventForm.date}
            eventVenue={eventForm.venue}
            eventCapacity={eventForm.capacity}
            eventCategory={eventForm.category}
            eventLocation={eventForm.location}
            eventPrice={eventForm.price}
            submitting={submitting}
            onChange={handleEventFormChange}
            onAddEvent={onAddEvent}
          />
        )}

        {/* TAB 3: MY BOOKINGS */}
        {activeTab === 'my_bookings' && (
          <MyBookingsList
            bookings={bookings}
            events={events}
            onCancelBooking={deleteBooking}
          />
        )}
      </main>
    </div>
  );
};

export default App;
