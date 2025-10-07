import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { mockAPI } from '../data/mockData';
import { formatPrice, formatPriceLac } from '../utils/currency';
import { getPriceLabel, getConfidenceLabel, getPriceDifferenceText } from '../utils/priceAnalysis';

const ListingDetails = () => {
  const { id } = useParams();
  const listing = mockAPI.getListingById(parseInt(id));
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  if (!listing) {
    return (
      <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white flex items-center justify-center py-10">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Listing Not Found</h1>
          <p className="text-gray-400">The car listing you are looking for does not exist.</p>
          <Link to="/marketplace" className="mt-6 inline-block bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors">
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const priceLabel = getPriceLabel(listing.askingPrice, listing.aiPriceRange);
  const confidenceLabel = getConfidenceLabel(listing.aiPriceRange.confidence);
  const priceDifferenceText = getPriceDifferenceText(listing.askingPrice, listing.aiPriceRange);

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto bg-white dark:bg-gray-900 dark:bg-opacity-90 backdrop-blur-sm rounded-lg shadow-xl p-8 border border-gray-200 dark:border-gray-700">
        <Link to="/marketplace" className="inline-flex items-center text-primary-500 hover:text-primary-400 mb-6 transition-colors">
          <i className="fas fa-arrow-left mr-2"></i>
          Back to Marketplace
        </Link>

        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">{listing.title || `${listing.brand} ${listing.model} ${listing.year}`}</h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">{listing.location.city}, {listing.location.country}</p>

        {/* Image Carousel */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Thumbnail Navigation */}
            <div className="flex lg:flex-col gap-2 lg:w-24">
          {listing.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`relative w-20 h-20 lg:w-full lg:h-20 bg-gray-700 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                    selectedImageIndex === index 
                      ? 'border-green-400 ring-2 ring-primary-500/20' 
                      : 'border-gray-600 hover:border-gray-500'
                  }`}
                >
              <img
                src={image}
                alt={`${listing.brand} ${listing.model} ${index + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/400x300/374151/9ca3af?text=No+Image';
                }}
              />
                  {selectedImageIndex === index && (
                    <div className="absolute inset-0 bg-primary-500/20 flex items-center justify-center">
                      <i className="fas fa-check text-green-400 text-sm"></i>
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Main Image Display */}
            <div className="flex-1">
              <div className="relative bg-gray-800 rounded-2xl overflow-hidden shadow-xl">
                <div className="aspect-video bg-gray-700">
                  <img
                    src={listing.images[selectedImageIndex]}
                    alt={`${listing.brand} ${listing.model} - Main View`}
                    className="w-full h-full object-cover transition-all duration-300"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/800x600/374151/9ca3af?text=No+Image';
                    }}
                  />
                </div>
                
                {/* Image Navigation Arrows */}
                {listing.images.length > 1 && (
                  <>
                    <button
                      onClick={() => setSelectedImageIndex(
                        selectedImageIndex === 0 ? listing.images.length - 1 : selectedImageIndex - 1
                      )}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all duration-200"
                    >
                      <i className="fas fa-chevron-left"></i>
                    </button>
                    <button
                      onClick={() => setSelectedImageIndex(
                        selectedImageIndex === listing.images.length - 1 ? 0 : selectedImageIndex + 1
                      )}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all duration-200"
                    >
                      <i className="fas fa-chevron-right"></i>
                    </button>
                  </>
                )}

                {/* Image Counter */}
                <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                  {selectedImageIndex + 1} / {listing.images.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Video and Seller Section */}
        {listing.videoLink && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Car Video & Seller</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Video Section */}
              <div className="lg:col-span-2">
                <div className="bg-gray-800 rounded-lg p-4">
                  <div className="aspect-video bg-gray-700 rounded-lg overflow-hidden">
                    <iframe
                      src={listing.videoLink.replace('watch?v=', 'embed/')}
                      title={`${listing.brand} ${listing.model} Video`}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  </div>
                  <p className="text-gray-400 text-sm mt-2">
                    <i className="fas fa-lightbulb mr-1 text-green-500"></i>
                    Watch this video to assess the car's actual condition and features
                  </p>
                </div>
              </div>

              {/* Seller Information */}
              <div className="lg:col-span-1">
                <div className="p-6 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 h-full">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Seller Information</h3>
                  
                  {/* Seller Image */}
                  <div className="flex justify-center mb-4">
                    <div className="w-20 h-20 bg-gradient-green rounded-full flex items-center justify-center shadow-lg">
                      <i className="fas fa-user text-gray-900 text-2xl"></i>
                    </div>
                  </div>
                  
                  <div className="text-center mb-6">
                    <Link 
                      to={`/profile/1`} 
                      className="text-gray-900 dark:text-white font-semibold text-lg hover:text-primary-600 dark:hover:text-primary-500 transition-colors"
                    >
                      {listing.seller.name}
                    </Link>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{listing.seller.email}</p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{listing.seller.phone}</p>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <button className="w-full btn-primary text-sm py-2">
                      <i className="fas fa-envelope mr-2"></i>Email Seller
                    </button>
                    <button className="w-full btn-secondary text-sm py-2">
                      <i className="fas fa-phone mr-2"></i>Call Seller
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {/* Car Details */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Car Details</h2>
            <div className="grid grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
              <div><span className="font-semibold">Brand:</span> {listing.brand}</div>
              <div><span className="font-semibold">Model:</span> {listing.model}</div>
              <div><span className="font-semibold">Year:</span> {listing.year}</div>
              <div><span className="font-semibold">Mileage:</span> {listing.mileage.toLocaleString()} km</div>
              <div><span className="font-semibold">Fuel Type:</span> {listing.fuelType}</div>
              <div><span className="font-semibold">Transmission:</span> {listing.transmission}</div>
            </div>

            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-8">Description</h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{listing.description}</p>

            {/* AI Price Analysis */}
            <div className="mt-8 p-6 bg-gray-800 rounded-lg border border-gray-600">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">AI Fair Market Estimate</h3>
                <button
                  className="text-green-500 hover:text-green-400"
                  title="AI pricing is based on age, mileage, condition analysis, and market trends. It's a reference guide, not a fixed price."
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-white">
                      {formatPriceLac(listing.askingPrice)}
                      <span className="text-lg text-gray-400 ml-2">({formatPrice(listing.askingPrice)})</span>
                    </div>
                    <div className="text-sm text-gray-400">Seller's Asking Price</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg text-green-500 font-medium">
                      {formatPriceLac(listing.aiPriceRange.lowerBound)} - {formatPriceLac(listing.aiPriceRange.upperBound)}
                    </div>
                    <div className="text-sm text-gray-400">
                      AI Fair Market Range
                      <span className="block text-xs text-gray-500">
                        ({formatPrice(listing.aiPriceRange.lowerBound)} - {formatPrice(listing.aiPriceRange.upperBound)})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    priceLabel.color === 'green' ? 'bg-green-400 text-gray-900' :
                    priceLabel.color === 'yellow' ? 'bg-yellow-400 text-gray-900' : 'bg-red-400 text-gray-900'
                  }`}>
                    {priceLabel.label}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    confidenceLabel.color === 'green' ? 'bg-green-400 text-gray-900' :
                    confidenceLabel.color === 'yellow' ? 'bg-yellow-400 text-gray-900' : 'bg-red-400 text-gray-900'
                  }`}>
                    {confidenceLabel.label}
                  </span>
                </div>

                <div className="text-sm text-gray-400">
                  {priceDifferenceText}
                </div>

                {listing.priceReason && (
                  <div className="p-3 bg-gray-700 rounded-lg">
                    <p className="text-sm text-gray-300">
                      <span className="font-semibold text-white">Seller's Note:</span> {listing.priceReason}
                    </p>
              </div>
                )}

                <div className="p-3 bg-primary-900 bg-opacity-20 border border-primary-800 rounded-lg">
                <div className="flex items-start">
                    <svg className="w-4 h-4 text-primary-500 mt-0.5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                    <div>
                      <p className="text-sm text-primary-200 font-medium mb-1">AI Analysis Disclaimer</p>
                      <p className="text-xs text-primary-300">
                        Our AI analyzes images, mileage, age, and market data to provide fair market estimates. 
                        This is a reference guide only - final price depends on actual inspection, test drive, and negotiation.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingDetails;