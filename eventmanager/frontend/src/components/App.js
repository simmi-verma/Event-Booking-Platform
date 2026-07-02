import React, { Component } from 'react';
import axios from 'axios';

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      events: [],
      bookings: [],
      activeTab: 'attendee', // 'attendee', 'organizer', 'my_bookings'
      
      // Search / Filter inputs
      searchCategory: '',
      searchLocation: '',
      searchDate: '',

      // Event form inputs (for organizers)
      eventTitle: '',
      eventDescription: '',
      eventDate: '',
      eventVenue: '',
      eventCapacity: '',
      eventCategory: 'Technology',
      eventLocation: '',
      eventPrice: '0.00',

      // Booking form inputs (for attendees)
      selectedEvent: null,
      bookingName: '',
      bookingEmail: '',
      bookingQuantity: 1,
      cardNum: '4242 4242 4242 4242',
      cardExpiry: '12/29',
      cardCvc: '123',

      loading: true,
      submitting: false,
      errorMsg: '',
      successMsg: '',
      latestTicket: null, // to show post-booking ticket info & QR code
    };
  }

  componentDidMount() {
    this.fetchEvents();
    this.fetchBookings();
  }

  fetchEvents = () => {
    this.setState({ loading: true });
    
    // Construct query parameters
    let params = [];
    if (this.state.searchCategory) params.push(`category=${this.state.searchCategory}`);
    if (this.state.searchLocation) params.push(`location=${this.state.searchLocation}`);
    if (this.state.searchDate) params.push(`date=${this.state.searchDate}`);
    const query = params.length > 0 ? `?${params.join('&')}` : '';

    axios.get(`/api/events/${query}`)
      .then(res => {
        this.setState({ events: res.data, loading: false });
      })
      .catch(err => {
        this.setState({ errorMsg: 'Failed to load events', loading: false });
      });
  };

  fetchBookings = () => {
    axios.get('/api/bookings/')
      .then(res => {
        this.setState({ bookings: res.data });
      })
      .catch(err => {
        console.error('Failed to load bookings:', err);
      });
  };

  handleFilterChange = e => {
    this.setState({ [e.target.name]: e.target.value }, () => {
      this.fetchEvents();
    });
  };

  handleResetFilters = () => {
    this.setState({
      searchCategory: '',
      searchLocation: '',
      searchDate: '',
    }, () => {
      this.fetchEvents();
    });
  };

  onChange = e => this.setState({ [e.target.name]: e.target.value });

  onAddEvent = e => {
    e.preventDefault();
    const {
      eventTitle,
      eventDescription,
      eventDate,
      eventVenue,
      eventCapacity,
      eventCategory,
      eventLocation,
      eventPrice,
    } = this.state;

    if (!eventTitle || !eventDate || !eventVenue || !eventCapacity || !eventLocation) {
      this.setState({ errorMsg: 'Please fill in all required event details.' });
      return;
    }

    this.setState({ submitting: true, errorMsg: '', successMsg: '' });
    axios.post('/api/events/', {
      title: eventTitle,
      description: eventDescription,
      date: eventDate,
      venue: eventVenue,
      capacity: parseInt(eventCapacity),
      category: eventCategory,
      location: eventLocation,
      price: parseFloat(eventPrice),
    })
      .then(res => {
        this.setState({
          eventTitle: '',
          eventDescription: '',
          eventDate: '',
          eventVenue: '',
          eventCapacity: '',
          eventCategory: 'Technology',
          eventLocation: '',
          eventPrice: '0.00',
          successMsg: 'Event created successfully!',
          submitting: false,
        });
        this.fetchEvents();
      })
      .catch(err => {
        this.setState({ errorMsg: 'Failed to create event', submitting: false });
      });
  };

  onBookTicket = e => {
    e.preventDefault();
    const { selectedEvent, bookingName, bookingEmail, bookingQuantity } = this.state;

    if (!bookingName || !bookingEmail || !bookingQuantity) {
      this.setState({ errorMsg: 'Attendee Name and Email are required!' });
      return;
    }

    this.setState({ submitting: true, errorMsg: '', successMsg: '' });
    axios.post('/api/bookings/', {
      event: selectedEvent.id,
      attendee_name: bookingName,
      email: bookingEmail,
      quantity: parseInt(bookingQuantity),
    })
      .then(res => {
        this.setState({
          bookingName: '',
          bookingEmail: '',
          bookingQuantity: 1,
          latestTicket: res.data,
          successMsg: 'Tickets booked successfully! Payment processed via Stripe Test Mode.',
          submitting: false,
        });
        this.fetchEvents();
        this.fetchBookings();
      })
      .catch(err => {
        let msg = 'Failed to book tickets';
        if (err.response && err.response.data && err.response.data.non_field_errors) {
          msg = err.response.data.non_field_errors[0];
        }
        this.setState({ errorMsg: msg, submitting: false });
      });
  };

  deleteBooking = id => {
    axios.delete(`/api/bookings/${id}/`)
      .then(res => {
        this.setState({ successMsg: 'Booking canceled successfully!' });
        this.fetchBookings();
        this.fetchEvents();
      })
      .catch(err => {
        this.setState({ errorMsg: 'Failed to cancel booking' });
      });
  };

  render() {
    const {
      events,
      bookings,
      activeTab,
      searchCategory,
      searchLocation,
      searchDate,
      eventTitle,
      eventDescription,
      eventDate,
      eventVenue,
      eventCapacity,
      eventCategory,
      eventLocation,
      eventPrice,
      selectedEvent,
      bookingName,
      bookingEmail,
      bookingQuantity,
      cardNum,
      cardExpiry,
      cardCvc,
      loading,
      submitting,
      errorMsg,
      successMsg,
      latestTicket,
    } = this.state;

    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        
        {/* Navigation Header */}
        <header className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              EVENT<span className="text-rose-500">TIX</span>
            </h1>

            {/* Tab switchers */}
            <nav className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700">
              <button
                onClick={() => this.setState({ activeTab: 'attendee', errorMsg: '', successMsg: '', latestTicket: null })}
                className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
                  activeTab === 'attendee' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Browse Events
              </button>
              <button
                onClick={() => this.setState({ activeTab: 'organizer', errorMsg: '', successMsg: '', latestTicket: null })}
                className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
                  activeTab === 'organizer' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Event
              </button>
              <button
                onClick={() => this.setState({ activeTab: 'my_bookings', errorMsg: '', successMsg: '', latestTicket: null })}
                className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
                  activeTab === 'my_bookings' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                My Bookings ({bookings.length})
              </button>
            </nav>
          </div>
        </header>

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
              <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Category</label>
                  <select
                    name="searchCategory"
                    value={searchCategory}
                    onChange={this.handleFilterChange}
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
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Location</label>
                  <input
                    type="text"
                    name="searchLocation"
                    value={searchLocation}
                    onChange={this.handleFilterChange}
                    placeholder="Search by city/country"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Date (On or After)</label>
                  <input
                    type="date"
                    name="searchDate"
                    value={searchDate}
                    onChange={this.handleFilterChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <button
                  onClick={this.handleResetFilters}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm transition-colors"
                >
                  Clear Filters
                </button>
              </section>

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
                  {events.map(event => {
                    const remaining = event.capacity - event.booked_tickets;
                    const pct = Math.max(0, Math.min(100, (event.booked_tickets / event.capacity) * 100));

                    return (
                      <div
                        key={event.id}
                        className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full group"
                      >
                        {/* Visual Category Banner */}
                        <div className="h-28 bg-gradient-to-r from-rose-500 to-orange-500 relative flex items-center p-6 text-white">
                          <span className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border border-white/20">
                            {event.category}
                          </span>
                          <h3 className="font-extrabold text-lg line-clamp-2 leading-snug pr-12">{event.title}</h3>
                        </div>

                        {/* Card Info Body */}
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

                          {/* Capacity Gauge */}
                          <div className="mt-auto">
                            <div className="flex justify-between items-center text-xs font-bold mb-1.5">
                              <span className={remaining === 0 ? "text-rose-600" : "text-slate-600"}>
                                {remaining === 0 ? "Sold Out" : `${remaining} Seats Available`}
                              </span>
                              <span className="text-slate-400">{event.booked_tickets}/{event.capacity} Booked</span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-5">
                              <div
                                style={{ width: `${pct}%` }}
                                className={`h-full transition-all duration-500 ${
                                  pct >= 90 ? 'bg-rose-600' : 'bg-rose-500'
                                }`}
                              />
                            </div>

                            <button
                              disabled={remaining === 0}
                              onClick={() => this.setState({ selectedEvent: event, latestTicket: null, errorMsg: '', successMsg: '' })}
                              className="w-full bg-slate-900 hover:bg-rose-600 text-white font-bold py-3 rounded-xl transition-all shadow-sm group-hover:shadow-md text-xs sm:text-sm uppercase tracking-wider disabled:opacity-40"
                            >
                              {remaining === 0 ? 'Unavailable' : 'Book Tickets'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Stripe Checkout Dialog (Conditional Modal Overlay) */}
              {selectedEvent && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 overflow-y-auto">
                  <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100 my-8">
                    
                    {/* Close Button */}
                    <button
                      onClick={() => this.setState({ selectedEvent: null, errorMsg: '', successMsg: '', latestTicket: null })}
                      className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-extrabold text-xl p-1"
                    >
                      ✕
                    </button>

                    {!latestTicket ? (
                      <div>
                        <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider bg-rose-50 text-rose-600 px-3 py-1 rounded-full mb-3">
                          Stripe Test Checkout
                        </span>
                        <h3 className="text-xl font-extrabold text-slate-800 mb-2">Book Tickets</h3>
                        <p className="text-xs sm:text-sm text-slate-500 mb-6">{selectedEvent.title}</p>

                        <form onSubmit={this.onBookTicket} className="space-y-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Attendee Name</label>
                            <input
                              type="text"
                              name="bookingName"
                              value={bookingName}
                              onChange={this.onChange}
                              placeholder="Full Name"
                              required
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Email Address</label>
                            <input
                              type="email"
                              name="bookingEmail"
                              value={bookingEmail}
                              onChange={this.onChange}
                              placeholder="you@example.com"
                              required
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Quantity</label>
                              <input
                                type="number"
                                name="bookingQuantity"
                                value={bookingQuantity}
                                onChange={this.onChange}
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

                          {/* Simulated Credit Card Form */}
                          <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl mt-4">
                            <span className="block text-[10px] font-black uppercase text-slate-400 mb-3 tracking-wide">
                              Card Details (Simulated Stripe)
                            </span>
                            <div className="space-y-3">
                              <input
                                type="text"
                                name="cardNum"
                                value={cardNum}
                                onChange={this.onChange}
                                placeholder="4242 4242 4242 4242"
                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                              />
                              <div className="grid grid-cols-2 gap-3">
                                <input
                                  type="text"
                                  name="cardExpiry"
                                  value={cardExpiry}
                                  onChange={this.onChange}
                                  placeholder="MM/YY"
                                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                                />
                                <input
                                  type="text"
                                  name="cardCvc"
                                  value={cardCvc}
                                  onChange={this.onChange}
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
                      /* Ticket Display & QR Code View */
                      <div className="text-center py-6">
                        <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100">
                          ✓
                        </div>
                        <h3 className="text-xl font-extrabold text-slate-800 mb-1">Booking Confirmed!</h3>
                        <p className="text-xs text-slate-500 mb-6">Your ticket code has been generated</p>

                        {/* Dynamic QR Code Render */}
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
                          onClick={() => this.setState({ selectedEvent: null, latestTicket: null, successMsg: '' })}
                          className="bg-slate-900 hover:bg-rose-600 text-white font-bold px-6 py-2.5 rounded-xl transition-all text-xs uppercase"
                        >
                          Close Checkout
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ORGANIZER (CREATE EVENT) */}
          {activeTab === 'organizer' && (
            <div className="max-w-2xl mx-auto">
              <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100">
                <div className="border-b pb-4 mb-6">
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-800">Publish New Event</h2>
                  <p className="text-xs text-slate-500 mt-1">Fill out the event specifics to list it on our ticketing marketplace</p>
                </div>

                <form onSubmit={this.onAddEvent} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Event Title*</label>
                      <input
                        type="text"
                        name="eventTitle"
                        value={eventTitle}
                        onChange={this.onChange}
                        placeholder="e.g. Developer Hackathon 2026"
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Category*</label>
                      <select
                        name="eventCategory"
                        value={eventCategory}
                        onChange={this.onChange}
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

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Description</label>
                    <textarea
                      name="eventDescription"
                      value={eventDescription}
                      onChange={this.onChange}
                      placeholder="Event details and instructions..."
                      rows="4"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Date & Time*</label>
                      <input
                        type="datetime-local"
                        name="eventDate"
                        value={eventDate}
                        onChange={this.onChange}
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Capacity*</label>
                      <input
                        type="number"
                        name="eventCapacity"
                        value={eventCapacity}
                        onChange={this.onChange}
                        placeholder="e.g. 150"
                        min="1"
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Venue Address*</label>
                      <input
                        type="text"
                        name="eventVenue"
                        value={eventVenue}
                        onChange={this.onChange}
                        placeholder="Convention Hall A"
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">City/Location*</label>
                      <input
                        type="text"
                        name="eventLocation"
                        value={eventLocation}
                        onChange={this.onChange}
                        placeholder="New York, US"
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Ticket Price ($)*</label>
                    <input
                      type="number"
                      name="eventPrice"
                      value={eventPrice}
                      onChange={this.onChange}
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
          )}

          {/* TAB 3: MY BOOKINGS */}
          {activeTab === 'my_bookings' && (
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
                      // Find parent event details if available
                      const matchingEvent = events.find(e => e.id === booking.event);
                      const eventTitle = matchingEvent ? matchingEvent.title : `Event ID: ${booking.event}`;
                      const eventDetails = matchingEvent ? `${new Date(matchingEvent.date).toLocaleDateString()} at ${matchingEvent.venue}` : '';

                      return (
                        <div
                          key={booking.id}
                          className="p-5 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-6 group hover:border-slate-200 transition-all shadow-sm"
                        >
                          <div className="flex items-start gap-5 w-full sm:w-auto">
                            {/* QR Thumbnail */}
                            <div className="bg-white p-2 border rounded-xl flex-shrink-0">
                              <img
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${booking.ticket_code}`}
                                alt="QR Code"
                                className="w-16 h-16 rounded-md"
                              />
                            </div>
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

                          <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
                            <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest font-mono select-all">
                              {booking.ticket_code}
                            </span>
                            <button
                              onClick={() => this.deleteBooking(booking.id)}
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
          )}
        </main>
      </div>
    );
  }
}

export default App;
