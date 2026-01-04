import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/adminService';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    users: { total: 0 },
    listings: { total: 0, active: 0, sold: 0 },
    reviews: { total: 0, pending: 0, approved: 0 }
  });
  const [pendingReviews, setPendingReviews] = useState([]);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await adminService.getStats();
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
        setError('Failed to load dashboard statistics');
      } finally {
    setLoading(false);
      }
    };

    fetchStats();
  }, []);

  useEffect(() => {
    const fetchTabData = async () => {
      try {
        switch (activeTab) {
          case 'reviews':
            const reviewsResponse = await adminService.getPendingReviews();
            setPendingReviews(reviewsResponse.data.reviews);
            break;
          case 'users':
            const usersResponse = await adminService.getUsers();
            setUsers(usersResponse.data.users);
            break;
          case 'listings':
            const listingsResponse = await adminService.getListings();
            setListings(listingsResponse.data.listings);
            break;
          case 'reports':
            const reportsResponse = await adminService.getReports();
            setReports(reportsResponse.data.reports);
            break;
          default:
            break;
        }
      } catch (error) {
        console.error(`Error fetching ${activeTab} data:`, error);
        setError(`Failed to load ${activeTab} data`);
      }
    };

    if (activeTab !== 'overview') {
      fetchTabData();
    }
  }, [activeTab]);

  const handleApproveReview = async (reviewId) => {
    try {
      await adminService.approveReview(reviewId);
    setPendingReviews(prev => prev.filter(r => r._id !== reviewId));

      const statsResponse = await adminService.getStats();
      setStats(statsResponse.data);
    } catch (error) {
      console.error('Error approving review:', error);
      setError('Failed to approve review');
    }
  };

  const handleRejectReview = async (reviewId) => {
    try {
      await adminService.rejectReview(reviewId);
    setPendingReviews(prev => prev.filter(r => r._id !== reviewId));

      const statsResponse = await adminService.getStats();
      setStats(statsResponse.data);
    } catch (error) {
      console.error('Error rejecting review:', error);
      setError('Failed to reject review');
    }
  };

  const handleUpdateReportStatus = async (reportId, status) => {
    try {
      await adminService.updateReportStatus(reportId, status);
      setReports(prev => prev.map(r => 
        r._id === reportId ? { ...r, status } : r
      ));
    } catch (error) {
      console.error('Error updating report status:', error);
      setError('Failed to update report status');
    }
  };

  const handleUpdateUserTier = async (userId, tier) => {
    try {
      await adminService.updateUser(userId, { subscriptionTier: tier });
      setUsers(prev => prev.map(u => 
        u._id === userId ? { ...u, subscriptionTier: tier } : u
      ));
    } catch (error) {
      console.error('Error updating user tier:', error);
      setError('Failed to update user tier');
    }
  };

  const handleToggleVerification = async (userId, isVerified) => {
    try {
      await adminService.updateUser(userId, { isVerified });
      setUsers(prev => prev.map(u => 
        u._id === userId ? { ...u, isVerified } : u
      ));
    } catch (error) {
      console.error('Error toggling verification:', error);
      setError('Failed to update verification status');
    }
  };

  const handlePromoteToAdmin = async (userId) => {
    try {
      await adminService.updateUser(userId, { role: 'admin' });
      setUsers(prev => prev.map(u => 
        u._id === userId ? { ...u, role: 'admin' } : u
      ));
    } catch (error) {
      console.error('Error promoting user:', error);
      setError('Failed to promote user to admin');
    }
  };

  const handleSyncUserStats = async (userId = null) => {
    try {
      setLoading(true);
      const response = await adminService.syncUserStats(userId);
      
      // Refresh users list after sync
      const usersResponse = await adminService.getUsers();
      setUsers(usersResponse.data.users);
      
      alert(response.message || 'User stats synced successfully!');
    } catch (error) {
      console.error('Error syncing user stats:', error);
      setError('Failed to sync user stats');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = (userId) => {

    console.log('Send message to user:', userId);
  };

  const handleDeleteListing = async (listingId) => {
    if (window.confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      try {
        await adminService.deleteListing(listingId);
        setListings(prev => prev.filter(l => l._id !== listingId));

        const statsResponse = await adminService.getStats();
        setStats(statsResponse.data);
      } catch (error) {
        console.error('Error deleting listing:', error);
        setError('Failed to delete listing');
      }
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'fas fa-chart-line' },
    { id: 'reviews', label: 'Pending Reviews', icon: 'fas fa-star', badge: stats.reviews.pending },
    { id: 'reports', label: 'User Reports', icon: 'fas fa-flag', badge: reports.filter(r => r.status === 'pending').length },
    { id: 'users', label: 'Users', icon: 'fas fa-users' },
    { id: 'listings', label: 'Listings', icon: 'fas fa-car' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
        color: 'var(--text)'
      }}>
        <div className="text-center">
          <div 
            className="animate-spin rounded-full h-12 w-12 mx-auto mb-4"
            style={{
              border: '3px solid rgba(168, 255, 90, 0.2)',
              borderTopColor: '#A8FF5A',
              borderRightColor: '#A8FF5A',
              boxShadow: '0 0 20px rgba(168, 255, 90, 0.4)'
            }}
          ></div>
          <p style={{ color: 'var(--subtext)' }}>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
        color: 'var(--text)'
      }}>
        <div className="text-center">
          <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4" style={{
            background: 'rgba(255, 82, 82, 0.2)',
            border: '2px solid rgba(255, 82, 82, 0.4)'
          }}>
            <i className="fas fa-exclamation-triangle text-3xl" style={{ color: '#ff5252' }}></i>
          </div>
          <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text)' }}>Error Loading Dashboard</h3>
          <p className="mb-4" style={{ color: 'var(--subtext)' }}>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg transition-colors font-medium"
            style={{
              background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
              color: '#111',
              boxShadow: '0 4px 12px var(--accent-glow)'
            }}
            onMouseEnter={(e) => {
              e.target.style.filter = 'brightness(1.1)';
            }}
            onMouseLeave={(e) => {
              e.target.style.filter = 'none';
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8" style={{
      background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
      color: 'var(--text)'
    }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" style={{color: 'var(--text)'}}>Admin Dashboard</h1>
          <p style={{color: 'var(--subtext)'}}>Manage reviews, users, and listings</p>
        </div>

        {/* Tabs */}
        <div className="card-modern p-6">
          <div className="flex flex-wrap border-b border-gray-600 mb-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-6 py-3 text-sm font-medium transition-all duration-200 relative ${
                  activeTab === tab.id
                    ? 'text-[#A8FF5A] border-b-2 border-[#A8FF5A] bg-[#A8FF5A]/10'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                }`}
              >
                <i className={`${tab.icon} mr-2`}></i>
                {tab.label}
                {tab.badge > 0 && (
                  <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="min-h-[500px]">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white mb-6">Platform Statistics</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Users Card */}
                  <div className="card-modern p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                        <i className="fas fa-users text-blue-400 text-xl"></i>
                      </div>
                      <button
                        onClick={() => setActiveTab('users')}
                        className="text-[#A8FF5A] hover:text-[#C6FF7F] text-sm transition-colors"
                      >
                        View All →
                      </button>
                    </div>
                    <h3 className="text-3xl font-bold text-white mb-1">{stats.users.total}</h3>
                    <p className="text-gray-300 text-sm">Total Users</p>
                  </div>

                  {/* Listings Card */}
                  <div className="card-modern p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                        <i className="fas fa-car text-green-400 text-xl"></i>
                      </div>
                      <button
                        onClick={() => setActiveTab('listings')}
                        className="text-[#A8FF5A] hover:text-[#C6FF7F] text-sm transition-colors"
                      >
                        View All →
                      </button>
                    </div>
                    <h3 className="text-3xl font-bold text-white mb-1">{stats.listings.total}</h3>
                    <p className="text-gray-300 text-sm">Total Listings</p>
                    <div className="mt-3 flex gap-4 text-xs">
                      <span className="text-green-400">
                        <i className="fas fa-circle text-[6px] mr-1"></i>
                        {stats.listings.active} Active
                      </span>
                      <span className="text-gray-400">
                        <i className="fas fa-circle text-[6px] mr-1"></i>
                        {stats.listings.sold} Sold
                      </span>
                    </div>
                  </div>

                  {/* Reviews Card */}
                  <div className="card-modern p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                        <i className="fas fa-star text-yellow-400 text-xl"></i>
                      </div>
                      <button
                        onClick={() => setActiveTab('reviews')}
                        className="text-[#A8FF5A] hover:text-[#C6FF7F] text-sm transition-colors"
                      >
                        Review →
                      </button>
                    </div>
                    <h3 className="text-3xl font-bold text-white mb-1">{stats.reviews.pending}</h3>
                    <p className="text-gray-300 text-sm">Pending Reviews</p>
                    <div className="mt-3 text-xs text-gray-300">
                      {stats.reviews.approved} approved of {stats.reviews.total} total
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Pending Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">Pending Reviews</h2>
                  <span className="text-gray-300">{pendingReviews.length} pending</span>
                </div>

                {pendingReviews.length > 0 ? (
                  <div className="space-y-4">
                    {pendingReviews.map((review) => (
                      <div key={review._id} className="card-modern p-6">
                        <div className="flex flex-col lg:flex-row gap-6">
                          {/* Review Content */}
                          <div className="flex-1">
                            <div className="flex items-start gap-4 mb-4">
                              <div className="w-12 h-12 bg-gradient-green rounded-full flex items-center justify-center flex-shrink-0">
                                <i className="fas fa-user text-gray-900 text-lg"></i>
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-semibold text-white">{review.user.name}</h3>
                                  <div className="flex">
                                    {[...Array(5)].map((_, i) => (
                                      <i
                                        key={i}
                                        className={`fas fa-star text-sm ${
                                          i < review.rating ? 'text-yellow-400' : 'text-gray-500'
                                        }`}
                                      ></i>
                                    ))}
                                  </div>
                                </div>
                                <p className="text-sm text-gray-300 mb-2">
                                  For: <Link to={`/listings/${review.listing._id}`} className="text-[#A8FF5A] hover:underline">
                                    {review.listing.title || `${review.listing.brand} ${review.listing.model}`}
                                  </Link>
                                </p>
                                <p className="text-gray-300 leading-relaxed">{review.comment}</p>
                                <p className="text-xs text-gray-400 mt-2">
                                  {new Date(review.createdAt).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex lg:flex-col gap-3 lg:w-40">
                            <button
                              onClick={() => handleApproveReview(review._id)}
                              className="flex-1 lg:flex-initial px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
                            >
                              <i className="fas fa-check mr-2"></i>Approve
                            </button>
                            <button
                              onClick={() => handleRejectReview(review._id)}
                              className="flex-1 lg:flex-initial px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
                            >
                              <i className="fas fa-times mr-2"></i>Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-check-circle text-green-500 text-3xl"></i>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-300 mb-2">No Pending Reviews</h3>
                    <p className="text-gray-400">All reviews have been processed</p>
                  </div>
                )}
              </div>
            )}

            {/* Reports Tab */}
            {activeTab === 'reports' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">User Reports</h2>
                  <span className="text-gray-300">
                    {reports.filter(r => r.status === 'pending').length} pending
                  </span>
                </div>

                {reports.length > 0 ? (
                  <div className="space-y-4">
                    {reports.map((report) => (
                      <div key={report._id} className="card-modern p-6">
                        <div className="flex flex-col lg:flex-row gap-6">
                          {/* Report Content */}
                          <div className="flex-1">
                            <div className="flex items-start gap-4 mb-4">
                              <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                                <i className="fas fa-flag text-red-500 text-lg"></i>
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-semibold text-white">
                                    Report by {report.reportedBy?.name || 'Unknown'}
                                  </h3>
                                  <span className={`px-2 py-1 text-xs rounded-full ${
                                    report.status === 'pending' ? 'bg-yellow-900/30 text-yellow-300 border border-yellow-600/30' :
                                    report.status === 'resolved' ? 'bg-green-900/30 text-green-300 border border-green-600/30' :
                                    'bg-gray-800/50 text-gray-300 border border-gray-600/30'
                                  }`}>
                                    {report.status}
                                  </span>
                                </div>
                                <p className="text-sm text-white mb-2">
                                  Reported user: {report.reportedUser?.name || 'Unknown'}
                                </p>
                                <p className="text-sm text-white mb-2">
                                  Reason: {report.reason}
                                </p>
                                <p className="text-gray-300 leading-relaxed mb-2">
                                  {report.description}
                                </p>
                                {report.adminNote && (
                                  <div className="bg-blue-900/20 p-3 rounded-lg border border-blue-600/30">
                                    <p className="text-sm text-blue-300">
                                      <strong>Admin Note:</strong> {report.adminNote}
                                    </p>
                                  </div>
                                )}
                                <p className="text-xs text-gray-400 mt-2">
                                  {new Date(report.createdAt).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          {report.status === 'pending' && (
                            <div className="flex lg:flex-col gap-3 lg:w-40">
                              <button
                                onClick={() => handleUpdateReportStatus(report._id, 'resolved')}
                                className="flex-1 lg:flex-initial px-4 py-2 bg-[#A8FF5A] hover:bg-[#C6FF7F] text-black rounded-lg font-medium transition-colors"
                              >
                                <i className="fas fa-check mr-2"></i>Resolve
                              </button>
                              <button
                                onClick={() => handleUpdateReportStatus(report._id, 'dismissed')}
                                className="flex-1 lg:flex-initial px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                              >
                                <i className="fas fa-times mr-2"></i>Dismiss
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-flag text-gray-400 text-3xl"></i>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-300 mb-2">No Reports</h3>
                    <p className="text-gray-400">No user reports to review</p>
                </div>
                )}
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">User Management</h2>
                  <div className="flex items-center gap-4">
                    <span className="text-gray-300">{users.length} users</span>
                    <button
                      onClick={() => handleSyncUserStats()}
                      disabled={loading}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Sync all users' stats with actual listing data"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                      </svg>
                      {loading ? 'Syncing...' : 'Sync All Stats'}
                    </button>
                  </div>
                </div>

                {users.length > 0 ? (
                  <div className="space-y-4">
                    {users.map((user) => (
                      <div key={user._id} className="card-modern p-6">
                        <div className="flex flex-col lg:flex-row gap-6">
                          {/* User Info */}
                          <div className="flex-1">
                            <div className="flex items-start gap-4 mb-4">
                              <div className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden bg-gray-100 dark:bg-gray-700">
                                {user.avatar ? (
                                  <img 
                                    src={user.avatar} 
                                    alt={user.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.style.display = 'none';
                                      e.target.nextSibling.style.display = 'flex';
                                    }}
                                  />
                                ) : null}
                                <div className="w-full h-full flex items-center justify-center" style={{display: user.avatar ? 'none' : 'flex'}}>
                                  <i className="fas fa-user text-gray-400 text-xl"></i>
                                </div>
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-semibold text-white">{user.name}</h3>
                                  <span className={`px-2 py-1 text-xs rounded-full ${
                                    user.role === 'admin' ? 'bg-purple-900/30 text-purple-300 border border-purple-600/30' : 'bg-blue-900/30 text-blue-300 border border-blue-600/30'
                                  }`}>
                                    {user.role}
                                  </span>
                                  <span className={`px-2 py-1 text-xs rounded-full ${
                                    user.isVerified ? 'bg-green-900/30 text-green-300 border border-green-600/30' : 'bg-yellow-900/30 text-yellow-300 border border-yellow-600/30'
                                  }`}>
                                    {user.isVerified ? 'Verified' : 'Unverified'}
                                  </span>
                                  <span className={`px-2 py-1 text-xs rounded-full ${
                                    user.subscriptionTier === 'free' ? 'bg-gray-800/50 text-gray-300 border border-gray-600/30' :
                                    user.subscriptionTier === 'basic' ? 'bg-blue-900/30 text-blue-300 border border-blue-600/30' :
                                    user.subscriptionTier === 'standard' ? 'bg-green-900/30 text-green-300 border border-green-600/30' :
                                    user.subscriptionTier === 'premium' ? 'bg-purple-900/30 text-purple-300 border border-purple-600/30' :
                                    user.subscriptionTier === 'ultimate' ? 'bg-orange-900/30 text-orange-300 border border-orange-600/30' :
                                    'bg-gray-800/50 text-gray-300 border border-gray-600/30'
                                  }`}>
                                    {user.subscriptionTier?.charAt(0).toUpperCase() + user.subscriptionTier?.slice(1) || 'Free'}
                                  </span>
                                </div>
                                <p className="text-sm text-white mb-2">{user.email}</p>
                                <p className="text-sm text-white mb-2">
                                  Location: {user.location?.city || 'Unknown'}, {user.location?.country || 'Unknown'}
                                </p>
                                <div className="flex gap-4 text-xs text-gray-300">
                                  <span>Listings: {user.stats?.totalListings || 0}</span>
                                  <span>Active: {user.stats?.activeListings || 0}</span>
                                  <span>Sold: {user.stats?.soldCars || 0}</span>
                                </div>
                                <p className="text-xs text-gray-400 mt-2">
                                  Joined: {new Date(user.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex lg:flex-col gap-3 lg:w-48">
                            <select
                              value={user.subscriptionTier || 'free'}
                              onChange={(e) => handleUpdateUserTier(user._id, e.target.value)}
                              className="px-3 py-2 border border-gray-600 rounded-lg bg-gray-800 text-white text-sm focus:border-[#A8FF5A] focus:ring-1 focus:ring-[#A8FF5A]"
                            >
                              <option value="free">Free</option>
                              <option value="basic">Basic ($4.99)</option>
                              <option value="standard">Standard ($9.99)</option>
                              <option value="premium">Premium ($29.99)</option>
                              <option value="ultimate">Ultimate ($49.99)</option>
                            </select>
                            <button
                              onClick={() => handleToggleVerification(user._id, !user.isVerified)}
                              className={`px-4 py-2 rounded-lg font-medium transition-colors text-sm ${
                                user.isVerified 
                                  ? 'bg-orange-500 hover:bg-orange-600 text-white' 
                                  : 'bg-[#A8FF5A] hover:bg-[#C6FF7F] text-black'
                              }`}
                            >
                              {user.isVerified ? 'Unverify' : 'Verify'}
                            </button>
                            {user.role !== 'admin' && (
                              <button
                                onClick={() => handlePromoteToAdmin(user._id)}
                                className="px-4 py-2 bg-[#A8FF5A] hover:bg-[#C6FF7F] text-black rounded-lg font-medium transition-colors text-sm"
                              >
                                Make Admin
                              </button>
                            )}
                            <button
                              onClick={() => handleSyncUserStats(user._id)}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors text-sm flex items-center gap-2"
                              title="Sync user stats with actual listing data"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                              </svg>
                              Sync Stats
                            </button>
                            <button
                              onClick={() => handleSendMessage(user._id)}
                              className="px-4 py-2 bg-[#A8FF5A] hover:bg-[#C6FF7F] text-black rounded-lg font-medium transition-colors text-sm"
                            >
                              Message
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-users text-gray-400 text-3xl"></i>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-300 mb-2">No Users</h3>
                    <p className="text-gray-400">No users found</p>
                  </div>
                )}
              </div>
            )}

            {/* Listings Tab */}
            {activeTab === 'listings' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">Listing Management</h2>
                  <span className="text-gray-300">{listings.length} listings</span>
                </div>

                {listings.length > 0 ? (
                  <div className="space-y-4">
                    {listings.map((listing) => (
                      <div key={listing._id} className="card-modern p-6 relative">
                        {/* Delete Icon - Top Right */}
                        <button
                          onClick={() => handleDeleteListing(listing._id)}
                          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-red-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Delete listing"
                        >
                          <i className="fas fa-times text-lg"></i>
                        </button>

                        <div className="flex flex-col gap-4">
                          {/* Listing Info */}
                          <div className="flex-1">
                            <div className="flex items-start gap-4">
                              <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                                {listing.images && listing.images.length > 0 ? (
                                  <img 
                                    src={listing.images[0]} 
                                    alt={listing.title}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.style.display = 'none';
                                      e.target.nextSibling.style.display = 'flex';
                                    }}
                                  />
                                ) : null}
                                <div className="w-full h-full flex items-center justify-center" style={{display: listing.images && listing.images.length > 0 ? 'none' : 'flex'}}>
                                  <i className="fas fa-car text-gray-400 text-2xl"></i>
                                </div>
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-semibold text-white">{listing.title}</h3>
                                  <span className={`px-2 py-1 text-xs rounded-full ${
                                    listing.status === 'active' ? 'bg-[#A8FF5A]/20 text-[#A8FF5A] border border-[#A8FF5A]/30' :
                                    listing.status === 'sold' ? 'bg-gray-800/50 text-gray-300 border border-gray-600/30' :
                                    'bg-yellow-900/30 text-yellow-300 border border-yellow-600/30'
                                  }`}>
                                    {listing.status}
                                  </span>
                                </div>
                                <p className="text-sm text-white mb-2">
                                  Seller: {listing.seller?.name || 'Unknown'}
                                </p>
                                <p className="text-sm text-white mb-2">
                                  Price: PKR {listing.price?.toLocaleString()}
                                </p>
                                <p className="text-sm text-white mb-2">
                                  Year: {listing.year} | Mileage: {listing.mileage?.toLocaleString()} km
                                </p>
                                <div className="flex gap-4 text-xs text-gray-300">
                                  <span>Views: {listing.views || 0}</span>
                                  <span>Inquiries: {listing.inquiries || 0}</span>
                                  <span>Rating: {listing.averageRating || 'N/A'}</span>
                                </div>
                                <p className="text-xs text-gray-400 mt-2">
                                  Created: {new Date(listing.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* View Button - Bottom */}
                          <div className="flex justify-end pt-2 border-t border-gray-600">
                            <button
                              onClick={() => window.open(`/listings/${listing._id}`, '_blank')}
                              className="px-6 py-2 bg-[#A8FF5A] hover:bg-[#C6FF7F] text-black rounded-lg font-medium transition-colors text-sm"
                            >
                              <i className="fas fa-eye mr-2"></i>View
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-car text-gray-400 text-3xl"></i>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-300 mb-2">No Listings</h3>
                    <p className="text-gray-400">No listings found</p>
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

export default AdminDashboard;

