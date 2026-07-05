import React from 'react';

const EventCard = ({ event, onBookClick }) => {
  const remaining = event.capacity - event.booked_tickets;
  const pct = Math.max(0, Math.min(100, (event.booked_tickets / event.capacity) * 100));

  return (
    <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full group">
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
