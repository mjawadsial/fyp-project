import React, { useState } from 'react';
import StarRating from './StarRating';
import { useAuth } from '../contexts/AuthContext';

const ReviewsList = ({ 
  reviews = [], 
  averageRating = 0, 
  totalReviews = 0,
  showHeader = true,
  maxHeight = null,
  listingSellerId = null,
  onReportReview = null
}) => {
  const { user, isAuthenticated } = useAuth();
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [reportReason, setReportReason] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getRatingText = (rating) => {
    if (rating >= 4.5) return 'Excellent';
    if (rating >= 4) return 'Very Good';
    if (rating >= 3.5) return 'Good';
    if (rating >= 3) return 'Fair';
    if (rating >= 2.5) return 'Poor';
    return 'Very Poor';
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return 'text-green-600 dark:text-green-400';
    if (rating >= 3) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const handleReportReview = (review) => {
    setSelectedReview(review);
    setShowReportModal(true);
  };

  const handleSubmitReport = async () => {
    if (!reportReason || !reportDescription.trim()) {
      alert('Please provide both reason and description for the report.');
      return;
    }

    setSubmittingReport(true);
    try {
      if (onReportReview) {
        await onReportReview(selectedReview._id, reportReason, reportDescription);
      }
      setShowReportModal(false);
      setReportReason('');
      setReportDescription('');
      setSelectedReview(null);
    } catch (error) {
      console.error('Error reporting review:', error);
      alert('Failed to submit report. Please try again.');
    } finally {
      setSubmittingReport(false);
    }
  };

  const canReportReview = (review) => {
    return isAuthenticated && 
           user && 
           listingSellerId && 
           user._id === listingSellerId && 
           review.user._id !== user._id;
  };

  return (
    <div className="space-y-6">
      {showHeader && (
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
            <i className="fas fa-star text-yellow-500 mr-2"></i>
            Reviews & Ratings
          </h3>
          {totalReviews > 0 && (
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
            </span>
          )}
        </div>
      )}

      {/* Average Rating Display */}
      {averageRating > 0 && (
        <div className="rounded-lg p-6" style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)'
        }}>
          <div className="flex items-center gap-6">
            <div className="text-5xl font-bold" style={{ color: 'var(--text)' }}>
              {averageRating.toFixed(1)}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <StarRating
                  rating={averageRating}
                  interactive={false}
                  size="lg"
                  showValue={false}
                />
                <span className={`text-sm font-medium ${getRatingColor(averageRating)}`}>
                  {getRatingText(averageRating)}
                </span>
              </div>
              <p className="text-sm" style={{ color: 'var(--subtext)' }}>
                Based on {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div 
        className={`space-y-4 ${maxHeight ? `max-h-${maxHeight} overflow-y-auto` : ''}`}
      >
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div 
              key={review._id} 
              className="rounded-lg p-6"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)'
              }}
            >
              <div className="flex items-start gap-4">
                {/* User Avatar */}
                <div className="flex-shrink-0">
                  {review.user?.avatar ? (
                    <img 
                      src={review.user.avatar} 
                      alt={review.user.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{
                      background: 'var(--accent-glow)'
                    }}>
                      <i className="fas fa-user text-lg" style={{ color: 'var(--accent)' }}></i>
                    </div>
                  )}
                </div>

                {/* Review Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-semibold" style={{ color: 'var(--text)' }}>
                      {review.user?.name || 'Anonymous'}
                    </h4>
                    <div className="flex items-center gap-2">
                      <StarRating
                        rating={review.rating}
                        interactive={false}
                        size="sm"
                        showValue={false}
                      />
                      <span className={`text-sm font-medium ${getRatingColor(review.rating)}`}>
                        {review.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--text)' }}>
                    {review.comment}
                  </p>

                  <div className="flex items-center justify-between text-xs" style={{ color: 'var(--subtext)' }}>
                    <div className="flex items-center gap-4">
                      <span>
                        {formatDate(review.createdAt)}
                      </span>
                      {review.user?.location && (
                        <span className="flex items-center gap-1">
                          <i className="fas fa-map-marker-alt"></i>
                          {typeof review.user.location === 'string' 
                            ? review.user.location 
                            : `${review.user.location?.city || ''}, ${review.user.location?.country || ''}`
                          }
                        </span>
                      )}
                    </div>
                    
                    {/* Report Button for Seller */}
                    {canReportReview(review) && (
                      <button
                        onClick={() => handleReportReview(review)}
                        className="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                        title="Report this review if you believe it's unfair or inappropriate"
                      >
                        <i className="fas fa-flag mr-1"></i>
                        Report
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{
              background: 'var(--bg)',
              border: '1px solid var(--border)'
            }}>
              <i className="fas fa-comment-slash text-2xl" style={{ color: 'var(--subtext)' }}></i>
            </div>
            <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text)' }}>
              No Reviews Yet
            </h3>
            <p style={{ color: 'var(--subtext)' }}>
              Be the first to share your experience with this seller!
            </p>
          </div>
        )}
      </div>

      {/* Load More Button (if needed) */}
      {reviews.length > 0 && reviews.length >= 10 && (
        <div className="text-center pt-4">
          <button className="btn-secondary">
            <i className="fas fa-chevron-down mr-2"></i>
            Load More Reviews
          </button>
        </div>
      )}

      {/* Report Review Modal */}
      {showReportModal && selectedReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Report Review
              </h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                <strong>Review by:</strong> {selectedReview.user?.name || 'Anonymous'}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                <strong>Rating:</strong> {selectedReview.rating}/5
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <strong>Comment:</strong> {selectedReview.comment}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Reason for Report *
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Select a reason</option>
                  <option value="fake-review">Fake or fraudulent review</option>
                  <option value="inappropriate-content">Inappropriate content</option>
                  <option value="spam">Spam or irrelevant content</option>
                  <option value="harassment">Harassment or abuse</option>
                  <option value="false-information">False or misleading information</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Additional Details *
                </label>
                <textarea
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder="Please provide specific details about why you're reporting this review..."
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowReportModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReport}
                disabled={submittingReport || !reportReason || !reportDescription.trim()}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white rounded-lg transition-colors"
              >
                {submittingReport ? (
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                ) : (
                  <i className="fas fa-flag mr-2"></i>
                )}
                {submittingReport ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewsList;
