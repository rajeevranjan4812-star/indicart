import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validateLoginInput } from '../utils/validation';
import GoogleSignInButton from '../components/common/GoogleSignInButton';

const Login = () => {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect target preserved from ProtectedRoute
  const targetFrom = location.state?.from;
  const redirectPath = typeof targetFrom === 'string' ? targetFrom : targetFrom?.pathname || '/products';

  const [formData, setFormData] = useState({
    email: 'rajeev@example.com',
    password: 'password123',
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateLoginInput(formData);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setError(validation.message);
      return;
    }

    setLoading(true);
    const result = await login(formData.email.trim(), formData.password);
    setLoading(false);

    if (result.success) {
      navigate(redirectPath, { replace: true });
    } else {
      setError(result.message);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setError('');
    const result = await loginWithGoogle();
    setGoogleLoading(false);

    if (result.success) {
      navigate(redirectPath, { replace: true });
    } else if (result.message) {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md glass-panel p-8 sm:p-10 rounded-3xl space-y-6 shadow-xl relative overflow-hidden">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 bg-gradient-to-br from-[#84CC16] to-[#65A30D] rounded-2xl flex items-center justify-center text-[#0A0A0A] font-black text-2xl mx-auto shadow-md">
            I
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Sign In to Indicart</h1>
          <p className="text-xs text-slate-500 font-medium">
            Access your orders, wishlist, and fast checkout options.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-bold">
            {error}
          </div>
        )}

        {/* Sign in with Google Button (Official Material Style) */}
        <GoogleSignInButton
          onClick={handleGoogleSignIn}
          loading={googleLoading}
          label="Sign in with Google"
          loadingLabel="Signing in with Google..."
        />

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(fieldErrors.email)}
              className={`w-full px-4 py-3 text-sm bg-[#F8F7FC] border rounded-xl focus:bg-white focus:ring-2 transition text-slate-900 font-medium ${
                fieldErrors.email
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-200/80 focus:border-[#84CC16] focus:ring-[#84CC16]/20'
              }`}
            />
            {fieldErrors.email && (
              <p className="text-[11px] font-bold text-rose-600 mt-1">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-[11px] font-bold text-[#65A30D] hover:underline cursor-pointer"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              autoComplete="current-password"
              aria-invalid={Boolean(fieldErrors.password)}
              className={`w-full px-4 py-3 text-sm bg-[#F8F7FC] border rounded-xl focus:bg-white focus:ring-2 transition text-slate-900 font-medium ${
                fieldErrors.password
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-200/80 focus:border-[#84CC16] focus:ring-[#84CC16]/20'
              }`}
            />
            {fieldErrors.password && (
              <p className="text-[11px] font-bold text-rose-600 mt-1">{fieldErrors.password}</p>
            )}
          </div>

          <p className="text-[11px] text-slate-400">
            Demo account: <strong className="text-slate-600">rajeev@example.com</strong> / <strong className="text-slate-600">password123</strong>
          </p>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-lime-gradient py-3.5 px-6 rounded-full font-black text-sm text-[#0A0A0A] shadow-md hover:shadow-lg disabled:opacity-50 transition cursor-pointer"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500 font-medium">
          Don't have an account yet?{' '}
          <Link to="/register" state={{ from: location.state?.from }} className="font-bold text-[#65A30D] hover:underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
