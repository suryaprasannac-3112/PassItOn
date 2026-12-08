import React, { useState } from 'react';
import { useCookieConsent } from '../../context/CookieContext';
import Button from './Button';
import Modal from './Modal';
import { Cookie, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CookieBanner() {
  const {
    consentState,
    showPreferencesModal,
    setShowPreferencesModal,
    acceptAll,
    acceptNecessaryOnly,
    updatePreferences,
  } = useCookieConsent();

  const [functionalToggle, setFunctionalToggle] = useState(consentState.functional);
  const [analyticsToggle, setAnalyticsToggle] = useState(consentState.analytics);

  if (consentState.answered && !showPreferencesModal) {
    return null;
  }

  return (
    <>
      {/* Bottom Floating Consent Bar */}
      {!consentState.answered && (
        <aside
          aria-label="Cookie and data storage consent"
          className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 shadow-lg p-4 sm:p-5"
        >
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-50 text-blue-700 rounded-md shrink-0 mt-0.5">
                <Cookie className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="text-sm text-slate-600">
                <p className="font-semibold text-slate-900 mb-0.5">
                  Your Privacy &amp; Academic Storage Choices
                </p>
                <p>
                  We use strictly necessary browser storage (such as your authentication token) to enable account login, secure resource downloads, and token-verified physical handovers. Non-essential cookies and analytics are disabled by default. Read our{' '}
                  <Link to="/cookie-policy" className="text-blue-700 underline hover:text-blue-800">
                    Cookie Policy
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy-policy" className="text-blue-700 underline hover:text-blue-800">
                    Privacy Policy
                  </Link>.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPreferencesModal(true)}
              >
                Customize
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={acceptNecessaryOnly}
              >
                Essential Only
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={acceptAll}
              >
                Accept All
              </Button>
            </div>
          </div>
        </aside>
      )}

      {/* Preferences Modal */}
      <Modal
        isOpen={showPreferencesModal}
        onClose={() => setShowPreferencesModal(false)}
        title="Manage Storage & Cookie Preferences"
        description="Select which browser storage categories you permit PassItOn to use on this device."
      >
        <div className="space-y-5">
          {/* Strictly Necessary */}
          <div className="p-4 bg-slate-50 rounded-md border border-slate-200 flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                <span className="text-sm font-semibold text-slate-900">
                  Strictly Necessary (Always Active)
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Required for core security, maintaining your signed-in JWT session, and processing verified OTP handovers. Cannot be disabled.
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500 bg-slate-200 px-2 py-1 rounded">
              Required
            </span>
          </div>

          {/* Functional Storage */}
          <div className="p-4 bg-white rounded-md border border-slate-200 flex items-start justify-between gap-4">
            <div>
              <label
                htmlFor="functional-toggle"
                className="text-sm font-semibold text-slate-900 cursor-pointer"
              >
                Functional &amp; Search Preferences
              </label>
              <p className="text-xs text-slate-600 mt-1">
                Remembers your selected department filter, active catalog view preference, and quiz progress state across visits.
              </p>
            </div>
            <input
              id="functional-toggle"
              type="checkbox"
              checked={functionalToggle}
              onChange={(e) => setFunctionalToggle(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer mt-1"
            />
          </div>

          {/* Analytics / Usage Measurement */}
          <div className="p-4 bg-white rounded-md border border-slate-200 flex items-start justify-between gap-4">
            <div>
              <label
                htmlFor="analytics-toggle"
                className="text-sm font-semibold text-slate-900 cursor-pointer"
              >
                Anonymous Performance &amp; Usage Metrics
              </label>
              <p className="text-xs text-slate-600 mt-1">
                Allows us to aggregate general course search demand to help campus libraries stock needed hardware and notes. Never tracks personal identity or external browsing.
              </p>
            </div>
            <input
              id="analytics-toggle"
              type="checkbox"
              checked={analyticsToggle}
              onChange={(e) => setAnalyticsToggle(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer mt-1"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreferencesModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => updatePreferences(functionalToggle, analyticsToggle)}
            >
              Save Preferences
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
