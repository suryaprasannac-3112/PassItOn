import React, { useState, useEffect } from 'react';
import Modal from './common/Modal';
import Button from './common/Button';
import Textarea from './common/Textarea';
import { api } from '../api/client';
import { ArrowLeftRight, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';

const SUGGESTIONS = [
  'Meet at RB 312 at 3:30 PM',
  'Central Campus Library, Ground Floor Lobby',
  'Department Study Lounge, 2nd Floor',
  'Near North Canteen, 4:00 PM',
];

export default function ExchangeAcceptModal({
  isOpen,
  onClose,
  exchange,
  onSuccess,
}) {
  const [message, setMessage] = useState('Meet at RB 312 at 3:30 PM');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (exchange) {
      if (exchange.meetingLocation && exchange.meetingLocation.trim()) {
        setMessage(exchange.meetingLocation.trim());
      } else {
        setMessage('Meet at RB 312 at 3:30 PM');
      }
      setError(null);
    }
  }, [exchange, isOpen]);

  if (!exchange) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const meetupNote = message.trim() || 'Meet at RB 312 at 3:30 PM';

    try {
      await api.acceptExchange(exchange.id, {
        meetingLocation: meetupNote,
        message: meetupNote,
      });

      if (onSuccess) {
        onSuccess();
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to accept exchange request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Accept Material Exchange Request"
      description="Confirm this swap and set a campus meetup spot & time for the physical handshake."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-700" role="alert">
            {error}
          </div>
        )}

        {/* Exchange Proposal Summary */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
          <div className="flex items-center gap-2 text-slate-800 font-semibold">
            <ArrowLeftRight className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
            <span>Exchange Overview</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <div className="p-2.5 bg-white border border-slate-200 rounded">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Your Listing</span>
              <p className="font-semibold text-slate-900 mt-0.5 truncate">{exchange.targetItemTitle}</p>
            </div>
            <div className="p-2.5 bg-white border border-slate-200 rounded">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Offered In Return</span>
              <p className="font-semibold text-blue-700 mt-0.5 truncate">{exchange.offeredTitle}</p>
              <span className="text-[10px] text-slate-500">Condition: {exchange.offeredCondition || 'GOOD'}</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-600 flex items-center justify-between pt-1 border-t border-slate-200">
            <span>Requested by: <strong>{exchange.proposerName || 'Student Peer'}</strong></span>
            {exchange.proposerTrustScore && (
              <span className="text-emerald-700 font-medium">Trust: {exchange.proposerTrustScore}/100</span>
            )}
          </div>

          {exchange.offeredDescription && (
            <p className="text-[11px] text-slate-500 italic bg-white p-2 rounded border border-slate-100">
              "{exchange.offeredDescription}"
            </p>
          )}
        </div>

        {/* Meetup Message Input */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-900">
            Meetup Message & Location <span className="text-red-500">*</span>
          </label>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g. Meet at RB 312 at 3:30 PM"
            rows={2}
            maxLength={200}
            required
            helperText="Specify where and when to meet in person to inspect the item and verify OTPs."
          />

          {/* Quick Suggestions */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-blue-500" /> Quick suggestions:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setMessage(preset)}
                  className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors ${
                    message === preset
                      ? 'bg-blue-50 border-blue-300 text-blue-700 font-medium'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Information Callout */}
        <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-md text-xs text-blue-900 flex items-start gap-2">
          <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            Once accepted, this message will be shared with <strong>{exchange.proposerName || 'the requester'}</strong> in their notifications and dashboard. Both of you will receive mutual 6-digit verification codes for the physical handover.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={loading}
            disabled={!message.trim()}
          >
            <CheckCircle2 className="w-4 h-4 mr-1.5" />
            Accept &amp; Send Meetup Note
          </Button>
        </div>
      </form>
    </Modal>
  );
}
