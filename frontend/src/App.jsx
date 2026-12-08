import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import CookieBanner from './components/common/CookieBanner';

// Pages
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ResourceDetail from './pages/ResourceDetail';
import UploadResource from './pages/UploadResource';
import Dashboard from './pages/Dashboard';
import AIStudyTools from './pages/AIStudyTools';
import Login from './pages/Login';
import Register from './pages/Register';

// Legal & Institutional Pages
import PrivacyPolicy from './pages/legal/PrivacyPolicy';
import TermsAndConditions from './pages/legal/TermsAndConditions';
import CookiePolicy from './pages/legal/CookiePolicy';
import RefundPolicy from './pages/legal/RefundPolicy';
import AccessibilityStatement from './pages/legal/AccessibilityStatement';
import ContactSupport from './pages/legal/ContactSupport';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <div className="flex-1 flex flex-col">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/resources/:id" element={<ResourceDetail />} />
          <Route path="/resource/:id" element={<ResourceDetail />} />
          <Route path="/upload" element={<UploadResource />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/ai-study-tools" element={<AIStudyTools />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Institutional Compliance and Legal Routes */}
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
          <Route path="/cookie-policy" element={<CookiePolicy />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
          <Route path="/accessibility" element={<AccessibilityStatement />} />
          <Route path="/contact-support" element={<ContactSupport />} />
        </Routes>
      </div>

      <Footer />
      <CookieBanner />
    </div>
  );
}
