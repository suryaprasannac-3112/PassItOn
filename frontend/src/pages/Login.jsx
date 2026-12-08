import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { BookOpen } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid campus credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main id="main-content" className="flex-1 py-14 bg-slate-50 flex items-center justify-center">
      <div className="w-full max-w-md px-4">
        <div className="text-center mb-8">
          <div className="w-10 h-10 bg-blue-700 text-white rounded-md flex items-center justify-center mx-auto mb-3 shadow-sm">
            <BookOpen className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Sign In to PassItOn
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Access your campus resource exchanges, loans, and study tools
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

          <Input
            label="Campus Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@campus.edu"
            required
            helperText="Enter the email associated with your institutional account."
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={loading}
            className="w-full mt-2"
          >
            Sign In
          </Button>

          <div className="pt-3 border-t border-slate-100 text-center text-xs text-slate-500">
            New to the campus platform?{' '}
            <Link to="/register" className="text-blue-700 font-semibold underline">
              Create an account
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
