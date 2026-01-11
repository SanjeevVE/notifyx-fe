'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { USE_MOCK_DATA } from '@/lib/mockData';

export default function LoginPage() {
  const router = useRouter();
  const { setToken, setUser } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authApi.login(email, password);

      // Handle response structure - might be { access_token, user } or just token
      if (response.access_token) {
        setToken(response.access_token);
      } else if (response.token) {
        setToken(response.token);
      }

      // Get user data if not included in login response
      let userData = response.user;
      if (!userData) {
        try {
          userData = await authApi.getMe();
        } catch (userErr) {
          console.error('Failed to fetch user data:', userErr);
        }
      }

      if (userData) {
        setUser(userData);
      }

      router.push('/dashboard');
    } catch (err: any) {
      console.error('Login error:', err);
      const errorMessage = err.response?.data?.detail ||
                          err.message ||
                          'Login failed. Please check your credentials.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-50">
      <div className="w-full max-w-md">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl mb-4">
            <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
              <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">EmailPro</h1>
          <p className="text-sm text-gray-600 mt-2">Sign in to your account</p>
        </div>

        {/* Login Card */}
        <div className="card">
          <div className="card-body">
            {/* Mock Data Notice */}
            {USE_MOCK_DATA && (
              <div className="mb-6 p-3 bg-success-50 border border-success-200 rounded-lg">
                <div className="flex items-start">
                  <svg className="w-5 h-5 text-success-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div className="ml-3">
                    <h3 className="text-xs font-semibold text-success-900">Mock Data Mode</h3>
                    <p className="text-xs text-success-700 mt-0.5">
                      Use any email and password to login
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-danger-50 border border-danger-200 rounded-lg">
                <div className="flex items-start">
                  <svg className="w-5 h-5 text-danger-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <div className="ml-3">
                    <h3 className="text-sm font-semibold text-danger-900">Login Failed</h3>
                    <p className="text-sm text-danger-700 mt-0.5">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Real API Credentials Help */}
            {!USE_MOCK_DATA && (
              <div className="mb-6 p-3 bg-info-50 border border-info-200 rounded-lg">
                <div className="flex items-start">
                  <svg className="w-5 h-5 text-info-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div className="ml-3">
                    <h3 className="text-xs font-semibold text-info-900">Test Credentials</h3>
                    <p className="text-xs text-info-700 mt-0.5">
                      Email: admin@acme.com<br />
                      Password: password123
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                type="email"
                label="Email Address"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                error={error ? ' ' : undefined}
              />

              <Input
                type="password"
                label="Password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                error={error ? ' ' : undefined}
              />

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                  />
                  <span className="ml-2 text-gray-700">Remember me</span>
                </label>
                <Link href="/forgot-password" className="link text-sm">
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                variant="primary"
                isLoading={loading}
                className="w-full"
                size="lg"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link href="/signup" className="link">
                  Sign up
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-500 mt-6">
          By signing in, you agree to our{' '}
          <a href="#" className="link">Terms of Service</a>
          {' '}and{' '}
          <a href="#" className="link">Privacy Policy</a>
        </p>
      </div>
    </div>
  );
}
