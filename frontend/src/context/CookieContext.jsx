import React, { createContext, useContext, useState, useEffect } from 'react';

const CookieContext = createContext(null);

const COOKIE_CONSENT_KEY = 'passiton_cookie_consent_v1';

export function CookieProvider({ children }) {
  const [consentState, setConsentState] = useState({
    answered: false,
    strictlyNecessary: true, // Always required for JWT auth and security tokens
    functional: true,        // User UI preferences (e.g. search filter memory)
    analytics: false,        // Non-essential tracking (disabled by default)
  });
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setConsentState({
          answered: true,
          strictlyNecessary: true,
          functional: !!parsed.functional,
          analytics: !!parsed.analytics,
        });
      } catch (e) {
        console.error('Failed to parse saved cookie preferences');
      }
    }
  }, []);

  const saveConsent = (functional, analytics) => {
    const newState = {
      answered: true,
      strictlyNecessary: true,
      functional,
      analytics,
    };
    setConsentState(newState);
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({ functional, analytics, updatedAt: new Date().toISOString() }));
  };

  const acceptAll = () => {
    saveConsent(true, true);
  };

  const acceptNecessaryOnly = () => {
    saveConsent(false, false);
  };

  const updatePreferences = (functional, analytics) => {
    saveConsent(functional, analytics);
    setShowPreferencesModal(false);
  };

  const withdrawConsent = () => {
    localStorage.removeItem(COOKIE_CONSENT_KEY);
    setConsentState({
      answered: false,
      strictlyNecessary: true,
      functional: false,
      analytics: false,
    });
  };

  return (
    <CookieContext.Provider
      value={{
        consentState,
        showPreferencesModal,
        setShowPreferencesModal,
        acceptAll,
        acceptNecessaryOnly,
        updatePreferences,
        withdrawConsent,
      }}
    >
      {children}
    </CookieContext.Provider>
  );
}

export function useCookieConsent() {
  const context = useContext(CookieContext);
  if (!context) {
    throw new Error('useCookieConsent must be used within CookieProvider');
  }
  return context;
}
