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
