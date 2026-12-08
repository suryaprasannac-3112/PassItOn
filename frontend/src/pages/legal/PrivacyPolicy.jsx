import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import { Shield, CheckCircle2, AlertCircle } from 'lucide-react';

export default function PrivacyPolicy() {
  const { user, isAuthenticated, updateMarketingConsent } = useAuth();
  const [updating, setUpdating] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleToggleConsent = async (currentConsent) => {
    setUpdating(true);
    setFeedback(null);
    try {
      await updateMarketingConsent(!currentConsent);
      setFeedback('Your consent preference has been updated.');
    } catch (err) {
      setFeedback('Failed to update consent. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <main id="main-content" className="flex-1 py-10 bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8 bg-white p-6 sm:p-10 rounded-lg border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-2">
            <Shield className="w-4 h-4" aria-hidden="true" />
            <span>Data Protection &amp; Academic Privacy</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Last Updated: September 2026 • Platform Version 1.0
          </p>
        </div>

        {/* Verification Alert */}
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Note for Institutional Deployment:</strong> Institutional details marked with <span className="bg-amber-200 px-1 py-0.5 rounded font-mono font-semibold">[Needs Verification]</span> must be reviewed and customized by your institution's legal counsel or administrative office before live production rollout.
          </p>
        </div>

        {/* Section 1: Overview */}
        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">1. Data Minimization &amp; Scope</h2>
          <p>
            PassItOn is an institutional web platform operated within <span className="font-semibold text-amber-900 bg-amber-100 px-1 py-0.5 rounded">[Needs Verification: CAMPUS_NAME / INSTITUTION_NAME]</span> for facilitating peer-to-peer sharing and loans of academic resources.
          </p>
          <p>
            We adhere strictly to data minimization principles. We do not collect extraneous personal data, government IDs, biometric data, or financial payment credentials. Our processing is limited exclusively to data necessary to maintain campus academic accountability.
          </p>
        </section>

        {/* Section 2: Data Collected */}
        <section className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">2. What Information We Collect &amp; Why</h2>
          <div className="border border-slate-200 rounded-md overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-900 font-semibold">
                <tr>
                  <th className="p-2.5">Data Element</th>
                  <th className="p-2.5">Purpose of Processing</th>
                  <th className="p-2.5">Legal Basis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="p-2.5 font-medium text-slate-900">Full Name</td>
                  <td className="p-2.5">To identify lending and borrowing parties during physical on-campus handover.</td>
                  <td className="p-2.5">Contractual Necessity (Platform Operation)</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-medium text-slate-900">Campus Email</td>
                  <td className="p-2.5">To verify active university affiliation and send automated handover OTP tokens.</td>
                  <td className="p-2.5">Campus Authorization &amp; Service Delivery</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-medium text-slate-900">Department</td>
                  <td className="p-2.5">To display relevant course-specific notes and departmental lab equipment.</td>
                  <td className="p-2.5">Legitimate Interest</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-medium text-slate-900">Exchange / Loan Records</td>
                  <td className="p-2.5">To track borrowing duration, physical OTP handovers, and condition audit logs.</td>
                  <td className="p-2.5">Campus Asset Accountability</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-medium text-slate-900">Trust Score Metrics</td>
                  <td className="p-2.5">Calculated based on on-time return history to determine eligibility for lab hardware.</td>
                  <td className="p-2.5">Asset Protection Safeguard</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 3: Third Party Audits */}
        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">3. Third-Party Services &amp; Embeds Audit</h2>
          <p>
            In compliance with strict privacy standards, we have audited this web platform:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li><strong>No Tracking Pixels:</strong> We do not load Google Analytics, Meta Pixel, Microsoft Clarity, Sentry trackers, or advertising scripts.</li>
            <li><strong>No Third-Party Iframes or Fonts:</strong> UI typography uses system fonts (Inter / system sans-serif) without external Google Fonts font-loader dependencies.</li>
            <li><strong>No Payment Gateway Trackers:</strong> PassItOn facilitates direct peer exchanges and does not embed external payment widgets.</li>
          </ul>
        </section>

        {/* Section 4: Security Safeguards */}
        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">4. Information Security Measures</h2>
          <p>
            Passwords are stored using industry-standard salted BCrypt hashing. Web traffic is secured over Transport Layer Security (HTTPS). Handover verifications utilize ephemeral 6-digit mutual one-time tokens (OTP).
          </p>
          <p className="text-xs text-slate-500 italic">
            Notice: No web application or transmission method can be represented as "100% secure" or invulnerable. We implement reasonable, proportionate technical and organizational safeguards appropriate to an educational platform.
          </p>
        </section>

        {/* Section 5: Consent Management & Withdrawal */}
        <section className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-4">
          <h2 className="text-base font-bold text-slate-900">5. Your Consent &amp; Withdrawal Rights</h2>
          <p>
            Optional consents (such as course-code notification emails) are never pre-checked and are maintained strictly separate from acceptance of Terms &amp; Conditions.
          </p>

          {isAuthenticated ? (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <span className="font-semibold text-xs text-slate-900 block">
                Manage Your Optional Email Notification Consent:
              </span>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-700">
                    Course update notifications: <strong>{user?.marketingConsent ? 'Active (Opted In)' : 'Disabled (Opted Out)'}</strong>
                  </p>
                  {feedback && (
                    <p className="text-xs text-emerald-700 font-medium mt-1">{feedback}</p>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  loading={updating}
                  onClick={() => handleToggleConsent(user?.marketingConsent)}
                >
                  {user?.marketingConsent ? 'Withdraw Consent' : 'Opt In to Course Alerts'}
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Sign in to your account at any time to toggle or withdraw optional communication consents.
            </p>
          )}
        </section>

        {/* Section 6: Indian DPDP Act Compliance & Grievance Redressal */}
        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-4">
          <h2 className="text-base font-bold text-slate-900">6. Grievance Officer &amp; Statutory Contacts</h2>
          <p>
            Under the Digital Personal Data Protection (DPDP) framework and applicable educational IT rules, you may contact the designated Campus Grievance Officer for data access, correction, or deletion inquiries:
          </p>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-md text-xs space-y-1 font-mono">
            <p><strong>Officer Name:</strong> [Needs Verification: GRIEVANCE_OFFICER_NAME]</p>
            <p><strong>Designation:</strong> Campus Data Protection &amp; Student Affairs Lead</p>
            <p><strong>Official Office Address:</strong> [Needs Verification: CAMPUS_OFFICE_ADDRESS]</p>
            <p><strong>Official Support Email:</strong> [Needs Verification: SUPPORT_EMAIL_ADDRESS]</p>
            <p><strong>Institution Registration / ID:</strong> [Needs Verification: INSTITUTION_CODE]</p>
          </div>
        </section>
      </div>
    </main>
  );
}
