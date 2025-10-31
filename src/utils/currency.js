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
  // Indian/Pakistani number system
  // 1 Lac = 100,000
  // 1 Crore = 100 Lacs = 10,000,000
  // 1 Arab = 100 Crores = 1,000,000,000
  
  if (price >= 10000000000) { // 10 Arab = 1000 Crores
    const arab = price / 1000000000;
    return `${arab.toFixed(1)} Arab`;
  } else if (price >= 1000000000) { // 1 Arab = 100 Crores
    const arab = price / 1000000000;
    return `${arab.toFixed(1)} Arab`;
  } else if (price >= 100000000) { // 10 Crores = 1000 Lacs
    const crore = price / 10000000;
    return `${crore.toFixed(1)} Crore`;
  } else if (price >= 10000000) { // 1 Crore = 100 Lacs
    const crore = price / 10000000;
    return `${crore.toFixed(1)} Crore`;
  } else if (price >= 100000) { // 1 Lac = 100,000
    const lac = price / 100000;
    return `${lac.toFixed(1)} Lac`;
  } else if (price >= 1000) {
    return `${(price / 1000).toFixed(0)}K`;
  } else {
    return `${price.toFixed(0)}`;
  }
};