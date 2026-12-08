import React from 'react';
import { Eye, CheckCircle2, Keyboard, Monitor, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AccessibilityStatement() {
  return (
    <main id="main-content" className="flex-1 py-10 bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8 bg-white p-6 sm:p-10 rounded-lg border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-2">
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span>Inclusive Design &amp; Digital Access</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Accessibility Statement
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Conformance Target: WCAG 2.2 Level AA • Platform Version 1.0
          </p>
        </div>

        {/* Verification Alert */}
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Note for Institutional Deployment:</strong> Disability coordinator contact details marked with <span className="bg-amber-200 px-1 py-0.5 rounded font-mono font-semibold">[Needs Verification]</span> must be populated with your university's active Student Disability Resource Center info.
          </p>
        </div>

        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">1. Commitment to Accessible Learning</h2>
          <p>
            PassItOn is committed to providing an educational experience accessible to all students, faculty, and researchers, including those with visual, auditory, motor, or cognitive disabilities.
          </p>
          <p>
            We align development practices with the <strong>Web Content Accessibility Guidelines (WCAG) 2.2 Level AA</strong> standards and the Rights of Persons with Disabilities (RPwD) accessibility guidelines.
          </p>
        </section>

        {/* Implemented Accessibility Features */}
        <section className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">2. Implemented Accessibility Features</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-md border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-slate-900 text-xs">
                <Keyboard className="w-4 h-4 text-blue-700" aria-hidden="true" />
                <span>Keyboard Navigability</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                All interactive elements (buttons, inputs, filters, tabs, and modals) are operable via <kbd className="font-mono bg-white px-1 py-0.5 rounded border border-slate-300">Tab</kbd>, <kbd className="font-mono bg-white px-1 py-0.5 rounded border border-slate-300">Enter</kbd>, and <kbd className="font-mono bg-white px-1 py-0.5 rounded border border-slate-300">Space</kbd>. Modals contain focus traps and dismiss immediately on <kbd className="font-mono bg-white px-1 py-0.5 rounded border border-slate-300">Escape</kbd>.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-md border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-slate-900 text-xs">
                <Eye className="w-4 h-4 text-blue-700" aria-hidden="true" />
                <span>High Color Contrast &amp; Focus Rings</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Color combinations satisfy the minimum 4.5:1 contrast ratio for normal text and 3:1 for large headings. High-visibility 2px blue focus rings display on keyboard focus.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-md border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-slate-900 text-xs">
                <Monitor className="w-4 h-4 text-blue-700" aria-hidden="true" />
                <span>Screen Reader Support</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                All forms feature explicit <code className="font-mono text-[11px]">&lt;label&gt;</code> elements linked to inputs. Form errors are programmatically associated using <code className="font-mono text-[11px]">aria-describedby</code> and <code className="font-mono text-[11px]">aria-invalid</code>.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-md border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-slate-900 text-xs">
                <CheckCircle2 className="w-4 h-4 text-blue-700" aria-hidden="true" />
                <span>Reduced Motion Preference</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                The platform respects system <code className="font-mono text-[11px]">prefers-reduced-motion</code> settings by suppressing sliding animations and card flip effects for users sensitive to motion.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Skip Link & Semantics */}
        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">3. Semantic HTML &amp; Navigation Landmarks</h2>
          <p>
            The interface utilizes semantic HTML5 structural tags including <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">&lt;main id="main-content"&gt;</code>, <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">&lt;header&gt;</code>, <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">&lt;nav&gt;</code>, and <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">&lt;footer&gt;</code>. A skip link is rendered at the start of the DOM to permit keyboard and screen-reader users to bypass repetitive navigation.
          </p>
        </section>

        {/* Section 4: Feedback & Assistance */}
        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-4">
          <h2 className="text-base font-bold text-slate-900">4. Accessibility Feedback &amp; Alternate Formats</h2>
          <p>
            If you encounter any digital accessibility barriers or require course notes in an alternate format (e.g. braille, audio transcription, or high-contrast printed notes), please contact:
          </p>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-md text-xs space-y-1 font-mono">
            <p><strong>Office:</strong> [Needs Verification: CAMPUS_EQUAL_OPPORTUNITY_CELL]</p>
            <p><strong>Coordinator Email:</strong> [Needs Verification: ACCESSIBILITY_EMAIL_ADDRESS]</p>
            <p><strong>Campus Location:</strong> [Needs Verification: DISABILITY_SERVICES_ROOM_NO]</p>
          </div>
        </section>
      </div>
    </main>
  );
}
