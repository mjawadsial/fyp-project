import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { mockAPI } from '../data/mockData';
import { formatPrice, formatPriceLac } from '../utils/currency';
import { getPriceLabel, getConfidenceLabel } from '../utils/priceAnalysis';

const Profile = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('info');
  const [user, setUser] = useState(null);
  const [userListings, setUserListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock user data - in real app, this would fetch from API
    const mockUser = {
      id: parseInt(id) || 1,
      name: 'Fatima Ali',
      email: 'fatima.ali@email.com',
      phone: '+92-301-2345678',
      joinDate: '2023-01-15',
      totalListings: 3,
      verified: true,
      rating: 4.8,
      totalReviews: 24,
      avatar: null, // No avatar image
      bio: 'Passionate car enthusiast with 5+ years of experience in automotive sales. I ensure all my vehicles are well-maintained and fairly priced.',
      location: 'Lahore, Pakistan'
    };

    setUser(mockUser);

    // Get user's listings
    mockAPI.getListings().then(listings => {
      // Filter listings by seller (in real app, this would be by user ID)
      const userListings = listings.filter(listing => 
        listing.seller.name === mockUser.name
      );
      setUserListings(userListings);
      setLoading(false);
    }).catch(error => {
      console.error('Failed to load user data:', error);
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">User Not Found</h1>
          <p className="text-gray-400">The user profile you are looking for does not exist.</p>
          <Link to="/marketplace" className="mt-6 inline-block btn-primary">
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'info', label: 'User Information', icon: 'fas fa-user' },
    { id: 'listings', label: 'Active Listings', icon: 'fas fa-car' }
  ];

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link to="/marketplace" className="inline-flex items-center text-primary-500 hover:text-primary-400 mb-6 transition-colors">
            <i className="fas fa-arrow-left mr-2"></i>
            Back to Marketplace
          </Link>
        </div>

        {/* Profile Header */}
        <div className="card-modern p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="w-24 h-24 bg-gradient-green rounded-full flex items-center justify-center shadow-lg">
                <i className="fas fa-user text-gray-900 text-3xl"></i>
              </div>
            </div>

            {/* User Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-2">{user.name}</h1>
                  <p className="text-gray-400">{user.location}</p>
                </div>
                {user.verified && (
                  <div className="flex items-center justify-center md:justify-end mt-2 md:mt-0">
                    <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      <i className="fas fa-check-circle mr-1"></i>Verified Seller
                    </span>
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-500">{user.totalListings}</div>
                  <div className="text-sm text-gray-400">Listings</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-500">{user.rating}</div>
                  <div className="text-sm text-gray-400">Rating</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-500">{user.totalReviews}</div>
                  <div className="text-sm text-gray-400">Reviews</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-500">
                    {new Date(user.joinDate).getFullYear()}
                  </div>
                  <div className="text-sm text-gray-400">Member Since</div>
                </div>
              </div>

              {/* Bio */}
              {user.bio && (
                <p className="text-gray-300 leading-relaxed">{user.bio}</p>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="card-modern p-6">
          <div className="flex flex-wrap border-b border-gray-700 mb-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-6 py-3 text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'text-primary-500 border-b-2 border-primary-500 bg-primary-500/10'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                }`}
              >
                <i className={`${tab.icon} mr-2`}></i>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="min-h-[400px]">
            {activeTab === 'info' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white mb-6">Contact Information</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center mr-4">
                        <i className="fas fa-envelope text-primary-500"></i>
                      </div>
                      <div>
                        <div className="text-sm text-gray-400">Email</div>
                        <div className="text-white font-medium">{user.email}</div>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center mr-4">
                        <i className="fas fa-phone text-primary-500"></i>
                      </div>
                      <div>
                        <div className="text-sm text-gray-400">Phone</div>
                        <div className="text-white font-medium">{user.phone}</div>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center mr-4">
                        <i className="fas fa-map-marker-alt text-primary-500"></i>
                      </div>
                      <div>
                        <div className="text-sm text-gray-400">Location</div>
                        <div className="text-white font-medium">{user.location}</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center mr-4">
                        <i className="fas fa-calendar-alt text-primary-500"></i>
                      </div>
                      <div>
                        <div className="text-sm text-gray-400">Member Since</div>
                        <div className="text-white font-medium">
                          {new Date(user.joinDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center mr-4">
                        <i className="fas fa-star text-primary-500"></i>
                      </div>
                      <div>
                        <div className="text-sm text-gray-400">Rating</div>
                        <div className="text-white font-medium">
                          {user.rating}/5.0 ({user.totalReviews} reviews)
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center mr-4">
                        <i className="fas fa-shield-alt text-primary-500"></i>
                      </div>
                      <div>
                        <div className="text-sm text-gray-400">Status</div>
                        <div className="text-white font-medium">
                          {user.verified ? 'Verified Seller' : 'Unverified'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-700">
                  <button className="btn-primary">
                    <i className="fas fa-envelope mr-2"></i>Send Message
                  </button>
                  <button className="btn-secondary">
                    <i className="fas fa-phone mr-2"></i>Call Seller
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'listings' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-white">Active Listings</h2>
                  <span className="text-gray-400">{userListings.length} cars listed</span>
                </div>

                {userListings.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {userListings.map((listing) => {
                      const priceLabel = getPriceLabel(listing.askingPrice, listing.aiPriceRange);
                      const confidenceLabel = getConfidenceLabel(listing.aiPriceRange.confidence);

                      return (
                        <Link key={listing.id} to={`/listings/${listing.id}`} className="block">
                          <div className="card-modern-hover overflow-hidden">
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
                              <h3 className="text-xl font-semibold text-white mb-2">
                                {listing.brand} {listing.model} {listing.year}
                              </h3>
                              <p className="text-gray-400 text-sm mb-4">{listing.location.city}, {listing.location.country}</p>
                              
                              <div className="grid grid-cols-2 gap-4 text-sm text-gray-300 mb-4">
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
                                    <div className="text-2xl font-bold text-white">{formatPriceLac(listing.askingPrice)}</div>
                                    <div className="text-sm text-gray-400">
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
                ) : (
                  <div className="text-center py-12">
                    <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-car text-gray-500 text-3xl"></i>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-400 mb-2">No Active Listings</h3>
                    <p className="text-gray-500">This seller hasn't listed any cars yet.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
