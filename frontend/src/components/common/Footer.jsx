import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ShieldAlert, Sliders } from 'lucide-react';
import { useCookieConsent } from '../../context/CookieContext';
import { useAuth } from '../../context/AuthContext';

export default function Footer() {
  const { setShowPreferencesModal } = useCookieConsent();
  const { user } = useAuth();

  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto border-t border-slate-800" aria-label="Site Footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Purpose */}
          <div className="md:col-span-1 space-y-3">
            <Link to={user?.role === 'ROLE_ADMIN' ? '/dashboard' : '/'} className="flex items-center gap-2 text-white">
              <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-base font-bold tracking-tight">PassItOn</span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed">
              A verified peer-to-peer web system for sharing textbooks, lab hardware, and course notes within academic institutions.
            </p>
            <div className="pt-1">
              <span className="inline-block px-2 py-0.5 text-[11px] font-medium bg-slate-800 text-slate-400 border border-slate-700 rounded">
                Institutional Academic Platform
              </span>
            </div>
          </div>

          {/* Academic Features / Admin Governance */}
          <div>
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              {user?.role === 'ROLE_ADMIN' ? 'Admin Governance' : 'Platform Modules'}
            </h3>
            <ul className="space-y-2 text-xs">
              {user?.role === 'ROLE_ADMIN' ? (
                <>
                  <li>
                    <Link to="/dashboard" className="hover:text-white transition-colors">
                      Admin Console
                    </Link>
                  </li>
                  <li>
                    <Link to="/dashboard" className="hover:text-white transition-colors">
                      Platform Usage &amp; Analytics
                    </Link>
                  </li>
                  <li>
                    <Link to="/dashboard" className="hover:text-white transition-colors">
                      Uploads Monitoring
                    </Link>
                  </li>
                  <li>
                    <Link to="/dashboard" className="hover:text-white transition-colors">
                      User Governance
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/catalog" className="hover:text-white transition-colors">
                      Material Catalog
                    </Link>
                  </li>
                  <li>
                    <Link to="/catalog?category=LAB_HARDWARE" className="hover:text-white transition-colors">
                      Lab Equipment &amp; Kits
                    </Link>
                  </li>
                  <li>
                    <Link to="/catalog?category=LECTURE_NOTES" className="hover:text-white transition-colors">
                      Course Notes &amp; Guides
                    </Link>
                  </li>
                  <li>
                    <Link to="/ai-study-tools" className="hover:text-white transition-colors">
                      AI Quizzes &amp; Flashcards
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Institutional Compliance & Policies */}
          <div>
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Institutional &amp; Legal
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/cookie-policy" className="hover:text-white transition-colors">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="hover:text-white transition-colors">
                  Refund &amp; Peer Exchange Policy
                </Link>
              </li>
              <li>
                <Link to="/accessibility" className="hover:text-white transition-colors">
                  Accessibility Statement
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setShowPreferencesModal(true)}
                  className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors text-left"
                >
                  <Sliders className="w-3 h-3" aria-hidden="true" />
                  Storage Preferences
                </button>
              </li>
            </ul>
          </div>

          {/* Support & Academic Integrity */}
          <div>
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Support &amp; Integrity
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/contact-support" className="hover:text-white transition-colors">
                  Contact Campus Support
                </Link>
              </li>
              <li>
                <Link to="/contact-support#faculty" className="hover:text-white transition-colors">
                  Department Faculty
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  to="/contact-support?type=copyright"
                  className="inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 font-medium transition-colors"
                >
                  <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                  Report Copyright Violation
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>
            &copy; {new Date().getFullYear()} PassItOn. Designed for academic campus resource sharing.
          </p>
          <p className="text-[11px] text-slate-500">
            Complies with applicable data protection and academic fair use frameworks.
          </p>
        </div>
      </div>
    </footer>
  );
}
