import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { mockAPI } from '../data/mockData';
import { formatPrice, formatPriceLac } from '../utils/currency';
import { getPriceLabel, getConfidenceLabel } from '../utils/priceAnalysis';

const Homepage = () => {
  const [topListings, setTopListings] = useState([]);

  // Get top 6 listings for the homepage
  useEffect(() => {
    mockAPI.getListings().then(listings => {
      setTopListings(listings.slice(0, 6));
    });
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          {/* Mobile Layout */}
          <div className="lg:hidden space-y-8">
            {/* Heading */}
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white leading-tight">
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
              <div className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-green rounded-full opacity-20 animate-pulse"></div>
              <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-gradient-green rounded-full opacity-10 animate-pulse"></div>
            </div>

            {/* Tagline */}
            <div className="text-center">
              <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                Discover quality used cars with AI-powered condition scoring and fair pricing. 
                Buy with confidence from verified sellers across Pakistan.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-4">
              <Link 
                to="/marketplace" 
                className="btn-primary text-lg px-8 py-4"
              >
                <i className="fas fa-search mr-2"></i>Browse Cars
              </Link>
              <Link
                to="/listings/new"
                className="btn-primary text-lg px-8 py-4"
              >
                <i className="fas fa-plus-circle mr-2"></i>Sell Your Car
              </Link>
            </div>

            {/* Stats - Mobile */}
            <div className="grid grid-cols-3 gap-2">
              <div className="text-center card-modern p-3">
                <div className="text-xl font-bold text-gradient">500+</div>
                <div className="text-gray-400 text-xs">Cars Listed</div>
              </div>
              <div className="text-center card-modern p-3">
                <div className="text-xl font-bold text-gradient">95%</div>
                <div className="text-gray-400 text-xs">AI Accuracy</div>
              </div>
              <div className="text-center card-modern p-3">
                <div className="text-xl font-bold text-gradient">24/7</div>
                <div className="text-gray-400 text-xs">Support</div>
              </div>
            </div>
          </div>

          {/* Desktop Layout */}
          <div className="hidden lg:grid grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
                  Find Your Perfect
                  <span className="text-gradient block">Used Car</span>
                </h1>
                <p className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
                  Discover quality used cars with AI-powered condition scoring and fair pricing. 
                  Buy with confidence from verified sellers across Pakistan.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-6">
                <Link 
                  to="/marketplace" 
                  className="btn-primary text-lg px-8 py-4"
                >
                  <i className="fas fa-search mr-2"></i>Browse Cars
                </Link>
                <Link
                  to="/listings/new"
                  className="btn-primary text-lg px-8 py-4"
                >
                  <i className="fas fa-plus-circle mr-2"></i>Sell Your Car
                </Link>
              </div>

              {/* Stats - Desktop */}
              <div className="grid grid-cols-3 gap-8 pt-8">
                <div className="text-center card-modern p-6">
                  <div className="text-3xl font-bold text-gradient">500+</div>
                  <div className="text-gray-400 text-sm">Cars Listed</div>
                </div>
                <div className="text-center card-modern p-6">
                  <div className="text-3xl font-bold text-gradient">95%</div>
                  <div className="text-gray-400 text-sm">AI Accuracy</div>
                </div>
                <div className="text-center card-modern p-6">
                  <div className="text-3xl font-bold text-gradient">24/7</div>
                  <div className="text-gray-400 text-sm">Support</div>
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
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-green rounded-full opacity-20 animate-pulse"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-green rounded-full opacity-10 animate-pulse"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Why Choose Our Platform?</h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              We combine cutting-edge AI technology with trusted seller verification to ensure you get the best car buying experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="card-modern-hover p-8 text-center">
              <div className="w-20 h-20 bg-gradient-green rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <i className="fas fa-brain text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">AI-Powered Analysis</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Our advanced AI analyzes car images and data to provide accurate condition scores and fair price predictions.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="card-modern-hover p-8 text-center">
              <div className="w-20 h-20 bg-gradient-green rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <i className="fas fa-handshake text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Verified Sellers</h3>
              <p className="text-gray-600 dark:text-gray-400">
                All sellers are verified with complete contact information and transaction history for your peace of mind.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="card-modern-hover p-8 text-center">
              <div className="w-20 h-20 bg-gradient-green rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <i className="fas fa-dollar-sign text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Fair Pricing</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Get transparent pricing with AI-generated market values and price ranges to ensure you pay a fair price.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Top Listings Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Featured Listings</h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              Discover some of our top-rated car listings with high AI confidence scores.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {topListings.map((listing) => {
              const priceLabel = getPriceLabel(listing.askingPrice, listing.aiPriceRange);
              const confidenceLabel = getConfidenceLabel(listing.aiPriceRange.confidence);
              
              return (
                <Link key={listing.id} to={`/listings/${listing.id}`} className="block">
                  <div className="card-modern-hover overflow-hidden cursor-pointer">
                    {/* Car Image */}
                    <div className="relative h-48 bg-gray-700">
                      <img
                        src={listing.images[0]}
                        alt={`${listing.brand} ${listing.model}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/400x300/374151/9ca3af?text=Car+Image';
                        }}
                      />
                      <div className="absolute top-4 right-4 flex flex-col gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          priceLabel.color === 'green' ? 'bg-green-300 text-gray-900' :
                          priceLabel.color === 'yellow' ? 'bg-yellow-400 text-gray-900' : 'bg-red-400 text-gray-900'
                        }`}>
                          {priceLabel.label}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          confidenceLabel.color === 'green' ? 'bg-green-900 text-gray-100' :
                          confidenceLabel.color === 'yellow' ? 'bg-yellow-400 text-gray-900' : 'bg-red-400 text-gray-900'
                        }`}>
                          {Math.round(listing.aiPriceRange.confidence * 100)}% AI
                        </span>
                      </div>
                    </div>

                    {/* Car Details */}
                    <div className="p-6">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        {listing.brand} {listing.model} {listing.year}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{listing.location.city}, {listing.location.country}</p>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm text-gray-700 dark:text-gray-300 mb-4">
                        <div>
                          <span className="font-semibold">Mileage:</span> {listing.mileage.toLocaleString()} km
                        </div>
                        <div>
                          <span className="font-semibold">Fuel:</span> {listing.fuelType}
                        </div>
                        <div>
                          <span className="font-semibold">Transmission:</span> {listing.transmission}
                        </div>
                        <div>
                          <span className="font-semibold">Year:</span> {listing.year}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-2xl font-bold text-gray-900 dark:text-white">{formatPriceLac(listing.askingPrice)}</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              AI Range: {formatPriceLac(listing.aiPriceRange.lowerBound)} - {formatPriceLac(listing.aiPriceRange.upperBound)}
                            </div>
                          </div>
                          <div className="bg-gradient-green text-gray-900 px-6 py-2 rounded-full text-sm font-semibold">
                            Details
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* View All Button */}
          <div className="text-center">
            <Link 
              to="/marketplace" 
              className="btn-primary text-lg px-8 py-4"
            >
              <i className="fas fa-arrow-right mr-2"></i>View All Listings
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Homepage;
