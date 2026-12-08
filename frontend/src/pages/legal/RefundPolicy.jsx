import React from 'react';
import { AlertCircle, ArrowLeftRight, HelpCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RefundPolicy() {
  return (
    <main id="main-content" className="flex-1 py-10 bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8 bg-white p-6 sm:p-10 rounded-lg border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-2">
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            <span>Peer Exchange &amp; Financial Model</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Refund &amp; Peer Exchange Policy
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Last Updated: September 2026 • Platform Version 1.0
          </p>
        </div>

        {/* Verification Alert */}
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Note for Institutional Deployment:</strong> Departmental deposit rules marked with <span className="bg-amber-200 px-1 py-0.5 rounded font-mono font-semibold">[Needs Verification]</span> must be aligned with campus laboratory equipment borrowing regulations.
          </p>
        </div>

        {/* Section 1: Actual Operational Model */}
        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">1. Actual Platform Operational Model</h2>
          <p>
            PassItOn is a peer-to-peer campus coordination tool designed to facilitate direct academic sharing. <strong>PassItOn does not process online payments, does not operate a payment gateway, and does not hold funds or security deposits in escrow.</strong>
          </p>
          <p>
            Because the platform does not collect transaction fees or merchant payments, standard merchant payment gateway chargebacks and automated digital refunds do not apply through the web application.
          </p>
        </section>

        {/* Section 2: Policy by Resource Operation */}
        <section className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">2. Terms Governing Resource Operations</h2>

          <div className="space-y-3">
            <div className="p-4 bg-slate-50 rounded-md border border-slate-200">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
                A. Digital Lecture Notes &amp; Exam Papers (Free Download)
              </h3>
              <p className="text-xs text-slate-600">
                All digital lecture notes, cheatsheets, and question archives are shared free of cost for student educational benefit. No payment or refund is involved.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-md border border-slate-200">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
                B. Borrowing &amp; Equipment Loans (Token-Verified)
              </h3>
              <p className="text-xs text-slate-600">
                Borrowing laboratory kits and textbooks is free. If a lender requires a refundable physical security deposit for high-value laboratory equipment (as permitted under <span className="font-semibold text-amber-900 bg-amber-100 px-1 py-0.5 rounded">[Needs Verification: CAMPUS_LAB_REGULATIONS]</span>), such deposit is handed over directly in person between peers and must be refunded in full upon return of the undamaged equipment verified by return OTP.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-md border border-slate-200">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
                C. Material Exchange (Item-for-Item Swaps)
              </h3>
              <p className="text-xs text-slate-600">
                Exchanges are barter transactions of academic materials. Both students must inspect the physical condition of the swapped books or kits prior to finalizing the exchange. Once both parties agree and complete the physical swap, exchanges are considered final.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-md border border-slate-200">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
                D. Peer-to-Peer Textbook Sales (In-Person Settlement)
              </h3>
              <p className="text-xs text-slate-600">
                Any textbook sales listed on PassItOn represent direct in-person student transactions settled via cash or direct UPI at campus meetup. Buyers must inspect pages, editions, and completeness <strong>before</strong> transferring payment. PassItOn cannot reverse peer-to-peer UPI transfers.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Dispute Resolution Protocol */}
        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-4">
          <h2 className="text-base font-bold text-slate-900">3. Campus Peer Dispute Resolution</h2>
          <p>
            In the event that an item is not returned, is damaged during a loan period, or an exchange dispute arises:
          </p>
          <ol className="list-decimal pl-5 space-y-1 text-xs">
            <li><strong>Condition Audit Log Review:</strong> Department faculty and administrators will examine the pre-handover and post-return condition audit logs recorded in the system.</li>
            <li><strong>Campus Trust Score Adjustment:</strong> Responsible parties will receive score deductions (-25 points for damaged assets; -15 points for overdue returns).</li>
            <li><strong>Institutional Escalation:</strong> Unresolved equipment loss will be referred to <span className="font-semibold text-amber-900 bg-amber-100 px-1 py-0.5 rounded">[Needs Verification: CAMPUS_STUDENT_DISCIPLINARY_COMMITTEE]</span> under institutional property rules.</li>
          </ol>
        </section>
      </div>
    </main>
  );
}
