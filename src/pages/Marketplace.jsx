import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { mockAPI } from '../data/mockData';
import { formatPrice } from '../utils/currency';
import { getPriceLabel, getConfidenceLabel, getPriceDifferenceText } from '../utils/priceAnalysis';

// Car Card Component - Horizontal Layout
const CarCard = ({ listing }) => {
  const priceLabel = getPriceLabel(listing.askingPrice, listing.aiPriceRange);
  const confidenceLabel = getConfidenceLabel(listing.aiPriceRange.confidence);
  const priceDifferenceText = getPriceDifferenceText(listing.askingPrice, listing.aiPriceRange);
  
  return (
        <div className="card-modern-hover overflow-hidden mb-6">
      <div className="flex flex-col lg:flex-row lg:min-h-[300px]">
        {/* Car Image - Left Side */}
        <div className="lg:w-80 flex-shrink-0">
      {listing.images && listing.images.length > 0 && (
            <Link to={`/listings/${listing.id}`} className="block h-full">
              <div className="relative h-64 lg:h-full bg-gray-700 cursor-pointer">
          <img
            src={listing.images[0]}
            alt={`${listing.brand} ${listing.model}`}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/400x300/374151/9ca3af?text=Car+Image';
            }}
          />
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    priceLabel.color === 'green' ? 'bg-green-300 text-gray-900' :
                    priceLabel.color === 'yellow' ? 'bg-yellow-400 text-gray-900' : 'bg-red-400 text-gray-900'
                  }`}>
                    {priceLabel.label}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    confidenceLabel.color === 'green' ? 'bg-green-900 text-gray-100' :
                    confidenceLabel.color === 'yellow' ? 'bg-yellow-400 text-gray-900' : 'bg-red-400 text-gray-900'
                  }`}>
                    {Math.round(listing.aiPriceRange.confidence * 100)}% AI
                  </span>
                </div>
              </div>
            </Link>
          )}
        </div>

        {/* Car Details - Right Side */}
        <div className="flex-1 p-6 flex flex-col">
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="mb-4">
              <Link to={`/listings/${listing.id}`} className="block">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 hover:text-green-600 dark:hover:text-green-500 transition-colors cursor-pointer">
                  {listing.title || `${listing.brand} ${listing.model} ${listing.year}`}
        </h3>
              </Link>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                {listing.description ? listing.description.substring(0, 120) + '...' : 'Well-maintained vehicle in good condition.'}
              </p>
            </div>

            {/* Specifications Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-700 dark:text-gray-300 mb-6">
              <div>
                <span className="font-semibold text-gray-600 dark:text-gray-400">Mileage:</span>
                <div className="text-gray-900 dark:text-white">{listing.mileage.toLocaleString()} km</div>
              </div>
              <div>
                <span className="font-semibold text-gray-600 dark:text-gray-400">Fuel:</span>
                <div className="text-gray-900 dark:text-white">{listing.fuelType}</div>
              </div>
              <div>
                <span className="font-semibold text-gray-600 dark:text-gray-400">Transmission:</span>
                <div className="text-gray-900 dark:text-white">{listing.transmission}</div>
              </div>
              <div>
                <span className="font-semibold text-gray-600 dark:text-gray-400">Year:</span>
                <div className="text-gray-900 dark:text-white">{listing.year}</div>
              </div>
            </div>

            {/* Price and Actions */}
            <div className="mt-auto">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                <div className="flex-1">
                  <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{formatPrice(listing.askingPrice)}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    AI Range: {formatPrice(listing.aiPriceRange.lowerBound)} - {formatPrice(listing.aiPriceRange.upperBound)}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-500 mb-2">
                    {priceDifferenceText}
                  </div>
                  {listing.priceReason && (
                    <div className="text-sm text-gray-700 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded-lg mb-2">
                      💡 {listing.priceReason}
                    </div>
                  )}
                </div>
                <div className="flex gap-3 mt-2">
                  <Link 
                    to={`/listings/${listing.id}`}
                    className="btn-primary text-center"
                  >
                    <i className="fas fa-eye mr-2"></i>View Details
                  </Link>
                  <button className="btn-outline">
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
    mockAPI.getListings().then(data => {
      setListings(data);
      setFilteredListings(data);
      setLoading(false);
    }).catch(error => {
      console.error('Failed to load listings:', error);
      setListings([]);
      setFilteredListings([]);
      setLoading(false);
    });
  }, []);

  // Filter listings based on search and filters
  useEffect(() => {
    let filtered = listings;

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
  
  // Generate year range from 1996 to 2025
  const years = Array.from({ length: 2025 - 1996 + 1 }, (_, i) => 2025 - i);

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
      <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading car listings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Search and Filters */}
        <div className="card-modern p-4 mb-4">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            {/* Search Bar */}
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search cars..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-2 pl-10 bg-white text-gray-900 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                />
                <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              </div>
            </div>

            {/* Brand Filter */}
            <div className="w-full lg:w-32">
              <select
                value={filters.brand}
                onChange={(e) => handleFilterChange('brand', e.target.value)}
                className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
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
                className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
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
                    className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg placeholder-gray-400 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                </div>
                <div className="flex-1">
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPrice === 50000000 ? '' : filters.maxPrice}
                    onChange={(e) => handleFilterChange('maxPrice', e.target.value ? parseInt(e.target.value) : 50000000)}
                    className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg placeholder-gray-400 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                </div>
              </div>
            </div>

            {/* Clear Filters Button */}
            <button
              onClick={clearFilters}
              className="w-10 h-10 bg-white text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-100 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 flex items-center justify-center dark:bg-gray-700 dark:text-white dark:border-gray-600 dark:hover:bg-gray-600"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-gray-400 text-sm">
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
            <svg className="w-24 h-24 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.009-5.824-2.709M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-400 mb-2">No cars found</h3>
            <p className="text-gray-500 mb-4">Try adjusting your search criteria or filters</p>
            <button
              onClick={clearFilters}
              className="btn-primary px-6 py-2"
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
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100 dark:bg-gray-700 dark:text-white dark:border-gray-600 dark:hover:bg-gray-600'
                }`}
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
                      className={`px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                        currentPage === page
                          ? 'bg-gradient-green text-white shadow-lg'
                          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 dark:border-gray-600'
                      }`}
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
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === totalPages
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100 dark:bg-gray-700 dark:text-white dark:border-gray-600 dark:hover:bg-gray-600'
                }`}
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