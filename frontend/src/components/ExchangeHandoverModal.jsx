import React, { useState } from 'react';
import Modal from './common/Modal';
import Input from './common/Input';
import Select from './common/Select';
import Textarea from './common/Textarea';
import Button from './common/Button';
import { api } from '../api/client';
import { KeyRound, ArrowLeftRight, CheckCircle2, ShieldCheck, MapPin } from 'lucide-react';

const conditionOptions = [
  { value: 'NEW', label: 'New / Unused' },
  { value: 'LIKE_NEW', label: 'Like New (Clean, operational, minimal wear)' },
  { value: 'GOOD', label: 'Good (Working, normal cosmetic wear)' },
  { value: 'FAIR', label: 'Fair (Noticeable wear, functional)' },
];

export default function ExchangeHandoverModal({
  isOpen,
  onClose,
  exchange,
  isOwner = false,
  onSuccess,
}) {
  const [otpInput, setOtpInput] = useState('');
  const [conditionGrade, setConditionGrade] = useState('GOOD');
  const [damageFlag, setDamageFlag] = useState(false);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!exchange) return null;

  const hasAlreadyConfirmed = isOwner ? exchange.ownerConfirmed : exchange.proposerConfirmed;
  const myCodeToShare = isOwner ? exchange.ownerHandoverOtp : exchange.proposerHandoverOtp;
  const peerName = isOwner ? exchange.proposerName : exchange.ownerName;
  const inspectingItemTitle = isOwner ? exchange.offeredTitle : exchange.targetItemTitle;

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await api.verifyExchangeHandover(exchange.id, {
        otp: otpInput.trim(),
        conditionGrade,
        notes,
        damageFlag,
      });

      if (onSuccess) {
        onSuccess();
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Verification failed. Please check the 6-digit code and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Peer Exchange: Physical Handshake & Condition Audit"
      description={`Swap: "${exchange.offeredTitle}" ⇄ "${exchange.targetItemTitle}"`}
    >
      <div className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-700" role="alert">
            {error}
          </div>
        )}

        {exchange.meetingLocation && (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-md flex items-center gap-2 text-xs text-slate-700">
            <MapPin className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
            <span>Designated Campus Meetup: <strong>{exchange.meetingLocation}</strong></span>
          </div>
        )}

        {/* Step A: Display current user's OTP to show to peer */}
        {myCodeToShare && (
          <div className="p-4 bg-blue-50/60 border border-blue-200 rounded-lg text-center space-y-2">
            <p className="text-xs text-blue-900 uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5">
              <KeyRound className="w-4 h-4 text-blue-700" />
              Your 6-Digit Verification Token
            </p>
            <div className="text-3xl font-mono font-bold tracking-widest text-blue-700 bg-white py-2 px-6 rounded border border-blue-200 inline-block shadow-sm">
              {myCodeToShare}
            </div>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              Show this code to <strong>{peerName}</strong> in person once they inspect and accept your physical item.
            </p>
          </div>
        )}

        {/* Status if this user already verified */}
        {hasAlreadyConfirmed ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-center space-y-2">
            <div className="w-10 h-10 mx-auto rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-semibold text-emerald-900">Your Handover Audit is Confirmed</h4>
            <p className="text-xs text-emerald-800 max-w-sm mx-auto">
              You have inspected the item and completed your half of the handshake. Waiting for <strong>{peerName}</strong> to enter their code to finalize the exchange.
            </p>
          </div>
        ) : (
          /* Step B: Inspection and Peer OTP entry form */
          <form onSubmit={handleVerify} className="space-y-4 pt-2 border-t border-slate-200">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-900 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                Physically inspect <strong>{inspectingItemTitle}</strong> from <strong>{peerName}</strong>. Grade its condition accurately and enter their 6-digit code.
              </p>
            </div>

            <Input
              label={`Enter ${peerName}'s 6-Digit Verification Code`}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="e.g. 529143"
              required
              maxLength={6}
              helperText="Ask your exchange peer for the code shown on their screen."
            />

            <Select
              label="Physical Condition Grade (Observed)"
              value={conditionGrade}
              onChange={(e) => setConditionGrade(e.target.value)}
              options={conditionOptions}
              required
              helperText="Confirm pages, binding, hardware completeness, and functionality."
            />

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-md">
              <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={damageFlag}
                  onChange={(e) => setDamageFlag(e.target.checked)}
                  className="mt-0.5 h-4 w-4 text-red-600 rounded border-slate-300 focus:ring-red-500"
                />
                <div>
                  <span className="font-semibold text-red-700">Flag Damage or Discrepancy</span>
                  <p className="text-slate-500 mt-0.5 text-[11px]">
                    Check this if the item has undeclared damage, missing parts, or differs from the listing description.
                  </p>
                </div>
              </label>
            </div>

            <Textarea
              label="Inspection Notes (Audit Log)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Clean condition, all chapters present, verified in Central Library."
              rows={2}
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" loading={loading} disabled={otpInput.length !== 6}>
                Verify & Confirm Handshake
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
