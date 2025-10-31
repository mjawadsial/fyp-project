import React, { useState } from 'react';
import StarRating from './StarRating';

const ReviewForm = ({ 
  onSubmit, 
  onCancel, 
  isSubmitting = false, 
  error = '', 
  success = '',
  initialRating = 5,
  initialComment = ''
}) => {
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit({ rating, comment });
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
        <i className="fas fa-star text-yellow-500 mr-2"></i>
        Write a Review
      </h3>

      {error && (
        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-500 text-red-700 dark:text-red-400 rounded-lg">
          <i className="fas fa-exclamation-circle mr-2"></i>
          {error.includes('lexical declaration') 
            ? 'There was an error submitting your review. Please try again.' 
            : error
          }
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-green-100 dark:bg-green-900/20 border border-green-300 dark:border-green-500 text-green-700 dark:text-green-400 rounded-lg">
          <i className="fas fa-check-circle mr-2"></i>
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Star Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Your Rating
          </label>
          <div className="flex items-center gap-4">
            <StarRating
              rating={rating}
              onRatingChange={setRating}
              interactive={true}
              size="lg"
              showValue={true}
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {rating === 0.5 && 'Poor'}
              {rating === 1 && 'Fair'}
              {rating === 1.5 && 'Fair'}
              {rating === 2 && 'Good'}
              {rating === 2.5 && 'Good'}
              {rating === 3 && 'Good'}
              {rating === 3.5 && 'Very Good'}
              {rating === 4 && 'Very Good'}
              {rating === 4.5 && 'Excellent'}
              {rating === 5 && 'Excellent'}
            </span>
          </div>
        </div>

        {/* Comment */}
        <div>
          <label htmlFor="review-comment" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Your Review
          </label>
          <textarea
            id="review-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows="4"
            placeholder="Share your experience with this car and seller. What did you like? What could be improved?"
            className="input-modern w-full"
            required
            maxLength={1000}
          />
          <div className="flex justify-between items-center mt-1">
            <p className="text-xs text-gray-500 dark:text-gray-500">
              {comment.length}/1000 characters
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              Minimum 10 characters
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={isSubmitting || comment.length < 10 || rating === 0}
            className="btn-primary flex-1"
          >
            {isSubmitting ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Submitting Review...
              </>
            ) : (
              <>
                <i className="fas fa-paper-plane mr-2"></i>
                Submit Review
              </>
            )}
          </button>
          
          {onCancel && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="btn-secondary"
            >
              Cancel
            </button>
          )}
        </div>

        {/* Review Guidelines */}
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <h4 className="text-sm font-medium text-blue-900 dark:text-blue-200 mb-2">
            <i className="fas fa-lightbulb mr-1"></i>
            Review Guidelines
          </h4>
          <ul className="text-xs text-blue-800 dark:text-blue-300 space-y-1">
            <li>• Be honest and specific about your experience</li>
            <li>• Focus on the car's condition and seller's service</li>
            <li>• Avoid personal attacks or inappropriate language</li>
            <li>• Your review will be visible after admin approval</li>
          </ul>
        </div>
      </form>
    </div>
  );
};

export default ReviewForm;
