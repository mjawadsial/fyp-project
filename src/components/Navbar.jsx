import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import NotificationDropdown from './NotificationDropdown';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const userMenuRef = useRef(null);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setShowUserMenu(false);
  };

  return (
    // Navbar with Obsidian Neon Lime glassmorphism effect
        <nav className="bg-surface backdrop-blur-xl shadow-lg border-b border-accent/20 relative z-[9998]" style={{
          background: 'linear-gradient(180deg, rgba(255,255,255, calc(var(--glass-alpha) + 0.01)), rgba(255,255,255, calc(var(--glass-alpha) * 0.4)))',
          borderColor: 'var(--border)',
          boxShadow: 'var(--card-shadow)',
          border: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Left Section: Logo and Navigation */}
          <div className="flex items-center space-x-3 md:space-x-4 lg:space-x-6">
                <Link to="/" className="flex items-center space-x-2 md:space-x-3">
                  <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg" style={{
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                    boxShadow: '0 8px 26px var(--accent-glow)'
                  }}>
                    <i className="fas fa-car text-black text-lg"></i>
                  </div>
                  <span className="hidden lg:block text-white text-xl font-bold">Used Car Marketplace</span>
                </Link>
            
            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-1 md:space-x-2 lg:space-x-4">
              <Link to="/marketplace" className="text-white hover:text-accent px-2 md:px-2 lg:px-4 py-2 rounded-xl text-xs md:text-xs lg:text-sm font-medium transition-all duration-300 hover:bg-surface/50" style={{color: 'var(--text)'}}>
                <i className="fas fa-store mr-1 md:mr-1 lg:mr-2"></i>Marketplace
              </Link>
              <Link to="/pricing" className="text-white hover:text-accent px-2 md:px-2 lg:px-4 py-2 rounded-xl text-xs md:text-xs lg:text-sm font-medium transition-all duration-300 hover:bg-surface/50" style={{color: 'var(--text)'}}>
                <i className="fas fa-tags mr-1 md:mr-1 lg:mr-2"></i>Pricing
              </Link>
              <Link to="/listings/new" className="text-white hover:text-accent px-2 md:px-2 lg:px-4 py-2 rounded-xl text-xs md:text-xs lg:text-sm font-medium transition-all duration-300 hover:bg-surface/50" style={{color: 'var(--text)'}}>
                <i className="fas fa-plus-circle mr-1 md:mr-1 lg:mr-2"></i>Sell
              </Link>
            </div>
          </div>

          {/* Right Section: Auth Links and User Menu */}
          <div className="flex items-center space-x-2 md:space-x-3 lg:space-x-4">
            {/* Auth Links */}
            <div className="hidden md:flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="flex items-center space-x-1 md:space-x-2">
                  {/* Notifications */}
                  <NotificationDropdown />
                  
                  <div className="relative z-[9999]" ref={userMenuRef}>
                    <div className="flex items-center">
                      <Link
                        to={`/profile/${user._id}`}
                        className="flex items-center space-x-1 md:space-x-2 px-2 md:px-3 py-2 rounded-xl hover:bg-surface/50 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{
                          background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                          boxShadow: '0 8px 26px var(--accent-glow)'
                        }}>
                          {user.avatar ? (
                            <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                          ) : (
                            <i className="fas fa-user text-black text-sm"></i>
                          )}
                        </div>
                        <span className="hidden lg:block text-xs md:text-sm font-medium whitespace-nowrap" style={{color: 'var(--text)'}}>{user.name}</span>
                      </Link>
                      <button
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className="ml-1 md:ml-2 px-2 py-2 rounded-lg hover:bg-surface/50 transition-colors"
                      >
                        <i className={`fas fa-chevron-down text-xs transition-transform ${showUserMenu ? 'rotate-180' : ''}`} style={{color: 'var(--subtext)'}}></i>
                      </button>
                    </div>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-48 rounded-xl shadow-lg py-2 z-[9999] transform translate-y-0" style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      boxShadow: 'var(--card-shadow)',
                      backdropFilter: 'blur(8px)'
                    }}>
                      <Link
                        to={`/profile/${user._id}`}
                        className="block px-4 py-2 text-sm hover:bg-surface/50 transition-colors"
                        style={{color: 'var(--text)'}}
                        onClick={() => setShowUserMenu(false)}
                      >
                        <i className="fas fa-user mr-2"></i>My Profile
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          className="block px-4 py-2 text-sm hover:bg-surface/50 transition-colors"
                          style={{color: 'var(--text)'}}
                          onClick={() => setShowUserMenu(false)}
                        >
                          <i className="fas fa-shield-alt mr-2"></i>Admin Dashboard
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-surface/50 transition-colors"
                        style={{color: '#ff386d'}}
                      >
                        <i className="fas fa-sign-out-alt mr-2"></i>Logout
                      </button>
                    </div>
                  )}
                  </div>
                </div>
              ) : (
                <Link to="/login" className="theme-button navbar-btn text-xs md:text-sm">
                  <i className="fas fa-sign-in-alt mr-1 md:mr-2"></i>Login
                </Link>
              )}
            </div>

            {/* User Avatar (when logged in) - Hidden for now */}
            {/* <div className="hidden md:flex items-center space-x-2">
              <div className="w-10 h-10 rounded-2xl border-2 border-primary-500 bg-gradient-green flex items-center justify-center shadow-lg">
                <i className="fas fa-user text-gray-900 text-sm"></i>
              </div>
            </div> */}

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={toggleMenu}
                className="text-gray-300 hover:text-white focus:outline-none focus:text-white transition-colors"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d={isMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t py-2" style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)'
          }}>
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                  <Link to="/marketplace" className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium hover:bg-surface/50 transition-all duration-300" style={{color: 'var(--text)'}}>
                    <i className="fas fa-store mr-3"></i>Marketplace
                  </Link>
                  <Link to="/pricing" className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium hover:bg-surface/50 transition-all duration-300" style={{color: 'var(--text)'}}>
                    <i className="fas fa-tags mr-3"></i>Pricing
                  </Link>
                  <Link to="/listings/new" className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium hover:bg-surface/50 transition-all duration-300" style={{color: 'var(--text)'}}>
                    <i className="fas fa-plus-circle mr-3"></i>Sell Your Car
                  </Link>

                  {isAuthenticated ? (
                    <>
                      <Link to={`/profile/${user._id}`} className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium hover:bg-surface/50 transition-all duration-300" style={{color: 'var(--text)'}}>
                        <i className="fas fa-user mr-3"></i>My Profile
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium hover:bg-surface/50 transition-all duration-300" style={{color: 'var(--text)'}}>
                          <i className="fas fa-shield-alt mr-3"></i>Admin Dashboard
                        </Link>
                      )}
                      <button onClick={handleLogout} className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium hover:bg-surface/50 transition-all duration-300" style={{color: '#ff386d'}}>
                        <i className="fas fa-sign-out-alt mr-3"></i>Logout
                      </button>
                    </>
                  ) : (
                    <Link to="/login" className="theme-button navbar-btn w-full text-center px-4 py-3 text-base font-medium">
                      <i className="fas fa-sign-in-alt mr-3"></i>Login
                    </Link>
                  )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;