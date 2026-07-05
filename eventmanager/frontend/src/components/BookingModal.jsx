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
  if (!selectedEvent) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100 my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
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

            <form onSubmit={onBookTicket} className="space-y-4">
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
