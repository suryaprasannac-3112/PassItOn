import React, { useState } from 'react';
import Modal from './common/Modal';
import Input from './common/Input';
import Textarea from './common/Textarea';
import Button from './common/Button';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, AlertCircle, Clock, MapPin } from 'lucide-react';

export default function BorrowModal({ isOpen, onClose, resource, onSuccess }) {
  const { user } = useAuth();
  const [borrowDays, setBorrowDays] = useState(7);
  const [requestMessage, setRequestMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isHardware = resource?.category === 'LAB_HARDWARE';
  const minRequiredTrust = isHardware ? 75 : 50;
  const userTrustScore = user?.trustScore ?? 100;
  const isEligible = userTrustScore >= minRequiredTrust;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isEligible) {
      setError(`Your current trust score (${userTrustScore}) is below the required threshold (${minRequiredTrust}) for this asset.`);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.requestBorrow({
        resourceItemId: resource.id,
        borrowDays: parseInt(borrowDays, 10),
        requestMessage,
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit borrow request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Request to Borrow Academic Resource"
      description={`Borrow "${resource?.title}" from peer ${resource?.uploaderName || 'campus peer'}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-700" role="alert">
            {error}
          </div>
        )}

        {/* Asset summary & Trust Score check */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Resource Category:</span>
            <span className="font-semibold text-slate-900">{resource?.category?.replace('_', ' ')}</span>
          </div>
          {resource?.location && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" aria-hidden="true" />
                Handover Location:
              </span>
              <span className="font-medium text-slate-800">{resource.location}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200">
            <span className="text-slate-600 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
              Your Trust Score:
            </span>
            <span className={`font-semibold ${isEligible ? 'text-emerald-700' : 'text-red-600'}`}>
              {userTrustScore}/100 (Min. required: {minRequiredTrust})
            </span>
          </div>
        </div>

        {!isEligible && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-900 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              High-value lab hardware requires a minimum Campus Trust Score of {minRequiredTrust}. Return previously borrowed textbooks or lecture notes on time to build your score.
            </p>
          </div>
        )}

        <Input
          label="Borrow Duration (Days)"
          type="number"
          min="1"
          max="60"
          value={borrowDays}
          onChange={(e) => setBorrowDays(e.target.value)}
          required
          helperText="Standard campus borrow loans range from 3 to 14 days."
        />

        <Textarea
          label="Message to Lender (Optional)"
          value={requestMessage}
          onChange={(e) => setRequestMessage(e.target.value)}
          placeholder="e.g. Hi, I am taking EE201 this semester and will return this kit by Friday lab session..."
          rows={3}
        />

        {/* Handover State Machine Explainer */}
        <div className="p-3 bg-blue-50 border border-blue-100 rounded-md text-xs text-blue-900 space-y-1">
          <p className="font-semibold flex items-center gap-1 text-blue-950">
            <Clock className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
            How Token-Verified Handover Works
          </p>
          <p className="text-[11px] leading-relaxed text-blue-800">
            Once approved, a 6-digit mutual OTP token is generated. You and the lender verify the OTP together upon physical meetup, ensuring mutual agreement and accountability.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={loading}
            disabled={!isEligible}
          >
            Request to Borrow
          </Button>
        </div>
      </form>
    </Modal>
  );
}
