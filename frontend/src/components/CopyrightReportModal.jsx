import React, { useState } from 'react';
import Modal from './common/Modal';
import Input from './common/Input';
import Select from './common/Select';
import Textarea from './common/Textarea';
import Button from './common/Button';
import { api } from '../api/client';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';

const infringementOptions = [
  { value: 'ORIGINAL_AUTHOR_RIGHTS', label: 'I am the author/creator of this material' },
  { value: 'PUBLISHER_COPYRIGHT', label: 'Unauthorized commercial textbook / publisher reprint' },
  { value: 'CONFIDENTIAL_EXAM_PAPER', label: 'Confidential unreleased campus exam or grading key' },
  { value: 'UNAUTHORIZED_SCAN', label: 'Unauthorized scan or proprietary faculty slides' },
];

export default function CopyrightReportModal({ isOpen, onClose, resource }) {
  const [reporterName, setReporterName] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [infringementType, setInfringementType] = useState('ORIGINAL_AUTHOR_RIGHTS');
  const [details, setDetails] = useState('');
  const [declaredUnderHonor, setDeclaredUnderHonor] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!declaredUnderHonor) {
      setError('You must confirm the good faith declaration to submit this notice.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.submitCopyrightReport({
        resourceItemId: resource.id,
        reporterName,
        reporterEmail,
        infringementType,
        details,
        declaredUnderHonor: true,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Failed to submit copyright report.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setError(null);
    setReporterName('');
    setReporterEmail('');
    setDetails('');
    setDeclaredUnderHonor(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetForm}
      title="Report Copyright Violation"
      description={`Submit a formal takedown notice for "${resource?.title || 'this resource'}"`}
    >
      {submitted ? (
        <div className="py-6 text-center space-y-3">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            Takedown Notice Received
          </h3>
          <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
            Your report has been logged with campus department faculty and administration. If the material infringes copyright or campus examination policies, it will be quarantined immediately.
          </p>
          <div className="pt-3">
            <Button variant="outline" size="sm" onClick={resetForm}>
              Close
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-900 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              PassItOn strictly prohibits uploading copyrighted commercial textbooks without publisher authorization or unreleased exam keys. Notices are reviewed promptly by campus faculty and administrators.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-700" role="alert">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Your Full Name"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              placeholder="e.g. Dr. Jane Smith"
              required
            />
            <Input
              label="Contact Email"
              type="email"
              value={reporterEmail}
              onChange={(e) => setReporterEmail(e.target.value)}
              placeholder="e.g. rights@publisher.com"
              required
            />
          </div>

          <Select
            label="Type of Infringement"
            value={infringementType}
            onChange={(e) => setInfringementType(e.target.value)}
            options={infringementOptions}
            required
          />

          <Textarea
            label="Details & Proof of Ownership"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Please specify page numbers, syllabus reference, original source URL, or faculty copyright registration details..."
            rows={3}
            required
          />

          <div className="pt-2 border-t border-slate-100">
            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={declaredUnderHonor}
                onChange={(e) => setDeclaredUnderHonor(e.target.checked)}
                className="mt-0.5 h-4 w-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                required
              />
              <span>
                I declare under penalty of campus honor code perjury that I am the rights holder or authorized to act on behalf of the copyright owner. <strong className="text-red-600">*</strong>
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={resetForm}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              loading={loading}
            >
              Submit Copyright Report
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
