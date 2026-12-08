import React, { useState } from 'react';
import Modal from './common/Modal';
import Input from './common/Input';
import Select from './common/Select';
import Textarea from './common/Textarea';
import Button from './common/Button';
import { api } from '../api/client';
import { ArrowLeftRight } from 'lucide-react';

const conditionOptions = [
  { value: 'NEW', label: 'Brand New (Unused)' },
  { value: 'LIKE_NEW', label: 'Like New (Minor wear)' },
  { value: 'GOOD', label: 'Good (Readable, all parts working)' },
  { value: 'FAIR', label: 'Fair (Highlighted / visible wear)' },
];

export default function ExchangeModal({ isOpen, onClose, resource, onSuccess }) {
  const [offeredTitle, setOfferedTitle] = useState('');
  const [offeredDescription, setOfferedDescription] = useState('');
  const [offeredCondition, setOfferedCondition] = useState('GOOD');
  const [meetingLocation, setMeetingLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.proposeExchange({
        targetItemId: resource.id,
        offeredTitle,
        offeredDescription,
        offeredCondition,
        meetingLocation: meetingLocation.trim() || undefined,
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit exchange proposal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Propose Material Exchange"
      description={`Swap one of your academic resources for "${resource?.title}"`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-700" role="alert">
            {error}
          </div>
        )}

        <div className="p-3 bg-slate-50 border border-slate-200 rounded-md flex items-center gap-3">
          <div className="p-2 bg-blue-100 text-blue-700 rounded-md shrink-0">
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="text-xs text-slate-700">
            <p className="font-semibold text-slate-900">Target Resource: {resource?.title}</p>
            <p className="text-slate-500">Listed by {resource?.uploaderName || 'peer'} ({resource?.courseCode})</p>
          </div>
        </div>

        <Input
          label="Your Offered Item Title"
          value={offeredTitle}
          onChange={(e) => setOfferedTitle(e.target.value)}
          placeholder="e.g. Database System Concepts (Silberschatz 7th Ed)"
          required
        />

        <Select
          label="Condition of Your Item"
          value={offeredCondition}
          onChange={(e) => setOfferedCondition(e.target.value)}
          options={conditionOptions}
          required
        />

        <Textarea
          label="Item Description & Swap Note"
          value={offeredDescription}
          onChange={(e) => setOfferedDescription(e.target.value)}
          placeholder="Describe edition, annotations, accessories or study guides included..."
          rows={3}
          required
        />

        <Input
          label="Preferred Campus Meetup Spot / Timing (Optional)"
          value={meetingLocation}
          onChange={(e) => setMeetingLocation(e.target.value)}
          placeholder="e.g. Can meet at RB 312 at 3:30 PM or Central Library"
          helperText="Suggest your preferred meetup location and time for in-person inspection."
        />

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={loading}
          >
            Request Exchange
          </Button>
        </div>
      </form>
    </Modal>
  );
}
