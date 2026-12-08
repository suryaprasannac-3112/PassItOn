import React from 'react';
import { useCookieConsent } from '../../context/CookieContext';
import Button from '../../components/common/Button';
import { Cookie, Sliders, CheckCircle, RotateCcw } from 'lucide-react';

export default function CookiePolicy() {
  const {
    consentState,
    setShowPreferencesModal,
    withdrawConsent,
  } = useCookieConsent();

  return (
    <main id="main-content" className="flex-1 py-10 bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8 bg-white p-6 sm:p-10 rounded-lg border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-2">
            <Cookie className="w-4 h-4" aria-hidden="true" />
            <span>Browser Storage &amp; Cookie Disclosure</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Cookie &amp; Local Storage Policy
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Last Audited: September 2026 • Platform Version 1.0
          </p>
        </div>

        {/* Current Active Consent Status Card */}
        <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Your Active Storage Preference
            </span>
            <p className="text-xs text-slate-600">
              Strictly Necessary: <strong className="text-emerald-700">Active</strong> • Functional UI:{' '}
              <strong>{consentState.functional ? 'Permitted' : 'Disabled'}</strong> • Analytics:{' '}
              <strong>{consentState.analytics ? 'Permitted' : 'Disabled'}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreferencesModal(true)}
            >
              <Sliders className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
              Change Preferences
            </Button>
            {consentState.answered && (
              <Button
                variant="ghost"
                size="sm"
                onClick={withdrawConsent}
                title="Reset choices and prompt banner again"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                Withdraw Consent
              </Button>
            )}
          </div>
        </div>

        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">1. What Are Cookies and Local Storage?</h2>
          <p>
            Cookies and browser Local Storage are standard web mechanisms that store small configuration strings directly on your computer or mobile device. PassItOn uses modern HTML5 Local Storage primarily for maintaining your secure signed-in session.
          </p>
        </section>

        {/* Complete Storage Audit Table */}
        <section className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">2. Complete Inventory of Storage Keys Used</h2>
          <p>
            The table below documents every single browser storage item created by this platform. We do not use undeclared cookies.
          </p>

          <div className="border border-slate-200 rounded-md overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-900 font-semibold">
                <tr>
                  <th className="p-2.5">Key Name</th>
                  <th className="p-2.5">Category</th>
                  <th className="p-2.5">Duration</th>
                  <th className="p-2.5">Detailed Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="p-2.5 font-mono text-slate-900 font-semibold">passiton_token</td>
                  <td className="p-2.5 text-blue-700 font-medium">Strictly Necessary</td>
                  <td className="p-2.5">24 hours / Logout</td>
                  <td className="p-2.5">Stores cryptographic JWT bearer token to authenticate your campus session with backend REST APIs.</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-mono text-slate-900 font-semibold">passiton_cookie_consent_v1</td>
                  <td className="p-2.5 text-blue-700 font-medium">Strictly Necessary</td>
                  <td className="p-2.5">Persistent</td>
                  <td className="p-2.5">Records your cookie choices so you are not repeatedly prompted on every page load.</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-mono text-slate-900 font-semibold">passiton_filter_pref</td>
                  <td className="p-2.5 text-slate-600">Functional (Optional)</td>
                  <td className="p-2.5">Session</td>
                  <td className="p-2.5">Remembers your last selected department in the catalog to speed up subsequent searches.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">3. Audit of Third-Party Embeds &amp; Trackers</h2>
          <p>
            An audit of the PassItOn codebase confirms:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li><strong>Google Analytics / Tag Manager:</strong> NOT installed or loaded.</li>
            <li><strong>Advertising Pixels (Meta, TikTok, LinkedIn):</strong> NOT installed or loaded.</li>
            <li><strong>Session Replay / Heatmaps (Clarity, Hotjar):</strong> NOT installed or loaded.</li>
            <li><strong>External Media Iframes (YouTube, Vimeo):</strong> None embedded on this application.</li>
            <li><strong>Mapping Services (Google Maps):</strong> Not used; campus locations are provided as structured text (e.g. "Library Room 204").</li>
          </ul>
        </section>

        <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-4">
          <h2 className="text-base font-bold text-slate-900">4. Browser-Level Controls &amp; Disabling</h2>
          <p>
            You may also configure your web browser (Chrome, Firefox, Safari, Edge) to reject all local storage or delete cookies when closing the browser. Note that clearing <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">passiton_token</code> will require you to re-authenticate on your next visit.
          </p>
        </section>
      </div>
    </main>
  );
}
