import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { BookOpen, Info, ShieldCheck, GraduationCap, Briefcase, Check } from 'lucide-react';

export default function Register() {
  const { register, login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('');
  const [isFaculty, setIsFaculty] = useState(false);
  const [rollNumber, setRollNumber] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false); // Un-checked by default!

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!termsAccepted) {
      setError('You must read and accept the Terms & Conditions and Privacy Policy to register.');
      return;
    }

    if (isFaculty) {
      if (!employeeId.trim()) {
        setError('Please provide your official Faculty Employee ID to register as faculty.');
        return;
      }
    } else {
      if (!rollNumber.trim()) {
        setError('Please provide your Registered Student Roll Number to complete registration.');
        return;
      }
    }

    setLoading(true);
    setError(null);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        department: department.trim(),
        role: isFaculty ? 'ROLE_FACULTY' : 'ROLE_STUDENT',
        isFaculty,
        faculty: isFaculty,
        rollNumber: !isFaculty ? rollNumber.trim() : undefined,
        employeeId: isFaculty ? employeeId.trim() : undefined,
        termsAccepted: true,
        marketingConsent: !!marketingConsent,
      });

      // Auto-login after registration
      await login({ email: email.trim(), password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Please check form inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main id="main-content" className="flex-1 py-12 bg-slate-50 flex items-center justify-center">
      <div className="w-full max-w-lg px-4">
        <div className="text-center mb-6">
          <div className="w-10 h-10 bg-blue-700 text-white rounded-md flex items-center justify-center mx-auto mb-3 shadow-sm">
            <BookOpen className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Create Campus Account
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Join your institutional peer-to-peer resource sharing network
          </p>
        </div>

        {/* Data Minimization Notice */}
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-md text-xs text-blue-900 mb-5 flex items-start gap-2">
          <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Data Minimization Notice:</strong> We collect only your name, campus email, department, and institutional identity (Roll No. or Employee ID) to verify campus affiliation and record mutual asset handovers.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 sm:p-8 rounded-lg border border-slate-200 shadow-sm space-y-4"
        >
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-700" role="alert">
              {error}
            </div>
          )}

          {/* Account Affiliation / Role Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Campus Affiliation <span className="text-red-600 font-bold">*</span>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsFaculty(false)}
                className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-all focus:outline-none ${
                  !isFaculty
                    ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <div className="flex items-center gap-1.5">
                    <GraduationCap className={`w-4 h-4 ${!isFaculty ? 'text-blue-700' : 'text-slate-500'}`} />
                    <span className={`text-sm font-bold ${!isFaculty ? 'text-blue-900' : 'text-slate-800'}`}>
                      Student
                    </span>
                  </div>
                  {!isFaculty && (
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">
                  Borrow books, swap kits, and access AI study notes
                </p>
              </button>

              <button
                type="button"
                onClick={() => setIsFaculty(true)}
                className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-all focus:outline-none ${
                  isFaculty
                    ? 'border-purple-600 bg-purple-50/70 ring-2 ring-purple-600/20 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <div className="flex items-center gap-1.5">
                    <Briefcase className={`w-4 h-4 ${isFaculty ? 'text-purple-700' : 'text-slate-500'}`} />
                    <span className={`text-sm font-bold ${isFaculty ? 'text-purple-900' : 'text-slate-800'}`}>
                      Faculty
                    </span>
                  </div>
                  {isFaculty && (
                    <span className="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">
                  Review student uploads &amp; access Faculty Vault
                </p>
              </button>
            </div>

            {/* Quick checkbox option for explicit faculty confirmation */}
            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isFaculty}
                  onChange={(e) => setIsFaculty(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                />
                <span>I am an institutional faculty member / professor</span>
              </label>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                isFaculty
                  ? 'bg-purple-100 text-purple-800'
                  : 'bg-blue-100 text-blue-800'
              }`}>
                {isFaculty ? 'Role: Faculty' : 'Role: Student'}
              </span>
            </div>
          </div>

          <Input
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={isFaculty ? 'e.g. Dr. Ananya Iyer' : 'e.g. Priya Patel'}
            required
            helperText="Used to identify parties during physical book and kit handovers."
          />

          <Input
            label="Campus / Institutional Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={isFaculty ? 'e.g. faculty@campus.edu' : 'e.g. student@campus.edu'}
            required
            helperText="Used for domain verification and important handover notifications."
          />

          {/* Conditional Role-Specific Field: Employee ID for Faculty, Registered Roll No for Student */}
          {isFaculty ? (
            <div className="space-y-2">
              <Input
                label="Faculty Employee ID"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                placeholder="e.g. EMP84920 or FAC-EE-104"
                required
                helperText="Official institutional faculty / employee identification number for staff verification."
              />
              <div className="p-2.5 bg-purple-50 border border-purple-200 rounded-md text-[11px] text-purple-900 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
                <p>
                  <strong>Faculty Authorization:</strong> Faculty accounts receive direct evaluation authority for submitted student course resources and unrestricted access to the restricted Faculty Vault.
                </p>
              </div>
            </div>
          ) : (
            <Input
              label="Registered Roll Number"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              placeholder="e.g. 21CS042 or 2023BCSE014"
              required
              helperText="Your official registered campus student roll number for academic verification."
            />
          )}

          <Input
            label="Department / Program"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="e.g. Computer Science & Engineering"
            required
            helperText="Helps relevant course materials appear in your department catalog."
          />

          <Input
            label="Create Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            required
            helperText="Protected with salted BCrypt cryptographic hashing."
          />

          {/* Strict Consent Separation */}
          <div className="pt-3 border-t border-slate-200 space-y-3">
            {/* Required Terms Checkbox */}
            <div>
              <label className="flex items-start gap-2.5 text-xs text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  required
                />
                <span>
                  I have read and agree to the{' '}
                  <Link to="/terms-and-conditions" target="_blank" className="text-blue-700 underline font-semibold">
                    Terms &amp; Conditions
                  </Link>{' '}
                  and acknowledge the{' '}
                  <Link to="/privacy-policy" target="_blank" className="text-blue-700 underline font-semibold">
                    Privacy Policy
                  </Link>. <strong className="text-red-600">*</strong>
                </span>
              </label>
            </div>

            {/* Optional Marketing / Notification Consent (Never pre-checked) */}
            <div className="p-3 bg-slate-50 rounded-md border border-slate-200">
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>
                  <strong>Optional:</strong> Send me email notifications when new lecture notes or textbooks are uploaded for my course code. You can withdraw this consent anytime in your account settings.
                </span>
              </label>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={loading}
            disabled={!termsAccepted}
            className={`w-full mt-3 ${isFaculty ? 'bg-purple-700 hover:bg-purple-800 focus:ring-purple-600' : ''}`}
          >
            {isFaculty ? 'Create Faculty Account' : 'Create Student Account'}
          </Button>

          <div className="pt-3 border-t border-slate-100 text-center text-xs text-slate-500">
            Already have an institutional account?{' '}
            <Link to="/login" className="text-blue-700 font-semibold underline">
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}

