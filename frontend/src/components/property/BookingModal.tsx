import React, { useState } from 'react';
import { X, Calendar, Clock, Video, UserCheck, CheckCircle2 } from 'lucide-react';
import { Property } from '../../types';
import { bookViewing } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface BookingModalProps {
  property: Property | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '12:00 PM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
];

export const BookingModal: React.FC<BookingModalProps> = ({ property, isOpen, onClose, onSuccess }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState(TIME_SLOTS[1]);
  const [type, setType] = useState<'in-person' | 'video'>('in-person');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !property) return null;

  const propId = property._id || property.id || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      navigate('/login');
      return;
    }

    if (!bookingDate) {
      setError('Please choose a preferred tour date');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await bookViewing({
        propertyId: propId,
        bookingDate,
        bookingTime,
        type,
        notes,
      });
      setConfirmed(true);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to schedule booking');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmed(false);
    setError('');
    onClose();
  };

  // Today min date
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Schedule Private Viewing</h3>
            <p className="text-xs text-slate-500 truncate max-w-[320px]">{property.title}</p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmed ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-bold text-slate-900">Tour Request Confirmed!</h4>
            <p className="text-sm text-slate-600 max-w-sm mx-auto">
              Your viewing request for <strong>{property.title}</strong> has been transmitted to{' '}
              <strong>{property.agentInfo?.name || 'the listing agent'}</strong>. You will receive an email and calendar confirmation shortly.
            </p>
            <div className="bg-slate-50 rounded-2xl p-4 text-xs text-slate-600 text-left space-y-1.5 border border-slate-100">
              <div className="flex justify-between">
                <span className="font-medium text-slate-400">Date & Time:</span>
                <span className="font-semibold text-slate-800">{bookingDate} at {bookingTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-slate-400">Format:</span>
                <span className="font-semibold text-slate-800 capitalize">{type} Tour</span>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="w-full py-3 px-4 rounded-2xl font-bold text-sm bg-brand-600 hover:bg-brand-700 text-white shadow-md transition-all"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs">
                {error}
              </div>
            )}

            {/* Tour Type selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Tour Format
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setType('in-person')}
                  className={`flex items-center justify-center space-x-2 py-3 px-4 rounded-2xl border text-sm font-semibold transition-all ${
                    type === 'in-person'
                      ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>In-Person Visit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setType('video')}
                  className={`flex items-center justify-center space-x-2 py-3 px-4 rounded-2xl border text-sm font-semibold transition-all ${
                    type === 'video'
                      ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Video className="w-4 h-4" />
                  <span>Live Video Tour</span>
                </button>
              </div>
            </div>

            {/* Date Picker */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Select Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="date"
                  min={today}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            {/* Time Slots */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Preferred Time Slot
              </label>
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map((time) => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setBookingTime(time)}
                    className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all flex items-center justify-center space-x-1 ${
                      bookingTime === time
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    <span>{time}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Questions or Special Requests (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Asking about property deed, HOA bylaws, parking space allocation..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-4 rounded-2xl font-bold text-sm bg-brand-600 hover:bg-brand-700 text-white shadow-lg shadow-brand-600/25 transition-all disabled:opacity-50"
              >
                {submitting ? 'Confirming Tour...' : 'Confirm Viewing Appointment'}
              </button>
              {!user && (
                <p className="text-[11px] text-center text-slate-400 mt-2">
                  * You will be prompted to log in or register before scheduling.
                </p>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
