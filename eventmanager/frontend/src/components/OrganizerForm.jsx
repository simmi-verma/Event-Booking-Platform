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
