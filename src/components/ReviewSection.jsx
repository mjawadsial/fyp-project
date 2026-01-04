import React, { useState, useEffect } from 'react';
import StarRating from './StarRating';
import { useAuth } from '../contexts/AuthContext';

const ReviewSection = ({ listingId, listingTitle, onReviewSubmit }) => {
  const { user, isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null);

  useEffect(() => {
    fetchReviews();
  }, [listingId]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/reviews/listing/${listingId}`);
      if (response.ok) {
        const data = await response.json();
        setReviews(data.data.reviews || []);
        setAverageRating(data.data.averageRating || 0);
        setTotalReviews(data.data.totalReviews || 0);
      } else {

        setReviews([]);
        setAverageRating(0);
        setTotalReviews(0);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);

      setReviews([]);
      setAverageRating(0);
      setTotalReviews(0);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please log in to submit a review');
      return;
    }

    if (rating === 0) {
      alert('Please select a rating');
      return;
    }

    if (comment.trim().length < 10) {
      alert('Please write at least 10 characters');
      return;
    }

    setSubmitting(true);
    try {
      const url = editingReview 
        ? `http://localhost:5000/api/reviews/${editingReview._id}`
        : `http://localhost:5000/api/reviews/${listingId}`;
      
      const method = editingReview ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          rating,
          comment: comment.trim()
        })
      });

      if (response.ok) {
        const data = await response.json();
        setRating(0);
        setComment('');
        setShowReviewForm(false);
        setEditingReview(null);
        await fetchReviews(); // Refresh reviews list
        if (onReviewSubmit) onReviewSubmit();
        alert(editingReview 
          ? 'Review Updated! Awaiting Admin Approval!'
          : 'Review Submitted! Awaiting Admin Approval!');
      } else {
        const errorData = await response.json();
        alert(errorData.message || `Failed to ${editingReview ? 'update' : 'submit'} review`);
      }
    } catch (error) {
      console.error(`Error ${editingReview ? 'updating' : 'submitting'} review:`, error);
      alert(`Failed to ${editingReview ? 'update' : 'submit'} review. Please try again.`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async (reviewId, voteType) => {
    if (!isAuthenticated) {
      alert('Please log in to vote on reviews');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/reviews/${reviewId}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ voteType })
      });

      if (response.ok) {
        const data = await response.json();
        setReviews(prev => prev.map(review => 
          review._id === reviewId 
            ? { ...review, upvotes: data.data.upvotes, downvotes: data.data.downvotes, userVote: data.data.userVote }
            : review
        ));
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to vote on review');
      }
    } catch (error) {
      console.error('Error voting on review:', error);
      alert('An error occurred while voting');
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setRating(review.rating);
    setComment(review.comment);
    setShowReviewForm(true);
  };

  const handleDeleteReview = async (reviewId) => {
    if (!confirm('Are you sure you want to delete this review?')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        await fetchReviews();
        alert('Review deleted successfully');
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to delete review');
      }
    } catch (error) {
      console.error('Error deleting review:', error);
      alert('Failed to delete review');
    }
  };

  const handleCancelEdit = () => {
    setEditingReview(null);
    setRating(0);
    setComment('');
    setShowReviewForm(false);
  };

  const getRatingText = (rating) => {
    if (rating >= 4.5) return 'Excellent';
    if (rating >= 3.5) return 'Good';
    if (rating >= 2.5) return 'Average';
    if (rating >= 1.5) return 'Poor';
    return 'Very Poor';
  };

  const getRatingColor = (rating) => {
    if (rating >= 4.5) return 'text-green-500';
    if (rating >= 3.5) return 'text-blue-500';
    if (rating >= 2.5) return 'text-yellow-500';
    if (rating >= 1.5) return 'text-orange-500';
    return 'text-red-500';
  };

  if (loading) {
    return (
      <div className="rounded-xl p-8" style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)'
      }}>
        <div className="animate-pulse">
          <div className="h-8 rounded mb-4" style={{background: 'var(--bg)'}}></div>
          <div className="h-4 rounded mb-8" style={{background: 'var(--bg)'}}></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 rounded" style={{background: 'var(--bg)'}}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-none sm:rounded-xl p-4 sm:p-8" style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)'
    }}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center" style={{
            background: 'var(--accent-glow)'
          }}>
            <i className="fas fa-star text-lg sm:text-xl" style={{color: 'var(--accent)'}}></i>
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold" style={{color: 'var(--text)'}}>Reviews & Ratings</h2>
            <p className="text-xs sm:text-sm" style={{color: 'var(--subtext)'}}>Customer feedback for {listingTitle}</p>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <div className="text-2xl sm:text-3xl font-bold" style={{color: 'var(--accent)'}}>{(averageRating || 0).toFixed(1)}</div>
          <div className="text-xs sm:text-sm" style={{color: 'var(--subtext)'}}>{totalReviews || 0} reviews</div>
        </div>
      </div>


      {/* Write Review Section */}
      <div className="rounded-xl p-4 sm:p-6 mb-6 sm:mb-8" style={{
        background: 'var(--accent-glow)',
        border: '1px solid var(--border)'
      }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
          <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2" style={{color: 'var(--text)'}}>
            <i className="fas fa-star text-sm sm:text-base" style={{color: 'var(--accent)'}}></i>
            Write a Review
          </h3>
          {!showReviewForm && (
            <button
              onClick={() => setShowReviewForm(true)}
              className="theme-button px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-sm sm:text-base font-medium whitespace-nowrap"
            >
              <i className="fas fa-edit mr-2"></i>
              Write Review
            </button>
          )}
        </div>

        {showReviewForm && (
          <form onSubmit={handleSubmitReview} className="space-y-4">
            {editingReview && (
              <div className="p-3 rounded-lg mb-4" style={{
                background: 'var(--accent-glow)',
                border: '1px solid var(--accent)'
              }}>
                <p className="text-sm font-medium" style={{color: 'var(--accent)'}}>
                  <i className="fas fa-edit mr-2"></i>
                  Editing your review
                </p>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: 'var(--text)'}}>
                Your Rating
              </label>
              <StarRating
                rating={rating}
                onRatingChange={setRating}
                interactive={true}
                size="lg"
                showValue={true}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{color: 'var(--text)'}}>
                Your Review
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this car and seller. What did you like? What could be improved?"
                className="w-full px-4 py-3 rounded-lg resize-none input-modern"
                style={{
                  background: 'var(--bg)',
                  color: 'var(--text)',
                  border: '1px solid var(--border)'
                }}
                rows={4}
                maxLength={1000}
              />
              <div className="flex justify-between text-xs mt-1" style={{color: 'var(--subtext)'}}>
                <span>{comment.length}/1000 characters</span>
                <span>Minimum 10 characters</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting || rating === 0 || comment.trim().length < 10}
                className="theme-button flex-1 px-6 py-3 rounded-lg font-medium flex items-center justify-center"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {editingReview ? 'Updating...' : 'Submitting...'}
                  </>
                ) : (
                  <>
                    <i className={`fas ${editingReview ? 'fa-save' : 'fa-paper-plane'} mr-2`}></i>
                    {editingReview ? 'Update Review' : 'Submit Review'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="btn-secondary px-6 py-3 rounded-lg font-medium"
              >
                Cancel
              </button>
            </div>

            <div className="rounded-lg p-4" style={{
              background: 'var(--accent-glow)',
              border: '1px solid var(--accent)'
            }}>
              <div className="flex items-start gap-3">
                <i className="fas fa-lightbulb mt-1" style={{color: 'var(--accent)'}}></i>
                <div>
                  <h4 className="font-medium mb-2" style={{color: 'var(--text)'}}>Review Guidelines</h4>
                  <ul className="text-sm space-y-1" style={{color: 'var(--subtext)'}}>
                    <li>• Be honest and specific about your experience</li>
                    <li>• Focus on the car's condition and seller's service</li>
                    <li>• Avoid personal attacks or inappropriate language</li>
                    <li>• Your review will be visible after admin approval</li>
                  </ul>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Reviews List */}
      {reviews.length > 0 ? (
        <div className="space-y-4 sm:space-y-6">
          <h3 className="text-base sm:text-lg font-semibold" style={{color: 'var(--text)'}}>
            Customer Reviews ({totalReviews})
          </h3>
          {reviews.map((review) => (
            <div key={review._id} className="rounded-lg p-4 sm:p-6" style={{
              background: 'var(--bg)',
              border: '1px solid var(--border)'
            }}>
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="flex-shrink-0">
                  {review.user?.avatar ? (
                    <img
                      src={review.user.avatar}
                      alt={review.user.name}
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center" style={{
                      background: 'var(--surface)'
                    }}>
                      <i className="fas fa-user text-sm sm:text-base" style={{color: 'var(--subtext)'}}></i>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 gap-2">
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm sm:text-base truncate" style={{color: 'var(--text)'}}>
                        {review.user?.name || 'Anonymous'}
                      </h4>
                      <div className="flex items-center gap-2">
                        <StarRating
                          rating={review.rating}
                          interactive={false}
                          size="sm"
                          showValue={false}
                        />
                        <span className="text-xs sm:text-sm" style={{color: 'var(--subtext)'}}>
                          {review.rating}/5
                        </span>
                      </div>
                    </div>
                    <div className="text-xs sm:text-sm" style={{color: 'var(--subtext)'}}>
                      {new Date(review.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  
                  <p className="mb-3 sm:mb-4 leading-relaxed text-sm sm:text-base" style={{color: 'var(--text)'}}>
                    {review.comment}
                  </p>

                  {/* Voting Section */}
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                    <button
                      onClick={() => handleVote(review._id, 'upvote')}
                      className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors hover:opacity-80"
                      style={{
                        background: review.userVote === 'upvote' ? 'var(--accent-glow)' : 'var(--surface)',
                        color: review.userVote === 'upvote' ? 'var(--accent)' : 'var(--text)',
                        border: '1px solid var(--border)'
                      }}
                    >
                      <i className="fas fa-thumbs-up text-xs sm:text-sm"></i>
                      <span>{review.upvotes || 0}</span>
                    </button>
                    <button
                      onClick={() => handleVote(review._id, 'downvote')}
                      className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors hover:opacity-80"
                      style={{
                        background: review.userVote === 'downvote' ? '#fef2f2' : 'var(--surface)',
                        color: review.userVote === 'downvote' ? '#dc2626' : 'var(--text)',
                        border: '1px solid var(--border)'
                      }}
                    >
                      <i className="fas fa-thumbs-down text-xs sm:text-sm"></i>
                      <span>{review.downvotes || 0}</span>
                    </button>
                    
                    {/* Edit/Delete buttons for own reviews */}
                    {user && review.user?._id === user._id && (
                      <>
                        <button
                          onClick={() => handleEditReview(review)}
                          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors hover:opacity-80"
                          style={{
                            background: 'transparent',
                            color: 'var(--accent)',
                            border: '1px solid var(--border)'
                          }}
                        >
                          <i className="fas fa-edit text-xs sm:text-sm"></i>
                          <span className="hidden sm:inline">Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteReview(review._id)}
                          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors hover:opacity-80"
                          style={{
                            background: 'transparent',
                            color: '#dc2626',
                            border: '1px solid var(--border)'
                          }}
                        >
                          <i className="fas fa-trash text-xs sm:text-sm"></i>
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                      </>
                    )}
                    
                    <div className="text-xs sm:text-sm" style={{color: 'var(--subtext)'}}>
                      {review.status === 'pending' && (
                        <span style={{color: '#f59e0b'}}>
                          <i className="fas fa-clock mr-1"></i>
                          Pending approval
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 sm:py-12">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center mx-auto mb-4" style={{
            background: 'var(--bg)',
            border: '1px solid var(--border)'
          }}>
            <i className="fas fa-star text-2xl sm:text-3xl" style={{color: 'var(--subtext)'}}></i>
          </div>
          <h3 className="text-lg sm:text-xl font-semibold mb-2" style={{color: 'var(--text)'}}>No Reviews Yet</h3>
          <p className="text-sm sm:text-base" style={{color: 'var(--subtext)'}}>Be the first to review this listing!</p>
        </div>
      )}
    </div>
  );
};

export default ReviewSection;
