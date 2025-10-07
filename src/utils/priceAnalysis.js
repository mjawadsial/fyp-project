// Utility functions for AI price analysis and labeling

export const getPriceLabel = (askingPrice, aiPriceRange) => {
  const { lowerBound, upperBound } = aiPriceRange;
  const midPoint = (lowerBound + upperBound) / 2;
  const range = upperBound - lowerBound;
  
  // Calculate percentage difference from AI range
  if (askingPrice < lowerBound) {
    const diffPercent = ((lowerBound - askingPrice) / lowerBound) * 100;
    if (diffPercent > 10) {
      return { label: "Great Deal", badge: "good-deal", color: "green" };
    } else {
      return { label: "Good Deal", badge: "good-deal", color: "green" };
    }
  } else if (askingPrice <= upperBound) {
    const diffFromLower = ((askingPrice - lowerBound) / range) * 100;
    if (diffFromLower < 33) {
      return { label: "Fair Deal", badge: "fair-deal", color: "green" };
    } else if (diffFromLower < 66) {
      return { label: "Market Price", badge: "market-price", color: "green" };
    } else {
      return { label: "Fair Deal", badge: "fair-deal", color: "green" };
    }
  } else {
    const diffPercent = ((askingPrice - upperBound) / upperBound) * 100;
    if (diffPercent > 20) {
      return { label: "Above Market", badge: "above-market", color: "red" };
    } else if (diffPercent > 10) {
      return { label: "Premium Listing", badge: "premium", color: "yellow" };
    } else {
      return { label: "Above Market", badge: "above-market", color: "orange" };
    }
  }
};

export const getConfidenceLabel = (confidence) => {
  if (confidence >= 0.9) return { label: "High Confidence", color: "green" };
  if (confidence >= 0.8) return { label: "Good Confidence", color: "green" };
  if (confidence >= 0.7) return { label: "Moderate Confidence", color: "yellow" };
  return { label: "Low Confidence", color: "red" };
};

export const getPriceDifferenceText = (askingPrice, aiPriceRange) => {
  const { lowerBound, upperBound } = aiPriceRange;
  const midPoint = (lowerBound + upperBound) / 2;
  
  if (askingPrice < lowerBound) {
    const diff = lowerBound - askingPrice;
    const percent = ((diff / lowerBound) * 100).toFixed(1);
    return `Listed ${percent}% below AI estimate`;
  } else if (askingPrice <= upperBound) {
    return "Within AI estimated range";
  } else {
    const diff = askingPrice - upperBound;
    const percent = ((diff / upperBound) * 100).toFixed(1);
    return `Listed ${percent}% above AI estimate`;
  }
};
