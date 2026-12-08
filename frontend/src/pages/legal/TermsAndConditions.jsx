import React from 'react';
import { BookOpen, AlertCircle, FileCheck, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TermsAndConditions() {
  return (
    <main id="main-content" className="flex-1 py-10 bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8 bg-white p-6 sm:p-10 rounded-lg border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-2">
            <FileCheck className="w-4 h-4" aria-hidden="true" />
            <span>Academic Guidelines &amp; User Agreement</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Last Updated: September 2026 • Platform Version 1.0
          </p>
        </div>

        {/* Verification Alert */}
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Note for Institutional Deployment:</strong> Institutional names and committee details marked with <span className="bg-amber-200 px-1 py-0.5 rounded font-mono font-semibold">[Needs Verification]</span> must be reviewed and approved by campus student affairs before rollout.
          </p>
        </div>

        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">1. Eligibility &amp; Campus Verification</h2>
          <p>
            PassItOn is restricted to enrolled students, research scholars, teaching assistants, and recognized faculty members of <span className="font-semibold text-amber-900 bg-amber-100 px-1 py-0.5 rounded">[Needs Verification: CAMPUS_NAME]</span>. Users must provide authentic institutional credentials. Sharing or leasing accounts to non-campus entities is strictly prohibited.
          </p>
        </section>

        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">2. Copyright, Plagiarism &amp; Upload Prohibitions</h2>
          <p>
            Users are solely responsible for materials they list or upload. The following conduct is strictly prohibited:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li>Uploading unauthorized complete digital scans of commercial textbooks, copyrighted publisher question banks, or subscription-gated journal articles.</li>
            <li>Uploading unreleased university examination papers, confidential question banks, or faculty grading rubrics in violation of institutional honor codes.</li>
            <li>Claiming original authorship of notes, diagrams, or presentations created by faculty or external authors without proper scholarly attribution.</li>
          </ul>
          <p className="text-xs text-slate-500 pt-1">
            Rights holders may utilize the{' '}
            <Link to="/contact-support?type=copyright" className="text-blue-700 underline font-semibold">
              Report Copyright Violation
            </Link>{' '}
            mechanism to request immediate takedown and faculty review.
          </p>
        </section>

        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">3. Physical Asset Loans, Borrowing &amp; Handover Rules</h2>
          <p>
            When borrowing textbooks, breadboards, microcontrollers, or lab kits:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li><strong>Mutual OTP Verification:</strong> Borrowers and lenders must meet in person on campus and exchange the 6-digit mutual OTP token before physical handover occurs.</li>
            <li><strong>Condition Duty of Care:</strong> Borrowers must exercise reasonable care, keep hardware components organized, and avoid water/electrical damage.</li>
            <li><strong>On-Time Return:</strong> Borrowers must return assets on or before the agreed return date. Unreturned or overdue items result in Campus Trust Score reductions (-15 points) and suspension from borrowing lab hardware.</li>
          </ul>
        </section>

        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">4. Campus Handover Safety Protocols</h2>
          <p>
            For personal safety, all physical exchanges, loans, and peer purchases must be conducted in designated, well-lit public campus locations (such as the Central Library ground floor, department departmental reading rooms, or student activity centers) during regular university operating hours. Never arrange handovers in secluded or non-campus environments.
          </p>
        </section>

        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">5. Limitation of Liability</h2>
          <p>
            PassItOn provides a decentralized directory and state management software for academic peers. The platform does not inspect physical equipment prior to listing, guarantee hardware electrical calibration, or warrant the academic completeness of peer-written notes. Peer disputes are escalated to departmental faculty and the Campus Grievance Committee.
          </p>
        </section>

        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-4">
          <h2 className="text-base font-bold text-slate-900">6. Institutional Governing Law &amp; Jurisdiction</h2>
          <p>
            These terms are governed by the applicable institutional statutes of <span className="font-semibold text-amber-900 bg-amber-100 px-1 py-0.5 rounded">[Needs Verification: CAMPUS_NAME]</span> and the laws of <span className="font-semibold text-amber-900 bg-amber-100 px-1 py-0.5 rounded">[Needs Verification: STATE_AND_JURISDICTION, INDIA]</span>.
          </p>
        </section>
      </div>
    </main>
  );
}
