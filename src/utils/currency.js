// Utility functions for currency formatting

export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

export const formatPriceCompact = (price) => {
  if (price >= 1000000) {
    return `PKR ${(price / 1000000).toFixed(1)}M`;
  } else if (price >= 1000) {
    return `PKR ${(price / 1000).toFixed(1)}K`;
  }
  return formatPrice(price);
};

export const formatPriceLac = (price) => {
  const lac = price / 100000; // 1 Lac = 100,000
  if (lac >= 1) {
    return `${lac.toFixed(1)} Lac`;
  } else {
    return `${(price / 1000).toFixed(0)}K`;
  }
};