import React, { useState } from 'react';
import StarRating from './StarRating';
import ReviewForm from './ReviewForm';
import ReviewsList from './ReviewsList';

const ReviewDemo = () => {
  const [rating, setRating] = useState(0);
  const [reviews, setReviews] = useState([
    {
      _id: '1',
      rating: 4.5,
      comment: 'Great car! The seller was very honest about the condition and the price was fair.',
      user: {
        name: 'Ahmed Khan',
        avatar: null,
        location: 'Karachi, Pakistan'
      },
      createdAt: '2024-01-15T10:30:00Z'
    },
    {
      _id: '2',
      rating: 3.5,
      comment: 'Good car overall, but had some minor issues that weren\'t mentioned. Still worth the price.',
      user: {
        name: 'Sara Ali',
        avatar: null,
        location: 'Lahore, Pakistan'
      },
      createdAt: '2024-01-10T14:20:00Z'
    },
    {
      _id: '3',
      rating: 5.0,
      comment: 'Excellent experience! The car was exactly as described and the seller was very professional.',
      user: {
        name: 'Muhammad Hassan',
        avatar: null,
        location: 'Islamabad, Pakistan'
      },
      createdAt: '2024-01-05T09:15:00Z'
    }
  ]);

  const handleSubmitReview = (reviewData) => {
    const newReview = {
      _id: Date.now().toString(),
      rating: reviewData.rating,
      comment: reviewData.comment,
      user: {
        name: 'Demo User',
        avatar: null,
        location: 'Demo City, Pakistan'
      },
      createdAt: new Date().toISOString()
    };
    
    setReviews(prev => [newReview, ...prev]);
    alert('Review submitted successfully! (This is a demo)');
  };

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Review System Demo
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          This demonstrates the half-star rating system and review components
        </p>
      </div>

      {/* Star Rating Demo */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Interactive Star Rating
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select a rating (supports half-stars):
            </label>
            <StarRating
              rating={rating}
              onRatingChange={setRating}
              interactive={true}
              size="lg"
              showValue={true}
            />
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Current rating: {rating > 0 ? rating.toFixed(1) : 'None selected'}
          </div>
        </div>
      </div>

      {/* Review Form Demo */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Review Form
        </h2>
        <ReviewForm
          onSubmit={handleSubmitReview}
          isSubmitting={false}
          error=""
          success=""
        />
      </div>

      {/* Reviews List Demo */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <ReviewsList
          reviews={reviews}
          averageRating={averageRating}
          totalReviews={reviews.length}
          showHeader={true}
        />
      </div>

      {/* Different Star Rating Sizes Demo */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Different Star Rating Sizes
        </h2>
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <span className="w-20 text-sm text-gray-600 dark:text-gray-400">Small:</span>
            <StarRating rating={4.5} interactive={false} size="sm" showValue={true} />
          </div>
          <div className="flex items-center gap-4">
            <span className="w-20 text-sm text-gray-600 dark:text-gray-400">Medium:</span>
            <StarRating rating={4.5} interactive={false} size="md" showValue={true} />
          </div>
          <div className="flex items-center gap-4">
            <span className="w-20 text-sm text-gray-600 dark:text-gray-400">Large:</span>
            <StarRating rating={4.5} interactive={false} size="lg" showValue={true} />
          </div>
          <div className="flex items-center gap-4">
            <span className="w-20 text-sm text-gray-600 dark:text-gray-400">Extra Large:</span>
            <StarRating rating={4.5} interactive={false} size="xl" showValue={true} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewDemo;
