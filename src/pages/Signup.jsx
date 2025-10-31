import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { signup as signupAPI, sendVerificationCode } from '../services/authService';


const Signup = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    city: '',
    bio: ''
  });

  const [citySearch, setCitySearch] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);

  // Auto-capitalize city input
  const capitalizeWords = (str) => {
    return str.replace(/\b\w/g, l => l.toUpperCase());
  };


  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleCityChange = (e) => {
    const capitalizedValue = capitalizeWords(e.target.value);
    setCitySearch(capitalizedValue);
    setFormData({ ...formData, city: capitalizedValue });
  };

  const handleGetCode = async () => {
    if (!formData.email) {
      setError('Please enter your email address first');
      return;
    }

    setSendingCode(true);
    setError('');

    try {
      await sendVerificationCode(formData.email);
      setCodeSent(true);
      alert('Verification code sent to your email!');
    } catch (err) {
      setError(err.message || 'Failed to send verification code');
    } finally {
      setSendingCode(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (!formData.phone.match(/^\+92\d{10}$/)) {
      setError('Phone number must be in format +92XXXXXXXXXX (10 digits after +92)');
      return;
    }

    if (!formData.city) {
      setError('Please select a city');
      return;
    }

    setLoading(true);

    try {
      const userData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        location: {
          city: formData.city,
          country: 'Pakistan'
        },
        bio: formData.bio,
        contactInfo: {
          email: formData.contactEmail || undefined,
          phone: formData.contactPhone || undefined
        },
        role: 'user'
      };

      const { user, token } = await signupAPI(userData);
      login(user, token);
      
      // Redirect to homepage
      navigate('/');
    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    window.location.href = 'http://localhost:5000/api/auth/google';
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8" style={{
      background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
      color: 'var(--text)'
    }}>
      <div className="max-w-2xl w-full space-y-8 p-10 rounded-2xl shadow-xl" style={{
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
            Create a new account
          </h2>
          <p className="mt-2 text-center text-sm" style={{color: 'var(--subtext)'}}>
            Join our car marketplace community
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
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2" style={{color: 'var(--text)', borderColor: 'var(--border)'}}>
              <i className="fas fa-user mr-2" style={{color: 'var(--accent)'}}></i>
              Personal Information
            </h3>

            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-1" style={{color: 'var(--text)'}}>
                Full Name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className="input-modern w-full"
                placeholder="Ahmed Khan"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1" style={{color: 'var(--text)'}}>
                Email Address *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="input-modern w-full"
                placeholder="your.email@example.com"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-1" style={{color: 'var(--text)'}}>
                Phone Number *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                value={formData.phone}
                onChange={handleChange}
                className="input-modern w-full"
                placeholder="+923001234567"
              />
              <p className="mt-1 text-xs" style={{color: 'var(--subtext)'}}>Format: +92 followed by 10 digits</p>
            </div>

            <div>
              <label htmlFor="city" className="block text-sm font-medium mb-1" style={{color: 'var(--text)'}}>
                <i className="fas fa-map-marker-alt mr-2" style={{color: 'var(--accent)'}}></i>City *
              </label>
              <input
                type="text"
                id="city"
                name="city"
                value={citySearch}
                onChange={handleCityChange}
                placeholder="Enter your city..."
                className="input-modern w-full"
                required
              />
            </div>

            <div>
              <label htmlFor="bio" className="block text-sm font-medium mb-1" style={{color: 'var(--text)'}}>
                Bio (Optional)
              </label>
              <textarea
                id="bio"
                name="bio"
                rows="3"
                value={formData.bio}
                onChange={handleChange}
                className="input-modern w-full"
                placeholder="Tell us about yourself..."
                maxLength={500}
              ></textarea>
              <p className="mt-1 text-xs" style={{color: 'var(--subtext)'}}>{formData.bio.length}/500 characters</p>
            </div>


          </div>

          {/* Account Security */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2" style={{color: 'var(--text)', borderColor: 'var(--border)'}}>
              <i className="fas fa-lock mr-2" style={{color: 'var(--accent)'}}></i>
              Account Security
            </h3>

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1" style={{color: 'var(--text)'}}>
                Password *
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="input-modern w-full pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-80 transition-opacity"
                  style={{color: 'var(--subtext)'}}
                >
                  <i className={`fas fa-${showPassword ? 'eye-slash' : 'eye'}`}></i>
                </button>
              </div>
              <p className="mt-1 text-xs" style={{color: 'var(--subtext)'}}>Minimum 6 characters</p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium mb-1" style={{color: 'var(--text)'}}>
                Confirm Password *
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="input-modern w-full pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-80 transition-opacity"
                  style={{color: 'var(--subtext)'}}
                >
                  <i className={`fas fa-${showConfirmPassword ? 'eye-slash' : 'eye'}`}></i>
                </button>
              </div>
            </div>
          </div>

          {/* Email Verification (Optional for now) */}
          {codeSent && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2" style={{color: 'var(--text)', borderColor: 'var(--border)'}}>
                <i className="fas fa-envelope mr-2" style={{color: 'var(--accent)'}}></i>
                Email Verification
              </h3>

              <div>
                <label htmlFor="verificationCode" className="block text-sm font-medium mb-1" style={{color: 'var(--text)'}}>
                  Verification Code
                </label>
                <div className="flex gap-2">
                  <input
                    id="verificationCode"
                    name="verificationCode"
                    type="text"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    className="input-modern flex-1"
                    placeholder="Enter 6-digit code"
                    maxLength={6}
                  />
                  <button
                    type="button"
                    onClick={handleGetCode}
                    disabled={sendingCode}
                    className="px-4 py-2 text-sm font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      background: 'linear-gradient(90deg, color-mix(in srgb, var(--accent), black 6%), color-mix(in srgb, var(--accent-600), black 6%))',
                      color: '#111',
                      border: '1px solid color-mix(in srgb, var(--accent), black 10%)',
                      boxShadow: '0 10px 30px var(--accent-glow)'
                    }}
                  >
                    {sendingCode ? 'Sending...' : 'Resend'}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="theme-button w-full"
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>Creating account...
                </>
              ) : (
                <>
                  <i className="fas fa-user-plus mr-2"></i>Create Account
                </>
              )}
            </button>
          </div>
        </form>
        
        <p className="mt-4 text-center text-sm" style={{color: 'var(--text)'}}>
          Already have an account?{' '}
          <Link to="/login" className="font-medium hover:opacity-80 transition-opacity" style={{color: 'var(--accent)'}}>
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
