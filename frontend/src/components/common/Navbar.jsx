import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import Button from './Button';
import { BookOpen, Shield, PlusCircle, Sparkles, User as UserIcon, LogOut, Menu, X, Bell, ArrowLeftRight } from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    if (!isAuthenticated) return;
    try {
      const [countRes, listRes] = await Promise.all([
        api.getUnreadNotificationsCount().catch(() => ({ unreadCount: 0 })),
        api.getNotifications({ size: 10 }).catch(() => ({ content: [] })),
      ]);
      setUnreadCount(countRes?.unreadCount || 0);
      setNotifications(listRes?.content || listRes || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsAsRead();
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (e) {
      console.error(e);
    }
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.read) {
      try {
        await api.markNotificationAsRead(notif.id);
        setUnreadCount((c) => Math.max(0, c - 1));
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
        );
      } catch (e) {
        console.error(e);
      }
    }
    setNotifOpen(false);
    navigate('/dashboard');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 text-sm font-medium rounded-md transition-colors ${
      isActive
        ? 'bg-slate-100 text-blue-700 font-semibold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
    }`;

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              to={user?.role === 'ROLE_ADMIN' ? '/dashboard' : '/'}
              className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md p-1"
              aria-label="PassItOn Home"
            >
              <div className="w-9 h-9 bg-blue-700 text-white rounded-md flex items-center justify-center shadow-sm">
                <BookOpen className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-tight text-slate-900 leading-tight">
                  PassItOn
                </span>
                <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-500">
                  Campus Exchange
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1" aria-label="Main Navigation">
              {/* Show Browse Catalog only for non-Admin */}
              {user?.role !== 'ROLE_ADMIN' && (
                <NavLink to="/catalog" className={navLinkClass}>
                  Browse Catalog
                </NavLink>
              )}

              {/* Show AI Study Tools only to Students and Guests; Hide for Faculty and Admin */}
              {user?.role !== 'ROLE_FACULTY' && user?.role !== 'ROLE_ADMIN' && (
                <NavLink to="/ai-study-tools" className={navLinkClass}>
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-blue-600" aria-hidden="true" />
                    AI Study Tools
                  </span>
                </NavLink>
              )}

              {/* Dedicated Faculty Navigation */}
              {user?.role === 'ROLE_FACULTY' && (
                <NavLink to="/catalog?facultyOnly=true" className={navLinkClass}>
                  <span className="flex items-center gap-1.5 text-purple-700">
                    <Shield className="w-4 h-4 text-purple-600" aria-hidden="true" />
                    Faculty Vault
                  </span>
                </NavLink>
              )}

              {isAuthenticated && (
                <>
                  {user?.role !== 'ROLE_ADMIN' && (
                    <NavLink to="/upload" className={navLinkClass}>
                      <span className="flex items-center gap-1.5">
                        <PlusCircle className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                        Upload Resource
                      </span>
                    </NavLink>
                  )}
                  <NavLink to="/dashboard" className={navLinkClass}>
                    {user?.role === 'ROLE_ADMIN' ? (
                      <span className="flex items-center gap-1.5 text-blue-700 font-semibold">
                        <Shield className="w-4 h-4 text-blue-600" />
                        Admin Console
                      </span>
                    ) : user?.role === 'ROLE_FACULTY' ? (
                      'Faculty Portal'
                    ) : (
                      'My Dashboard'
                    )}
                  </NavLink>
                </>
              )}
            </nav>

            {/* Right Action Items / User Profile */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <div className="flex items-center gap-3">
                  {/* Notification Bell */}
                  <div className="relative" ref={notifRef}>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(!notifOpen)}
                      className="relative p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors"
                      aria-label="View notifications"
                      title="Campus Notifications"
                    >
                      <Bell className="w-5 h-5" />
                      {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white shadow-sm animate-pulse">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </button>

                    {notifOpen && (
                      <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-lg bg-white shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100 text-left">
                        <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-100">
                          <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                            Campus Alerts {unreadCount > 0 && `(${unreadCount} new)`}
                          </span>
                          {unreadCount > 0 && (
                            <button
                              type="button"
                              onClick={handleMarkAllRead}
                              className="text-[11px] text-blue-600 hover:text-blue-800 font-medium"
                            >
                              Mark all as read
                            </button>
                          )}
                        </div>

                        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                          {notifications.length === 0 ? (
                            <p className="p-4 text-center text-xs text-slate-500">
                              No campus notifications yet.
                            </p>
                          ) : (
                            notifications.map((n) => (
                              <div
                                key={n.id}
                                onClick={() => handleNotificationClick(n)}
                                className={`p-3 text-xs hover:bg-slate-50 cursor-pointer transition-colors flex items-start gap-2.5 ${
                                  !n.read ? 'bg-blue-50/50' : ''
                                }`}
                              >
                                <div className="mt-0.5 p-1 rounded bg-blue-100 text-blue-700 shrink-0">
                                  <ArrowLeftRight className="w-3.5 h-3.5" />
                                </div>
                                <div className="flex-1 space-y-0.5">
                                  <div className="flex items-center justify-between">
                                    <p className={`font-semibold ${!n.read ? 'text-blue-950 font-bold' : 'text-slate-900'}`}>
                                      {n.title}
                                    </p>
                                    {!n.read && (
                                      <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0"></span>
                                    )}
                                  </div>
                                  <p className="text-slate-600 line-clamp-2 leading-relaxed">
                                    {n.message}
                                  </p>
                                  {n.createdAt && (
                                    <span className="text-[10px] text-slate-400 block pt-0.5">
                                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>

                        <div className="border-t border-slate-100 px-3 py-1.5 text-center bg-slate-50">
                          <Link
                            to="/dashboard"
                            onClick={() => setNotifOpen(false)}
                            className="text-[11px] font-semibold text-blue-700 hover:underline"
                          >
                            Go to Material Exchanges &rarr;
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Trust Score Badge - Hidden for Admin */}
                  {user?.role !== 'ROLE_ADMIN' && (
                    <div
                      className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-md text-xs font-medium text-slate-700"
                      title="Campus Trust Score based on on-time returns and condition verification"
                    >
                      <Shield className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                      <span>Trust Score: <strong className="text-slate-900">{user?.trustScore ?? 100}</strong>/100</span>
                    </div>
                  )}

                  {/* User info */}
                  <div className="text-right">
                    <p className="text-xs font-semibold text-slate-900 leading-tight">{user?.name}</p>
                    <p className="text-[10px] text-slate-500">
                      {user?.role === 'ROLE_ADMIN' ? 'Platform Administrator' : user?.department}
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    aria-label="Log out of account"
                  >
                    <LogOut className="w-4 h-4 mr-1.5" aria-hidden="true" />
                    Log Out
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/login">
                    <Button variant="outline" size="sm">
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button variant="primary" size="sm">
                      Create Account
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="flex md:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open navigation menu'}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6" aria-hidden="true" />
                ) : (
                  <Menu className="w-6 h-6" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-4 space-y-2 shadow-md"
            aria-label="Mobile Navigation"
          >
            {user?.role !== 'ROLE_ADMIN' && (
              <NavLink
                to="/catalog"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                Browse Catalog
              </NavLink>
            )}
            {/* Hide AI Study Tools in mobile menu for Faculty and Admin */}
            {user?.role !== 'ROLE_FACULTY' && user?.role !== 'ROLE_ADMIN' && (
              <NavLink
                to="/ai-study-tools"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                AI Study Tools
              </NavLink>
            )}

            {user?.role === 'ROLE_FACULTY' && (
              <NavLink
                to="/catalog?facultyOnly=true"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                Faculty Vault
              </NavLink>
            )}

            {isAuthenticated ? (
              <>
                {user?.role !== 'ROLE_ADMIN' && (
                  <NavLink
                    to="/upload"
                    className={navLinkClass}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Upload Resource
                  </NavLink>
                )}
                <NavLink
                  to="/dashboard"
                  className={navLinkClass}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {user?.role === 'ROLE_ADMIN' ? 'Admin Console' : user?.role === 'ROLE_FACULTY' ? 'Faculty Portal' : 'My Dashboard'}
                </NavLink>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
                    <p className="text-xs text-slate-500">
                      {user?.role === 'ROLE_ADMIN'
                        ? 'Platform Administrator'
                        : `${user?.department || 'Campus'} • Trust Score: ${user?.trustScore}/100`}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    Log Out
                  </Button>
                </div>
              </>
            ) : (
              <div className="pt-3 border-t border-slate-100 flex gap-2">
                <Link to="/login" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" size="sm" className="w-full">
                    Create Account
                  </Button>
                </Link>
              </div>
            )}
          </nav>
        )}
      </header>
    </>
  );
}
