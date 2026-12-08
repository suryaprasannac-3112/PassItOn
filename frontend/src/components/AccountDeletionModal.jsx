import React, { useState } from 'react';
import Modal from './common/Modal';
import Textarea from './common/Textarea';
import Button from './common/Button';
import { api } from '../api/client';
import { AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function AccountDeletionModal({ isOpen, onClose, user, onSuccess }) {
  const [reason, setReason] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (confirmText.trim().toUpperCase() !== 'DELETE') {
      setError('Please type "DELETE" to confirm your request.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const updatedUser = await api.requestAccountDeletion(reason);
      if (onSuccess) onSuccess(updatedUser);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit account deletion request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Request Account Deletion"
      description="Submit a formal request to campus administrators to permanently remove your account."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-700" role="alert">
            {error}
          </div>
        )}

        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-amber-950">Administrative Account Governance</p>
            <p className="leading-relaxed">
              Your deletion request will be reviewed by the platform administrator. Once approved, your account, login credentials, and uploaded resources will be permanently removed.
            </p>
          </div>
        </div>

        <div className="p-3 bg-slate-50 border border-slate-200 rounded-md text-xs space-y-1">
          <div className="flex justify-between text-slate-600">
            <span>Account:</span>
            <strong className="text-slate-900">{user?.name}</strong>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Campus Email:</span>
            <span className="font-mono text-slate-800">{user?.email}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Affiliation:</span>
            <span className="font-semibold text-slate-800">
              {user?.role === 'ROLE_FACULTY' ? `Faculty (Emp ID: ${user?.employeeId || 'N/A'})` : `Student (Roll No: ${user?.rollNumber || 'N/A'})`}
            </span>
          </div>
        </div>

        <Textarea
          label="Reason for Account Deletion (Optional)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. Graduating semester, transferring institutions, or account no longer needed..."
          rows={3}
          helperText="Provides context to campus administrators reviewing your deletion request."
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Type <span className="font-mono text-red-600 font-bold">DELETE</span> to confirm:
          </label>
          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="Type DELETE"
            required
            className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={loading}
            disabled={confirmText.trim().toUpperCase() !== 'DELETE'}
            className="bg-red-600 hover:bg-red-700 focus:ring-red-600 text-white"
          >
            Submit Deletion Request
          </Button>
        </div>
      </form>
    </Modal>
  );
}
