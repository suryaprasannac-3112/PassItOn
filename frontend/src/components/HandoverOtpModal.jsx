import React, { useState } from 'react';
import Modal from './common/Modal';
import Input from './common/Input';
import Select from './common/Select';
import Textarea from './common/Textarea';
import Button from './common/Button';
import { api } from '../api/client';
import { KeyRound, ShieldCheck, CheckCircle2 } from 'lucide-react';

const conditionOptions = [
  { value: 'NEW', label: 'New / Unused' },
  { value: 'LIKE_NEW', label: 'Like New (Clean, operational)' },
  { value: 'GOOD', label: 'Good (Working, expected wear)' },
  { value: 'FAIR', label: 'Fair (Functional with noticeable wear)' },
];

export default function HandoverOtpModal({
  isOpen,
  onClose,
  borrowRequest,
  mode = 'handover', // 'handover' or 'return'
  isLender = false,
  onSuccess,
}) {
  const [otpInput, setOtpInput] = useState('');
  const [conditionGrade, setConditionGrade] = useState(borrowRequest?.conditionStatus || 'GOOD');
  const [damageFlag, setDamageFlag] = useState(false);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isHandover = mode === 'handover';

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isHandover) {
        await api.verifyHandoverOtp(borrowRequest.id, otpInput);
      } else {
        await api.confirmReturnAndInspect(borrowRequest.id, {
          returnOtp: otpInput,
          conditionGrade,
          notes,
          damageFlag,
        });
      }
      if (onSuccess) onSuccess();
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
      title={isHandover ? 'Verify Physical Handover (OTP)' : 'Confirm Return & Condition Audit'}
      description={`Asset: "${borrowRequest?.resourceTitle}"`}
    >
      <div className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-700" role="alert">
            {error}
          </div>
        )}

        {/* Display Code if user is the code holder */}
        {isHandover && !isLender && borrowRequest?.handoverOtp && (
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center space-y-2">
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
              Your 6-Digit Handover Verification Code
            </p>
            <div className="text-3xl font-mono font-bold tracking-widest text-blue-700 bg-white py-2 px-4 rounded border border-slate-200 inline-block">
              {borrowRequest.handoverOtp}
            </div>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              Share this code with lender <strong>{borrowRequest.lenderName}</strong> in person once you have inspected the physical asset.
            </p>
          </div>
        )}

        {!isHandover && !isLender && borrowRequest?.returnOtp && (
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center space-y-2">
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
              Your 6-Digit Return Verification Code
            </p>
            <div className="text-3xl font-mono font-bold tracking-widest text-emerald-700 bg-white py-2 px-4 rounded border border-slate-200 inline-block">
              {borrowRequest.returnOtp}
            </div>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              Provide this code to lender <strong>{borrowRequest.lenderName}</strong> upon physical return.
            </p>
          </div>
        )}

        {/* Verification Form for Lender */}
        {isLender && (
          <form onSubmit={handleVerify} className="space-y-4">
            <div className="p-3 bg-blue-50 border border-blue-100 rounded-md text-xs text-blue-900 flex items-start gap-2">
              <KeyRound className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                {isHandover
                  ? `Ask borrower ${borrowRequest?.borrowerName} for their 6-digit handover code to confirm physical transfer of the resource.`
                  : `Ask borrower ${borrowRequest?.borrowerName} for their 6-digit return code after inspecting the item.`}
              </p>
            </div>

            <Input
              label="Enter 6-Digit Verification Code"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="e.g. 842195"
              required
              maxLength={6}
              helperText="Must be exact 6 digits provided by the peer."
            />

            {!isHandover && (
              <>
                <Select
                  label="Condition Grade Upon Return"
                  value={conditionGrade}
                  onChange={(e) => setConditionGrade(e.target.value)}
                  options={conditionOptions}
                  required
                />

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-md">
                  <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={damageFlag}
                      onChange={(e) => setDamageFlag(e.target.checked)}
                      className="mt-0.5 h-4 w-4 text-red-600 rounded border-slate-300 focus:ring-red-500"
                    />
                    <span>
                      <strong>Report damage or missing components:</strong> Check only if the asset was returned broken or in worse condition than documented at handover.
                    </span>
                  </label>
                </div>

                <Textarea
                  label="Inspection & Condition Log Notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record condition notes, test results, or return confirmation details..."
                  rows={2}
                />
              </>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={loading}
                disabled={otpInput.length !== 6}
              >
                {isHandover ? 'Confirm Handover' : 'Complete Return Audit'}
              </Button>
            </div>
          </form>
        )}

        {/* If borrower is viewing and doesn't need to submit, provide close button */}
        {!isLender && (
          <div className="flex items-center justify-end pt-3 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
