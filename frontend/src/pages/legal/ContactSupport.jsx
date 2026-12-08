import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Textarea from '../../components/common/Textarea';
import Button from '../../components/common/Button';
import { LifeBuoy, Mail, MapPin, Phone, AlertCircle, CheckCircle2 } from 'lucide-react';

const inquiryCategories = [
  { value: 'GENERAL', label: 'General Campus Question' },
  { value: 'DOMAIN_VERIFICATION', label: 'Campus Domain / Account Verification Issue' },
  { value: 'EXCHANGE_DISPUTE', label: 'Physical Handover / Loan Condition Dispute' },
  { value: 'COPYRIGHT_TAKEDOWN', label: 'Copyright Violation / Content Removal Notice' },
  { value: 'TECHNICAL_BUG', label: 'Platform Technical Bug Report' },
];

export default function ContactSupport() {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') === 'copyright' ? 'COPYRIGHT_TAKEDOWN' : 'GENERAL';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [inquiryType, setInquiryType] = useState(initialType);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate support ticket dispatch to campus helpdesk queue
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <main id="main-content" className="flex-1 py-10 bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <div>
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-2">
            <LifeBuoy className="w-4 h-4" aria-hidden="true" />
            <span>Campus Helpdesk &amp; Moderation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Contact &amp; Campus Support
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Reach out to department faculty, student affairs coordinators, or the platform technical team.
          </p>
        </div>

        {/* Verification Alert */}
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Note for Institutional Deployment:</strong> Official phone numbers, helpdesk desk numbers, and email addresses marked with <span className="bg-amber-200 px-1 py-0.5 rounded font-mono font-semibold">[Needs Verification]</span> must be populated with verified institutional contact channels before production release. No artificial or placeholder corporate numbers are generated.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Institutional Contact Information */}
          <div className="space-y-4">
            <div className="p-5 bg-white rounded-lg border border-slate-200 shadow-sm space-y-3">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Official Institutional Directory
              </h2>

              <div className="space-y-3 text-xs text-slate-600">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-semibold text-slate-900 block">Campus Helpdesk Office:</span>
                    <span className="font-mono text-[11px] text-amber-900 bg-amber-50 px-1 rounded block mt-0.5">
                      [Needs Verification: CAMPUS_OFFICE_ADDRESS]
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-semibold text-slate-900 block">Support &amp; Grievance Email:</span>
                    <span className="font-mono text-[11px] text-amber-900 bg-amber-50 px-1 rounded block mt-0.5">
                      [Needs Verification: SUPPORT_EMAIL_ADDRESS]
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-semibold text-slate-900 block">Campus Internal Extension:</span>
                    <span className="font-mono text-[11px] text-amber-900 bg-amber-50 px-1 rounded block mt-0.5">
                      [Needs Verification: CAMPUS_HELPDESK_PHONE]
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div id="faculty" className="p-5 bg-white rounded-lg border border-slate-200 shadow-sm space-y-2">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Departmental Faculty
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Equipment inspections, student upload approvals, dispute arbitration, and course syllabus questions are managed by appointed faculty across Engineering, Science, and Humanities departments.
              </p>
            </div>
          </div>

          {/* Support Ticket Submission Form */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-lg border border-slate-200 p-6 sm:p-8 shadow-sm">
              {submitted ? (
                <div className="py-8 text-center space-y-3">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Support Request Logged</h3>
                  <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                    Thank you. Your support ticket has been dispatched to the designated campus faculty and support team. You will receive an update at your campus email address.
                  </p>
                  <div className="pt-4">
                    <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
                      Submit Another Inquiry
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
                    Submit Support Ticket / Inquiry
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Your Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Anand Kumar"
                      required
                    />
                    <Input
                      label="Campus Email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. anand@campus.edu"
                      required
                    />
                  </div>

                  <Select
                    label="Inquiry Category"
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    options={inquiryCategories}
                    required
                  />

                  <Input
                    label="Subject Line"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Issue confirming return OTP for EE201 Lab Kit"
                    required
                  />

                  <Textarea
                    label="Description of Request or Dispute"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Provide relevant course code, resource title, or details regarding your inquiry..."
                    rows={4}
                    required
                  />

                  <div className="flex justify-end pt-2 border-t border-slate-100">
                    <Button type="submit" variant="primary" size="md" loading={loading}>
                      Submit Ticket
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
