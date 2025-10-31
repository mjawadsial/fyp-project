import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { formatPrice } from '../utils/currency';
import { getPriceLabel, getConfidenceLabel, getPriceDifferenceText } from '../utils/priceAnalysis';

// Car Card Component - Horizontal Layout
const CarCard = ({ listing }) => {
  const priceLabel = getPriceLabel(listing.askingPrice, listing.aiPriceRange);
  const confidenceLabel = getConfidenceLabel(listing.aiPriceRange?.confidence, listing.aiPriceRange);
  const priceDifferenceText = getPriceDifferenceText(listing.askingPrice, listing.aiPriceRange);
  
  return (
        <div className="card-modern-hover overflow-hidden mb-6">
      <div className="flex flex-col lg:flex-row lg:min-h-[300px]">
        {/* Car Image - Left Side */}
        <div className="lg:w-80 flex-shrink-0">
      {(() => {
        // Get first available image from the database structure
        const getFirstImage = () => {
          if (listing.images?.exterior) {
            const exteriorImages = Object.values(listing.images.exterior).filter(img => img);
            if (exteriorImages.length > 0) return exteriorImages[0];
          }
          if (listing.images?.interior) {
            const interiorImages = Object.values(listing.images.interior).filter(img => img);
            if (interiorImages.length > 0) return interiorImages[0];
          }
          return null;
        };
        
        const firstImage = getFirstImage();
        
        return firstImage ? (
          <Link to={`/listings/${listing.id}`} className="block h-full">
            <div className="relative h-64 lg:h-full bg-gray-700 cursor-pointer">
              <img
                src={firstImage}
                alt={`${listing.brand} ${listing.model}`}
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                style={{
                  imageRendering: 'crisp-edges',
                  WebkitImageRendering: 'optimize-contrast'
                }}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/400x300/374151/9ca3af?text=Car+Image';
                }}
              />
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  {/* AI Verified Badge - only show when AI report exists */}
                  {listing.hasAIReport && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{
                      background: 'var(--accent)',
                      color: '#111',
                      boxShadow: '0 4px 12px var(--accent-glow)'
                    }}>
                      <i className="fas fa-check mr-1"></i>AI Verified
                    </span>
                  )}
                  
                  {/* Price and Confidence Labels - only show when AI report exists */}
                  {listing.hasAIReport && priceLabel && (
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      priceLabel.color === 'green' ? 'bg-green-300 text-gray-900' :
                      priceLabel.color === 'yellow' ? 'bg-yellow-400 text-gray-900' : 
                      priceLabel.color === 'gray' ? 'bg-gray-400 text-gray-900' : 'bg-red-400 text-gray-900'
                    }`}>
                      {priceLabel.label}
                    </span>
                  )}
                  {listing.hasAIReport && confidenceLabel && (
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      confidenceLabel.color === 'green' ? 'bg-green-900 text-gray-100' :
                      confidenceLabel.color === 'yellow' ? 'bg-yellow-400 text-gray-900' : 
                      confidenceLabel.color === 'gray' ? 'bg-gray-400 text-gray-900' : 'bg-red-400 text-gray-900'
                    }`}>
                      {confidenceLabel.label}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ) : (
            <div className="relative h-64 lg:h-full bg-gray-700 flex items-center justify-center">
              <div className="text-center text-gray-400">
                <i className="fas fa-car text-4xl mb-2"></i>
                <p>No Image</p>
              </div>
            </div>
          );
        })()}
        </div>

        {/* Car Details - Right Side */}
        <div className="flex-1 p-6 flex flex-col">
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="mb-4">
              <Link to={`/listings/${listing.id}`} className="block">
                <h3 className="text-2xl font-bold mb-2 transition-colors cursor-pointer" style={{color: 'var(--text)'}}>
                  {listing.title || `${listing.brand} ${listing.model} ${listing.year}`}
        </h3>
              </Link>
        <p className="text-sm mb-3" style={{color: 'var(--subtext)'}}>
                {listing.description ? listing.description.substring(0, 120) + '...' : 'Well-maintained vehicle in good condition.'}
              </p>
            </div>

            {/* Specifications Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm mb-6">
              <div>
                <span className="font-semibold" style={{color: 'var(--subtext)'}}>Mileage:</span>
                <div style={{color: 'var(--text)'}}>{listing.mileage.toLocaleString()} km</div>
              </div>
              <div>
                <span className="font-semibold" style={{color: 'var(--subtext)'}}>Fuel:</span>
                <div style={{color: 'var(--text)'}}>{listing.fuelType}</div>
              </div>
              <div>
                <span className="font-semibold" style={{color: 'var(--subtext)'}}>Transmission:</span>
                <div style={{color: 'var(--text)'}}>{listing.transmission}</div>
              </div>
              <div>
                <span className="font-semibold" style={{color: 'var(--subtext)'}}>Year:</span>
                <div style={{color: 'var(--text)'}}>{listing.year}</div>
              </div>
            </div>

            {/* Price and Actions */}
            <div className="mt-auto">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                <div className="flex-1">
                  <div className="text-3xl font-bold mb-1" style={{color: 'var(--text)'}}>{formatPrice(listing.askingPrice)}</div>
                  {/* AI Range - only show when AI report exists */}
                  {listing.hasAIReport && listing.aiPriceRange && listing.aiPriceRange.lowerBound > 0 && listing.aiPriceRange.upperBound > 0 && (
                    <div className="text-sm mb-2" style={{color: 'var(--subtext)'}}>
                      AI Range: {formatPrice(listing.aiPriceRange.lowerBound)} - {formatPrice(listing.aiPriceRange.upperBound)}
                    </div>
                  )}
                  {/* Price difference text - only show when AI report exists */}
                  {listing.hasAIReport && priceDifferenceText && (
                    <div className="text-sm mb-2" style={{color: 'var(--subtext)'}}>
                      {priceDifferenceText}
                    </div>
                  )}
                  {listing.priceReason && (
                    <div className="px-3 py-2 rounded-lg mb-2 flex items-start" style={{
                      color: 'var(--text)',
                      background: 'var(--surface)',
                      border: '1px solid var(--border)'
                    }}>
                      <i className="fas fa-lightbulb mr-2 mt-0.5 text-xs" style={{color: 'var(--accent)'}}></i>
                      <span className="text-xs leading-relaxed">{listing.priceReason}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-3 mt-2">
                  <Link 
                    to={`/listings/${listing.id}`}
                    className="theme-button text-center w-full"
                    style={{
                      padding: '12px 20px',
                      borderRadius: '12px',
                      fontSize: '14px',
                      height: '44px',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <i className="fas fa-eye mr-2"></i>View Details
                  </Link>
                  <button 
                    className="btn-secondary w-full text-center"
                    style={{
                      padding: '12px 20px',
                      borderRadius: '12px',
                      fontSize: '14px',
                      height: '44px'
                    }}
                  >
                    <i className="fas fa-phone mr-2"></i>Contact Seller
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Marketplace = () => {
  const [listings, setListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    brand: '',
    year: '',
    minPrice: 50000,
    maxPrice: 50000000
  });

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6); // Show 6 listings per page

  // Load listings on component mount
  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/listings');
        if (response.data.success) {
          const listings = response.data.data.listings;
          setListings(listings);
          setFilteredListings(listings);
        } else {
          setListings([]);
          setFilteredListings([]);
        }
      } catch (error) {
        console.error('Failed to load listings:', error);
        setListings([]);
        setFilteredListings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  // Filter listings based on search and filters
  useEffect(() => {
    let filtered = listings;

    // Filter out unlisted and sold listings - only show active listings
    filtered = filtered.filter(listing => listing.status === 'active');

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(listing => 
        listing.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        listing.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        listing.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        listing.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Brand filter
    if (filters.brand) {
      filtered = filtered.filter(listing => listing.brand === filters.brand);
    }

    // Year filter
    if (filters.year) {
      filtered = filtered.filter(listing => listing.year.toString() === filters.year);
    }


    // Price filters
    if (filters.minPrice && filters.minPrice > 50000) {
      filtered = filtered.filter(listing => listing.askingPrice >= filters.minPrice);
    }
    if (filters.maxPrice && filters.maxPrice < 50000000) {
      filtered = filtered.filter(listing => listing.askingPrice <= filters.maxPrice);
    }

    setFilteredListings(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [listings, searchTerm, filters]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredListings.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentListings = filteredListings.slice(startIndex, endIndex);

  // Get unique values for filter options
  const brands = [...new Set(listings.map(listing => listing.brand))].sort();
  
  // Generate year range dynamically from 1980 to current year + 1 (for upcoming year)
  const currentYear = new Date().getFullYear();
  const startYear = 1980;
  const years = Array.from({ length: currentYear - startYear + 2 }, (_, i) => startYear + i).reverse();

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilters({
      brand: '',
      year: '',
      minPrice: 50000,
      maxPrice: 50000000
    });
    setCurrentPage(1);
  };

  // Pagination functions
  const goToPage = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
        color: 'var(--text)'
      }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{borderColor: 'var(--accent)'}}></div>
          <p style={{color: 'var(--subtext)'}}>Loading car listings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8" style={{
      background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
      color: 'var(--text)'
    }}>
      <div className="max-w-6xl mx-auto">
        {/* Search and Filters */}
        <div className="card-modern p-4 mb-4" style={{
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '12px'
        }}>
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            {/* Search Bar */}
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search cars..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-modern w-full pr-10"
                />
                <i className="fas fa-search absolute right-3 top-1/2 transform -translate-y-1/2" style={{color: 'var(--subtext)'}}></i>
              </div>
            </div>

            {/* Brand Filter */}
            <div className="w-full lg:w-32">
              <select
                value={filters.brand}
                onChange={(e) => handleFilterChange('brand', e.target.value)}
                className="input-modern w-full text-sm"
              >
                <option value="">All Brands</option>
                {brands.map(brand => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>
            </div>

            {/* Year Filter */}
            <div className="w-full lg:w-24">
              <select
                value={filters.year}
                onChange={(e) => handleFilterChange('year', e.target.value)}
                className="input-modern w-full text-sm"
              >
                <option value="">All Years</option>
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            {/* Price Range Inputs */}
            <div className="w-full lg:w-48">
              <div className="flex gap-2">
                <div className="flex-1">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minPrice === 50000 ? '' : filters.minPrice}
                    onChange={(e) => handleFilterChange('minPrice', e.target.value ? parseInt(e.target.value) : 50000)}
                    className="input-modern w-full text-sm"
                  />
                </div>
                <div className="flex-1">
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPrice === 50000000 ? '' : filters.maxPrice}
                    onChange={(e) => handleFilterChange('maxPrice', e.target.value ? parseInt(e.target.value) : 50000000)}
                    className="input-modern w-full text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Clear Filters Button */}
            <button
              onClick={clearFilters}
              className="w-10 h-10 flex items-center justify-center rounded-lg transition-all duration-200 hover:scale-105"
              style={{
                background: 'var(--surface)',
                color: 'var(--text)',
                border: '1px solid var(--border)'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'var(--accent)';
                e.target.style.color = '#111';
                e.target.style.borderColor = 'var(--accent)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'var(--surface)';
                e.target.style.color = 'var(--text)';
                e.target.style.borderColor = 'var(--border)';
              }}
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-sm" style={{color: 'var(--subtext)'}}>
            Showing {startIndex + 1}-{Math.min(endIndex, filteredListings.length)} of {filteredListings.length} cars
            {filteredListings.length !== listings.length && ` (${listings.length} total)`}
          </p>
        </div>

        {/* Car Listings - Horizontal Cards */}
        {currentListings.length > 0 ? (
          <div className="space-y-6">
            {currentListings.map((listing) => (
              <CarCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <svg className="w-24 h-24 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{color: 'var(--subtext)'}}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.009-5.824-2.709M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <h3 className="text-xl font-semibold mb-2" style={{color: 'var(--subtext)'}}>No cars found</h3>
            <p className="mb-4" style={{color: 'var(--subtext)'}}>Try adjusting your search criteria or filters</p>
            <button
              onClick={clearFilters}
              className="theme-button px-6 py-2"
            >
              <i className="fas fa-times mr-2"></i>Clear Filters
            </button>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex justify-center">
            <div className="flex items-center space-x-2">
              {/* Previous Button */}
              <button
                onClick={goToPreviousPage}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-lg font-medium transition-all duration-200"
                style={currentPage === 1 ? {
                  background: 'var(--surface)',
                  color: '#111',
                  border: '1px solid var(--border)',
                  cursor: 'not-allowed',
                  opacity: 0.4
                } : {
                  background: 'linear-gradient(90deg, color-mix(in srgb, var(--accent), black 6%), color-mix(in srgb, var(--accent-600), black 6%))',
                  color: '#111',
                  border: '1px solid var(--accent)',
                  boxShadow: '0 4px 12px var(--accent-glow)'
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== 1) {
                    e.target.style.filter = 'brightness(1.05)';
                    e.target.style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== 1) {
                    e.target.style.filter = 'none';
                    e.target.style.transform = 'translateY(0)';
                  }
                }}
              >
                Previous
              </button>

              {/* Page Numbers */}
              <div className="flex space-x-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                  // Show first page, last page, current page, and pages around current page
                  const shouldShow = 
                    page === 1 || 
                    page === totalPages || 
                    (page >= currentPage - 1 && page <= currentPage + 1);
                  
                  if (!shouldShow) {
                    // Show ellipsis for gaps
                    if (page === currentPage - 2 || page === currentPage + 2) {
                      return (
                        <span key={page} className="px-3 py-2 text-gray-400">
                          ...
                        </span>
                      );
                    }
                    return null;
                  }

                  return (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      className="px-4 py-2 rounded-xl font-medium transition-all duration-300"
                      style={currentPage === page ? {
                        background: 'linear-gradient(90deg, color-mix(in srgb, var(--accent), black 6%), color-mix(in srgb, var(--accent-600), black 6%))',
                        color: '#111',
                        boxShadow: '0 4px 12px var(--accent-glow)'
                      } : {
                        background: 'var(--surface)',
                        color: 'var(--text)',
                        border: '1px solid var(--border)'
                      }}
                      onMouseEnter={(e) => {
                        if (currentPage !== page) {
                          e.target.style.background = 'var(--accent)';
                          e.target.style.color = '#111';
                          e.target.style.borderColor = 'var(--accent)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (currentPage !== page) {
                          e.target.style.background = 'var(--surface)';
                          e.target.style.color = 'var(--text)';
                          e.target.style.borderColor = 'var(--border)';
                        }
                      }}
                    >
                      {page}
                    </button>
                  );
                })}
        </div>

              {/* Next Button */}
              <button
                onClick={goToNextPage}
                disabled={currentPage === totalPages}
                className="px-4 py-2 rounded-lg font-medium transition-all duration-200"
                style={currentPage === totalPages ? {
                  background: 'var(--surface)',
                  color: '#111',
                  border: '1px solid var(--border)',
                  cursor: 'not-allowed',
                  opacity: 0.4
                } : {
                  background: 'linear-gradient(90deg, color-mix(in srgb, var(--accent), black 6%), color-mix(in srgb, var(--accent-600), black 6%))',
                  color: '#111',
                  border: '1px solid var(--accent)',
                  boxShadow: '0 4px 12px var(--accent-glow)'
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== totalPages) {
                    e.target.style.filter = 'brightness(1.05)';
                    e.target.style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== totalPages) {
                    e.target.style.filter = 'none';
                    e.target.style.transform = 'translateY(0)';
                  }
                }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;