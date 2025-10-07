import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useDarkMode } from '../hooks/useDarkMode.jsx';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isDarkMode, toggleDarkMode } = useDarkMode();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    // Navbar with glassmorphism effect
        <nav className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl shadow-lg border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Left Section: Logo and Navigation */}
          <div className="flex items-center space-x-6">
                <Link to="/" className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-green rounded-2xl flex items-center justify-center shadow-lg">
                    <i className="fas fa-car text-gray-900 dark:text-white text-lg"></i>
                  </div>
                  <span className="text-gray-900 dark:text-white text-xl font-bold">Used Car Marketplace</span>
                </Link>
            
            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-4">
              <Link to="/marketplace" className="text-gray-700 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-500 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:bg-gray-100 dark:hover:bg-gray-700/50">
                <i className="fas fa-store mr-2"></i>Marketplace
              </Link>
              <Link to="/listings/new" className="text-gray-700 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-500 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:bg-gray-100 dark:hover:bg-gray-700/50">
                <i className="fas fa-plus-circle mr-2"></i>Sell Your Car
              </Link>
            </div>
          </div>

          {/* Right Section: Auth Links and User Menu */}
          <div className="flex items-center space-x-4">
            {/* Auth Links */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Theme Switch */}
              <button
                onClick={toggleDarkMode}
                aria-label="Toggle theme"
                className="px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300 bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700/50 dark:text-gray-200 dark:hover:bg-gray-600/60 border border-gray-200 dark:border-gray-600"
                title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {isDarkMode ? (
                  <span><i className="fas fa-sun mr-2"></i>Light</span>
                ) : (
                  <span><i className="fas fa-moon mr-2"></i>Dark</span>
                )}
              </button>
              <Link to="/login" className="btn-primary text-sm">
                <i className="fas fa-sign-in-alt mr-2"></i>Login
              </Link>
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
          <div className="md:hidden bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-2">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                  <button
                    onClick={toggleDarkMode}
                    aria-label="Toggle theme"
                    className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium text-gray-700 hover:bg-gray-100 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-700/50 dark:hover:text-primary-500 transition-all duration-300"
                  >
                    {isDarkMode ? (
                      <span><i className="fas fa-sun mr-3"></i>Light Mode</span>
                    ) : (
                      <span><i className="fas fa-moon mr-3"></i>Dark Mode</span>
                    )}
                  </button>
                  <Link to="/marketplace" className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium text-gray-700 hover:bg-gray-100 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-700/50 dark:hover:text-primary-500 transition-all duration-300">
                    <i className="fas fa-store mr-3"></i>Marketplace
                  </Link>
                  <Link to="/listings/new" className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium text-gray-700 hover:bg-gray-100 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-700/50 dark:hover:text-primary-500 transition-all duration-300">
                    <i className="fas fa-plus-circle mr-3"></i>Sell Your Car
                  </Link>
                  <Link to="/login" className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium text-gray-700 hover:bg-gray-100 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-700/50 dark:hover:text-primary-500 transition-all duration-300">
                    <i className="fas fa-sign-in-alt mr-3"></i>Login
                  </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;