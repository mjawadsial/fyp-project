import React, { useState, useEffect } from 'react';

const StarRating = ({ 
  rating = 0, 
  onRatingChange, 
  interactive = true, 
  size = 'md',
  showValue = false,
  className = ''
}) => {
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl',
    xl: 'text-3xl'
  };

  const handleStarClick = (starValue) => {
    if (interactive && onRatingChange) {
      onRatingChange(starValue);
    }
  };

  const handleStarHover = (starValue) => {
    if (interactive) {
      setHoveredRating(starValue);
      setIsHovering(true);
    }
  };

  const handleMouseLeave = () => {
    if (interactive) {
      setHoveredRating(0);
      setIsHovering(false);
    }
  };

  const getStarIcon = (starIndex) => {
    const currentRating = isHovering ? hoveredRating : rating;
    const fullStarValue = starIndex + 1;
    const halfStarValue = starIndex + 0.5;
    
    if (currentRating >= fullStarValue) {
      return 'fas fa-star'; // Full star
    } else if (currentRating >= halfStarValue) {
      return 'fas fa-star-half-alt'; // Half star
    } else {
      return 'far fa-star'; // Empty star
    }
  };

  const getStarColor = (starIndex) => {
    const currentRating = isHovering ? hoveredRating : rating;
    const fullStarValue = starIndex + 1;
    const halfStarValue = starIndex + 0.5;
    
    if (currentRating >= fullStarValue || currentRating >= halfStarValue) {
      return 'text-primary-500'; // Use site's primary color
    } else {
      return 'text-gray-200 dark:text-gray-700'; // Subtle empty star color
    }
  };

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <div 
        className={`flex ${interactive ? 'cursor-pointer' : ''}`}
        onMouseLeave={handleMouseLeave}
      >
        {[0, 1, 2, 3, 4].map((starIndex) => (
          <div
            key={starIndex}
            className="relative"
            onClick={() => handleStarClick(starIndex + 1)}
            onMouseEnter={() => handleStarHover(starIndex + 1)}
          >
            {/* Half star (left half) */}
            <div
              className={`absolute left-0 top-0 overflow-hidden ${sizeClasses[size]} ${getStarColor(starIndex)}`}
              style={{ width: '50%' }}
              onClick={(e) => {
                e.stopPropagation();
                handleStarClick(starIndex + 0.5);
              }}
              onMouseEnter={(e) => {
                e.stopPropagation();
                handleStarHover(starIndex + 0.5);
              }}
            >
              <i className="fas fa-star"></i>
            </div>
            
            {/* Full star */}
            <i 
              className={`${getStarIcon(starIndex)} ${sizeClasses[size]} ${getStarColor(starIndex)} transition-all duration-200 hover:scale-110 ${interactive ? 'hover:drop-shadow-lg' : ''}`}
              style={{
                filter: isHovering && interactive ? 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.4))' : 'none'
              }}
            ></i>
          </div>
        ))}
      </div>
      
      {showValue && (
        <span className="ml-2 text-sm text-gray-600 dark:text-gray-400 font-medium">
          {rating > 0 ? rating.toFixed(1) : '0.0'}
        </span>
      )}
    </div>
  );
};

export default StarRating;
