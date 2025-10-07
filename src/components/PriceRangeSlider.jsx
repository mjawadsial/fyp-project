import React, { useState, useEffect, useRef } from 'react';

const PriceRangeSlider = ({ minPrice, maxPrice, onPriceChange, min = 50000, max = 50000000 }) => {
  const [minVal, setMinVal] = useState(minPrice || min);
  const [maxVal, setMaxVal] = useState(maxPrice || max);
  const minValRef = useRef(null);
  const maxValRef = useRef(null);
  const range = useRef(null);

  // Convert to percentage
  const getPercent = (value) => Math.round(((value - min) / (max - min)) * 100);

  // Set width of the range to decrease from the left side
  useEffect(() => {
    if (maxValRef.current) {
      const minPercent = getPercent(minVal);
      const maxPercent = getPercent(maxVal);

      if (range.current) {
        range.current.style.left = `${minPercent}%`;
        range.current.style.width = `${maxPercent - minPercent}%`;
      }
    }
  }, [minVal, maxVal, min, max]);

  // Set width of the range to decrease from the right side
  useEffect(() => {
    if (minValRef.current) {
      const minPercent = getPercent(minVal);
      const maxPercent = getPercent(maxVal);

      if (range.current) {
        range.current.style.width = `${maxPercent - minPercent}%`;
      }
    }
  }, [minVal, maxVal, min, max]);

  // Update parent component when values change
  useEffect(() => {
    onPriceChange(minVal, maxVal);
  }, [minVal, maxVal, onPriceChange]);

  // Format price for display
  const formatPrice = (price) => {
    if (price >= 10000000) {
      return `${(price / 10000000).toFixed(1)}Cr`;
    } else if (price >= 100000) {
      return `${(price / 100000).toFixed(0)}L`;
    } else {
      return `${(price / 1000).toFixed(0)}K`;
    }
  };

  return (
    <div className="w-full">
      <div className="relative mb-8">
        <input
          type="range"
          min={min}
          max={max}
          value={minVal}
          ref={minValRef}
          onChange={(event) => {
            const value = Math.min(Number(event.target.value), maxVal - 1);
            setMinVal(value);
            event.target.value = value.toString();
          }}
          className="thumb thumb--zindex-3"
        />
        <input
          type="range"
          min={min}
          max={max}
          value={maxVal}
          ref={maxValRef}
          onChange={(event) => {
            const value = Math.max(Number(event.target.value), minVal + 1);
            setMaxVal(value);
            event.target.value = value.toString();
          }}
          className="thumb thumb--zindex-4"
        />

        <div className="slider">
          <div className="slider__track"></div>
          <div ref={range} className="slider__range"></div>
        </div>
      </div>

      <div className="flex justify-between text-xs text-gray-400">
        <span>{formatPrice(minVal)}</span>
        <span>{formatPrice(maxVal)}</span>
      </div>
    </div>
  );
};

export default PriceRangeSlider;
