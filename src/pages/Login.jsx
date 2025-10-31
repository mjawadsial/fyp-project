import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { login as loginAPI } from '../services/authService';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(''); // Clear error when user types
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { user, token } = await loginAPI(formData.email, formData.password);
      login(user, token);
      
      // Redirect to intended page or homepage
      const from = location.state?.from?.pathname || '/';
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8" style={{
      background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
      color: 'var(--text)'
    }}>
      <div className="max-w-md w-full space-y-8 p-10 rounded-2xl shadow-xl" style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--card-shadow)',
        backdropFilter: 'blur(8px)'
      }}>
        <div>
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg" style={{
              background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
              boxShadow: '0 8px 26px var(--accent-glow)'
            }}>
              <i className="fas fa-car text-black text-2xl"></i>
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gradient">
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm" style={{color: 'var(--subtext)'}}>
            Welcome back to Car Marketplace
          </p>
        </div>

        {error && (
          <div className="px-4 py-3 rounded-xl" style={{
            background: 'rgba(255, 56, 109, 0.1)',
            border: '1px solid #ff386d',
            color: '#ff386d'
          }}>
            <i className="fas fa-exclamation-circle mr-2"></i>
            {error}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1" style={{color: 'var(--text)'}}>
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="input-modern w-full"
                placeholder="your.email@example.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1" style={{color: 'var(--text)'}}>
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="input-modern w-full pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  <i className={`fas fa-${showPassword ? 'eye-slash' : 'eye'}`}></i>
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <label htmlFor="remember-me" className="flex items-center cursor-pointer">
                <div className="custom-checkbox">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="checkmark"></span>
                </div>
                <span className="ml-3 text-sm" style={{color: 'var(--text)'}}>
                  Remember me
                </span>
              </label>
            </div>

            <div className="text-sm">
              <a href="#" className="font-medium hover:opacity-80 transition-opacity" style={{color: 'var(--accent)'}}>
                Forgot password?
              </a>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="theme-button w-full"
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>Signing in...
                </>
              ) : (
                <>
                  <i className="fas fa-sign-in-alt mr-2"></i>Sign in
                </>
              )}
            </button>
          </div>
        </form>
        
        <p className="mt-4 text-center text-sm" style={{color: 'var(--text)'}}>
          Don't have an account?{' '}
          <Link to="/signup" className="font-medium hover:opacity-80 transition-opacity" style={{color: 'var(--accent)'}}>
            Sign up here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
