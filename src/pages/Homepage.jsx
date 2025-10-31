import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../utils/axiosConfig';
import { mockAPI } from '../data/mockData';
import { formatPrice, formatPriceLac } from '../utils/currency';
import { getPriceLabel, getConfidenceLabel } from '../utils/priceAnalysis';

const Homepage = () => {
  const [topListings, setTopListings] = useState([]);
  const [totalListings, setTotalListings] = useState(0);

  // Get top 6 listings for the homepage
  useEffect(() => {
    mockAPI.getListings().then(listings => {
      setTopListings(listings.slice(0, 6));
    });
  }, []);

  // Fetch total listings count (active and sold only)
  useEffect(() => {
    const fetchTotalListings = async () => {
      try {
        const response = await axiosInstance.get('/listings/stats');
        if (response.data.success) {
          setTotalListings(response.data.data.totalListings || 0);
        }
      } catch (error) {
        console.error('Error fetching listings stats:', error);
        // Set a default value if API call fails
        setTotalListings(500);
      }
    };
    fetchTotalListings();
  }, []);

  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
      color: 'var(--text)'
    }}>
      {/* Hero Section */}
      <section className="relative py-24 px-4 sm:px-6 lg:px-8 overflow-hidden" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 8%) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        borderRadius: '12px',
        marginBottom: '2rem'
      }}>
        <div className="max-w-7xl mx-auto">
          {/* Mobile Layout */}
          <div className="lg:hidden space-y-8">
            {/* Heading */}
            <div className="text-center">
              <h1 className="text-4xl font-bold leading-tight" style={{color: 'var(--text)'}}>
                Find Your Perfect
                <span className="text-gradient block">Used Car</span>
              </h1>
            </div>

            {/* Hero Image - Mobile */}
            <div className="relative">
              <div className="relative z-10 animate-float">
                <img 
                  src="/images/hero-car.png" 
                  alt="AI-Powered Car Analysis" 
                  className="w-full h-auto rounded-2xl scale-105"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/600x400/374151/9ca3af?text=Hero+Car+Image';
                  }}
                />
              </div>
              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full opacity-20 animate-pulse" style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                boxShadow: '0 8px 26px var(--accent-glow)'
              }}></div>
              <div className="absolute -bottom-4 -left-4 w-20 h-20 rounded-full opacity-10 animate-pulse" style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                boxShadow: '0 8px 26px var(--accent-glow)'
              }}></div>
            </div>

            {/* Tagline */}
            <div className="text-center">
              <p className="text-lg leading-relaxed" style={{color: 'var(--subtext)'}}>
                Discover quality used cars with AI-powered condition scoring and fair pricing. 
                Buy with confidence from verified sellers across Pakistan.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-4">
              <Link 
                to="/marketplace" 
                className="btn btn-primary text-lg px-8 py-4"
              >
                <i className="fas fa-search mr-2"></i>Browse Cars
              </Link>
              <Link
                to="/listings/new"
                className="btn btn-primary text-lg px-8 py-4"
              >
                <i className="fas fa-plus-circle mr-2"></i>Sell Your Car
              </Link>
            </div>

            {/* Stats - Mobile */}
            <div className="grid grid-cols-3 gap-2">
              <div className="text-center card-modern p-3">
                <div className="text-xl font-bold text-gradient">{totalListings.toLocaleString()}</div>
                <div className="text-xs" style={{color: 'var(--subtext)'}}>Cars Listed</div>
              </div>
              <div className="text-center card-modern p-3">
                <div className="text-xl font-bold text-gradient">90%</div>
                <div className="text-xs" style={{color: 'var(--subtext)'}}>AI Accuracy</div>
              </div>
              <div className="text-center card-modern p-3">
                <div className="text-xl font-bold text-gradient">24/7</div>
                <div className="text-xs" style={{color: 'var(--subtext)'}}>Support</div>
              </div>
            </div>
          </div>

          {/* Desktop Layout */}
          <div className="hidden lg:grid grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl lg:text-6xl font-bold leading-tight" style={{color: 'var(--text)'}}>
                  Find Your Perfect
                  <span className="text-gradient block">Used Car</span>
                </h1>
                <p className="text-xl leading-relaxed" style={{color: 'var(--subtext)'}}>
                  Discover quality used cars with AI-powered condition scoring and fair pricing. 
                  Buy with confidence from verified sellers across Pakistan.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-6">
                <Link 
                  to="/marketplace" 
                  className="btn btn-primary text-lg px-8 py-4"
                >
                  <i className="fas fa-search mr-2"></i>Browse Cars
                </Link>
                <Link
                  to="/listings/new"
                  className="btn btn-primary text-lg px-8 py-4"
                >
                  <i className="fas fa-plus-circle mr-2"></i>Sell Your Car
                </Link>
              </div>

              {/* Stats - Desktop */}
              <div className="grid grid-cols-3 gap-8 pt-8">
                <div className="text-center card-modern p-6">
                  <div className="text-3xl font-bold text-gradient">{totalListings.toLocaleString()}</div>
                  <div className="text-sm" style={{color: 'var(--subtext)'}}>Cars Listed</div>
                </div>
                <div className="text-center card-modern p-6">
                  <div className="text-3xl font-bold text-gradient">90%</div>
                  <div className="text-sm" style={{color: 'var(--subtext)'}}>AI Accuracy</div>
                </div>
                <div className="text-center card-modern p-6">
                  <div className="text-3xl font-bold text-gradient">24/7</div>
                  <div className="text-sm" style={{color: 'var(--subtext)'}}>Support</div>
                </div>
              </div>
            </div>

            {/* Right Content - Hero Image */}
            <div className="relative">
              <div className="relative z-10 animate-float">
                <img 
                  src="/images/hero-car.png" 
                  alt="AI-Powered Car Analysis" 
                  className="w-full h-auto rounded-2xl scale-110"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/600x400/374151/9ca3af?text=Hero+Car+Image';
                  }}
                />
              </div>
              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full opacity-20 animate-pulse" style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                boxShadow: '0 8px 26px var(--accent-glow)'
              }}></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 rounded-full opacity-10 animate-pulse" style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                boxShadow: '0 8px 26px var(--accent-glow)'
              }}></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 4%) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        borderRadius: '12px',
        marginBottom: '2rem'
      }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4" style={{color: 'var(--text)'}}>Why Choose Our Platform?</h2>
            <p className="text-xl max-w-3xl mx-auto" style={{color: 'var(--subtext)'}}>
              We combine cutting-edge AI technology with trusted seller verification to ensure you get the best car buying experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="card-modern-hover p-8 text-center">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg" style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                boxShadow: '0 8px 26px var(--accent-glow)'
              }}>
                <i className="fas fa-brain text-black text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold mb-4" style={{color: 'var(--text)'}}>AI-Powered Analysis</h3>
              <p style={{color: 'var(--subtext)'}}>
                Our advanced AI analyzes car images and data to provide accurate condition scores and fair price predictions.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="card-modern-hover p-8 text-center">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg" style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                boxShadow: '0 8px 26px var(--accent-glow)'
              }}>
                <i className="fas fa-handshake text-black text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold mb-4" style={{color: 'var(--text)'}}>Verified Sellers</h3>
              <p style={{color: 'var(--subtext)'}}>
                All sellers are verified with complete contact information and transaction history for your peace of mind.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="card-modern-hover p-8 text-center">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg" style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                boxShadow: '0 8px 26px var(--accent-glow)'
              }}>
                <i className="fas fa-dollar-sign text-black text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold mb-4" style={{color: 'var(--text)'}}>Fair Pricing</h3>
              <p style={{color: 'var(--subtext)'}}>
                Get transparent pricing with AI-generated market values and price ranges to ensure you pay a fair price.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Homepage;
