import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { formatPrice, formatPriceLac } from '../utils/currency';
import { getPriceLabel, getConfidenceLabel, getPriceDifferenceText } from '../utils/priceAnalysis';
import { getListingReviews, addReview, canReviewListing } from '../services/reviewService';
import { recordInquiry } from '../services/inquiryService';
import { useAuth } from '../contexts/AuthContext';
import ReviewSection from '../components/ReviewSection';
import AIReport from '../components/AIReport';
import aiReportService from '../services/aiReportService';

const ListingDetails = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [otherListings, setOtherListings] = useState([]);
  const [loadingOtherListings, setLoadingOtherListings] = useState(false);
  const [sellerStats, setSellerStats] = useState({ activeListings: 0, soldCars: 0 });
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showAIReport, setShowAIReport] = useState(false);
  const [generatingAIReport, setGeneratingAIReport] = useState(false);
  const [aiReport, setAiReport] = useState(null);
  const [loadingAIReport, setLoadingAIReport] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOffset, setZoomOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Transform images from database structure to flat array for display
  const getAllImages = () => {
    if (!listing) return [];
    const images = [];
    if (listing.images?.exterior) {
      Object.values(listing.images.exterior).forEach(img => {
        if (img) images.push(img);
      });
    }
    if (listing.images?.interior) {
      Object.values(listing.images.interior).forEach(img => {
        if (img) images.push(img);
      });
    }
    if (listing.images?.dashboard) {
      images.push(listing.images.dashboard);
    }
    return images;
  };

  const allImages = getAllImages();

  // Reset zoom when changing images
  useEffect(() => {
    if (showImageModal) {
      setIsZoomed(false);
      setZoomOffset({ x: 0, y: 0 });
    }
  }, [selectedImageIndex, showImageModal]);

  // Keyboard navigation for image modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!showImageModal) return;
      
      if (e.key === 'Escape') {
        setShowImageModal(false);
        setIsZoomed(false);
        setZoomOffset({ x: 0, y: 0 });
      } else if (e.key === 'ArrowLeft' && allImages.length > 1) {
        setSelectedImageIndex(
          selectedImageIndex === 0 ? allImages.length - 1 : selectedImageIndex - 1
        );
      } else if (e.key === 'ArrowRight' && allImages.length > 1) {
        setSelectedImageIndex(
          selectedImageIndex === allImages.length - 1 ? 0 : selectedImageIndex + 1
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showImageModal, selectedImageIndex, allImages.length]);

  // Fetch listing data from backend
  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        setError('');
        console.log('Fetching listing with ID:', id);
        
        const response = await axios.get(`http://localhost:5000/api/listings/${id}`);
        console.log('API Response:', response.data);
        
        if (response.data.success) {
          console.log('Listing data:', response.data.data.listing);
          setListing(response.data.data.listing);
          
          // Fetch AI report if listing has one
          if (response.data.data.listing.hasAIReport && response.data.data.listing.aiReportId) {
            await fetchAIReport(response.data.data.listing.aiReportId);
          }
        } else {
          console.log('API returned success: false');
          setError('Listing not found');
        }
      } catch (error) {
        console.error('Error fetching listing:', error);
        console.error('Error details:', error.response?.data);
        setError(`Failed to load listing: ${error.response?.data?.message || error.message}`);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchListing();
    } else {
      setError('No listing ID provided');
      setLoading(false);
    }
  }, [id]);

  // Fetch AI report by ID
  const fetchAIReport = async (reportId) => {
    try {
      setLoadingAIReport(true);
      const report = await aiReportService.getReportById(reportId);
      if (report) {
        setAiReport(report);
      } else {
        // AI report not accessible (403/404) - set to null and don't show error
        setAiReport(null);
        console.log('AI report not accessible for this listing');
      }
    } catch (error) {
      console.error('Error fetching AI report:', error);
      // Don't set error state for AI report failures - just don't show the report
      setAiReport(null);
    } finally {
      setLoadingAIReport(false);
    }
  };

  // Load reviews and check if user can review
  useEffect(() => {
    if (!listing) {
      console.log('No listing data yet, skipping review check');
      return;
    }

    const loadReviews = async () => {
      try {
        const reviewData = await getListingReviews(id);
        setReviews(reviewData.reviews || []);
      } catch (error) {
        console.error('Error loading reviews:', error);
      }
    };

    const checkReviewEligibility = async () => {
      try {
        // Check if user has contacted seller locally
        // Check if user has contacted seller
        const hasContacted = localStorage.getItem(`contacted_${id}`) === 'true';
      } catch (error) {
        console.error('Error checking review eligibility:', error);
      }
    };

    loadReviews();
    checkReviewEligibility();
  }, [id, listing]);

  // Fetch seller's listings to calculate accurate stats
  useEffect(() => {
    const fetchSellerStats = async () => {
      if (!listing?.seller?._id && !listing?.seller?.id) return;
      
      try {
        const sellerId = listing.seller._id || listing.seller.id;
        // Fetch all listings for the user (including sold ones)
        const response = await axios.get(`http://localhost:5000/api/listings/user/${sellerId}`, {
          params: {
            includeSold: true  // Explicitly request sold listings
          }
        });
        
        if (response.data.success) {
          // Calculate stats from actual listings
          const allListings = response.data.data.listings || [];
          const activeCount = allListings.filter(l => l.status === 'active').length;
          const soldCount = allListings.filter(l => l.status === 'sold').length;
          
          setSellerStats({
            activeListings: activeCount,
            soldCars: soldCount
          });
        }
      } catch (error) {
        console.error('Error fetching seller stats:', error);
        // Fallback to seller stats if API fails
        if (listing.seller.stats) {
          setSellerStats({
            activeListings: listing.seller.stats.activeListings || 0,
            soldCars: listing.seller.stats.soldCars || 0
          });
        }
      }
    };

    if (listing) {
      fetchSellerStats();
    }
  }, [listing]);

  // Fetch seller's other listings
  useEffect(() => {
    const fetchOtherListings = async () => {
      if (!listing?.seller?._id && !listing?.seller?.id) return;
      
      try {
        setLoadingOtherListings(true);
        const sellerId = listing.seller._id || listing.seller.id;
        const response = await axios.get(`http://localhost:5000/api/listings/user/${sellerId}/other?exclude=${id}&limit=3`);
        
        if (response.data.success) {
          // Filter out unlisted listings - only show active and sold listings
          const allListings = response.data.data.listings || [];
          const filteredListings = allListings.filter(listing => listing.status === 'active' || listing.status === 'sold');
          setOtherListings(filteredListings);
        }
      } catch (error) {
        console.error('Error fetching other listings:', error);
      } finally {
        setLoadingOtherListings(false);
      }
    };

    if (listing) {
      fetchOtherListings();
    }
  }, [listing, id]);

  // Function to manually generate AI report
  const generateAIReport = async () => {
    if (!listing || !user) return;
    
    try {
      setGeneratingAIReport(true);
      const response = await axios.post(`http://localhost:5000/api/listings/${id}/generate-report`, {}, {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      
      if (response.data.success) {
        // Update the listing with the new AI report
        setListing(prev => ({
          ...prev,
          aiReport: response.data.data.aiReport,
          hasAIReport: true,
        }));
      }
    } catch (error) {
      console.error('Error generating AI report:', error);
      alert('Failed to generate AI report. Please try again.');
    } finally {
      setGeneratingAIReport(false);
    }
  };

  // Early returns after all hooks are called
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center py-10" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
        color: 'var(--text)'
      }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{borderColor: 'var(--accent)'}}></div>
          <p style={{color: 'var(--subtext)'}}>Loading listing...</p>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="min-h-screen flex items-center justify-center py-10" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
        color: 'var(--text)'
      }}>
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4" style={{color: 'var(--text)'}}>Listing Not Found</h1>
          <p className="mb-2" style={{color: 'var(--subtext)'}}>The car listing you are looking for does not exist.</p>
          {error && <p className="mb-4" style={{color: '#ff386d'}}>Error: {error}</p>}
          <Link to="/marketplace" className="theme-button mt-6 inline-block px-6 py-3 rounded-lg">
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  // Add a safety check to prevent rendering if critical data is missing
  if (!listing || !listing.title) {
    return (
      <div className="min-h-screen flex items-center justify-center py-10" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
        color: 'var(--text)'
      }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{borderColor: 'var(--accent)'}}></div>
          <p style={{color: 'var(--subtext)'}}>Loading listing details...</p>
        </div>
      </div>
    );
  }

  // Only calculate price labels if listing data is available
  // Use AI report data if available, otherwise fall back to listing data
  const aiPriceData = aiReport?.priceAssessment?.suggestedRange ? {
    lowerBound: aiReport.priceAssessment.suggestedRange.min,
    upperBound: aiReport.priceAssessment.suggestedRange.max,
    confidence: aiReport.priceAssessment.confidence
  } : listing.aiPriceRange;
  
  const priceLabel = listing ? getPriceLabel(listing.askingPrice, aiPriceData) : null;
  const confidenceLabel = listing ? getConfidenceLabel(aiPriceData?.confidence, aiPriceData) : null;
  const priceDifferenceText = listing ? getPriceDifferenceText(listing.askingPrice, aiPriceData) : null;



  const handleReportReview = async (reviewId, reason, description) => {
    try {
      // TODO: Implement API call to report review
      console.log('Reporting review:', { reviewId, reason, description });
      alert('Review report submitted successfully. Our team will review it.');
    } catch (error) {
      console.error('Error reporting review:', error);
      throw error;
    }
  };

  // Handle phone contact
  const handlePhoneClick = async (phoneNumber) => {
    try {
      // Try to copy to clipboard (works on HTTPS or localhost)
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(phoneNumber);
      } else {
        // Fallback for non-secure contexts
        const textArea = document.createElement('textarea');
        textArea.value = phoneNumber;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      
      // Record inquiry in database
      try {
        await recordInquiry(id, 'phone', phoneNumber);
      } catch (inquiryError) {
        console.error('Failed to record inquiry:', inquiryError);
        // Continue anyway - user can still contact
      }
      
      // Check if mobile
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      
      if (isMobile) {
        // Open phone app
        window.location.href = `tel:${phoneNumber}`;
      } else {
        // Show success message on desktop
        alert('Phone number copied to clipboard!');
      }
      
      localStorage.setItem(`contacted_${id}`, 'true');
    } catch (err) {
      console.error('Failed to copy phone number:', err);
      // Fallback: try to open phone app anyway
      window.location.href = `tel:${phoneNumber}`;
      setHasContactedSeller(true);
      localStorage.setItem(`contacted_${id}`, 'true');
    }
  };

  // Handle WhatsApp contact
  const handleWhatsAppClick = async (phoneNumber) => {
    try {
      // Clean phone number (remove spaces, dashes, etc.)
      const cleanPhone = phoneNumber.replace(/[\s\-\(\)]/g, '');
      
      // Record inquiry in database
      try {
        await recordInquiry(id, 'whatsapp', phoneNumber);
      } catch (inquiryError) {
        console.error('Failed to record inquiry:', inquiryError);
        // Continue anyway - user can still contact
      }
      
      // Open WhatsApp
      const whatsappUrl = `https://wa.me/${cleanPhone}`;
      window.open(whatsappUrl, '_blank');
      
      setHasContactedSeller(true);
      localStorage.setItem(`contacted_${id}`, 'true');
    } catch (err) {
      console.error('Failed to open WhatsApp:', err);
      // Fallback: try to open WhatsApp anyway
      const cleanPhone = phoneNumber.replace(/[\s\-\(\)]/g, '');
      const whatsappUrl = `https://wa.me/${cleanPhone}`;
      window.open(whatsappUrl, '_blank');
      setHasContactedSeller(true);
      localStorage.setItem(`contacted_${id}`, 'true');
    }
  };

  // Handle email contact
  const handleEmailClick = async (email) => {
    try {
      // Try to copy to clipboard (works on HTTPS or localhost)
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        // Fallback for non-secure contexts
        const textArea = document.createElement('textarea');
        textArea.value = email;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      
      // Record inquiry in database
      try {
        await recordInquiry(id, 'email', email);
      } catch (inquiryError) {
        console.error('Failed to record inquiry:', inquiryError);
        // Continue anyway - user can still contact
      }
      
      setShowEmailModal(true);
      
      localStorage.setItem(`contacted_${id}`, 'true');
    } catch (err) {
      console.error('Failed to copy email:', err);
      // Fallback: just show modal
      setShowEmailModal(true);
      setHasContactedSeller(true);
      localStorage.setItem(`contacted_${id}`, 'true');
    }
  };

  // Open email service
  const openEmailService = (service, email) => {
    const emailServices = {
      gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${email}`,
      outlook: `https://outlook.live.com/mail/0/deeplink/compose?to=${email}`,
      yahoo: `https://mail.yahoo.com/d/compose?to=${email}`,
      apple: `mailto:${email}`
    };
    
    window.open(emailServices[service], '_blank');
    setShowEmailModal(false);
  };

  return (
    <div className="min-h-screen py-4 sm:py-10 px-0 sm:px-4 lg:px-8" style={{
      background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
      color: 'var(--text)'
    }}>
      <div className="max-w-6xl mx-auto rounded-lg shadow-xl p-4 sm:p-8" style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--card-shadow)',
        backdropFilter: 'blur(8px)'
      }}>
        <Link to="/marketplace" className="inline-flex items-center mb-6 transition-colors" style={{color: 'var(--accent)'}}>
          <i className="fas fa-arrow-left mr-2"></i>
          Back to Marketplace
        </Link>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-4">
          <h1 className="text-4xl font-bold" style={{color: 'var(--text)'}}>{listing.title || `${listing.brand} ${listing.model} ${listing.year}`}</h1>
          <div className="mt-2 lg:mt-0 lg:ml-6">
            <div className="text-3xl font-bold" style={{color: 'var(--accent)'}}>
              {formatPriceLac(listing.askingPrice)}
            </div>
            <div className="text-sm" style={{color: 'var(--subtext)'}}>
              {formatPrice(listing.askingPrice)}
            </div>
          </div>
        </div>
        <p className="text-lg mb-6" style={{color: 'var(--subtext)'}}>{listing.location?.city || 'Unknown'}, {listing.location?.country || 'Unknown'}</p>

        {/* Image Carousel */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Thumbnail Navigation */}
            <div className="flex lg:flex-col gap-2 lg:w-24">
          {allImages.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`relative w-20 h-20 lg:w-full lg:h-20 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                    selectedImageIndex === index 
                      ? 'ring-2' 
                      : 'hover:opacity-80'
                  }`}
                  style={{
                    background: 'var(--bg)',
                    borderColor: selectedImageIndex === index ? 'var(--accent)' : 'var(--border)',
                    boxShadow: selectedImageIndex === index ? '0 0 0 2px var(--accent-glow)' : 'none'
                  }}
                >
              <img
                src={image}
                alt={`${listing.brand} ${listing.model} ${index + 1}`}
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/400x300/374151/9ca3af?text=No+Image';
                }}
              />
                  {selectedImageIndex === index && (
                    <div className="absolute inset-0 flex items-center justify-center" style={{
                      background: 'rgba(0, 0, 0, 0.3)'
                    }}>
                      <i className="fas fa-check text-sm" style={{color: 'var(--accent)'}}></i>
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Main Image Display */}
            <div className="flex-1">
              <div className="relative rounded-2xl overflow-hidden shadow-xl" style={{
                background: 'var(--bg)',
                border: '1px solid var(--border)'
              }}>
                <div className="aspect-video cursor-pointer" style={{background: 'var(--surface)'}} onClick={() => setShowImageModal(true)}>
                  <img
                    src={allImages[selectedImageIndex]}
                    alt={`${listing.brand} ${listing.model} - Main View`}
                    className="w-full h-full object-contain transition-all duration-300 hover:scale-105"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/800x600/374151/9ca3af?text=No+Image';
                    }}
                  />
                  {/* Zoom overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200" style={{
                    background: 'rgba(0, 0, 0, 0.3)'
                  }}>
                    <div className="bg-white/20 backdrop-blur-sm rounded-full p-3">
                      <i className="fas fa-search-plus text-white text-xl"></i>
                    </div>
                  </div>
                </div>
                
                {/* Image Navigation Arrows */}
                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={() => setSelectedImageIndex(
                        selectedImageIndex === 0 ? allImages.length - 1 : selectedImageIndex - 1
                      )}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all duration-200"
                    >
                      <i className="fas fa-chevron-left"></i>
                    </button>
                    <button
                      onClick={() => setSelectedImageIndex(
                        selectedImageIndex === allImages.length - 1 ? 0 : selectedImageIndex + 1
                      )}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all duration-200"
                    >
                      <i className="fas fa-chevron-right"></i>
                    </button>
                  </>
                )}

                {/* Image Counter */}
                <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                  {selectedImageIndex + 1} / {allImages.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Video Section */}
        {listing.videoLink && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4" style={{color: 'var(--text)'}}>Car Video</h2>
            <div className="rounded-lg p-4" style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)'
            }}>
              <div className="aspect-video rounded-lg overflow-hidden" style={{background: 'var(--bg)'}}>
                <iframe
                  src={listing.videoLink.replace('watch?v=', 'embed/')}
                  title={`${listing.brand} ${listing.model} Video`}
                  className="w-full h-full"
                  allowFullScreen
                />
              </div>
              <p className="text-sm mt-2" style={{color: 'var(--subtext)'}}>
                <i className="fas fa-lightbulb mr-1" style={{color: 'var(--accent)'}}></i>
                Watch this video to assess the car's actual condition and features
              </p>
            </div>
          </div>
        )}

        {/* Enhanced Seller Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4" style={{color: 'var(--text)'}}>Seller Information</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Seller Information Card */}
            <div className="lg:col-span-1">
              <div className="p-6 rounded-lg h-full shadow-sm" style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)'
              }}>
                <h3 className="text-xl font-bold mb-4" style={{color: 'var(--text)'}}>Contact Seller</h3>
                
                {/* Seller Image */}
                <div className="flex justify-center mb-4">
                  {listing.seller.avatar ? (
                    <img 
                      src={listing.seller.avatar} 
                      alt={listing.seller.name}
                      className="w-20 h-20 rounded-full object-cover shadow-lg border-2 border-green-400"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-gradient-green rounded-full flex items-center justify-center shadow-lg">
                      <i className="fas fa-user text-gray-900 text-2xl"></i>
                    </div>
                  )}
                </div>
                
                <div className="text-center mb-6">
                  <Link 
                    to={`/profile/${listing.seller._id || listing.seller.id}`} 
                    className="font-semibold text-lg transition-colors block mb-2 hover:opacity-80"
                    style={{color: 'var(--text)'}}
                  >
                    {listing.seller.name}
                  </Link>
                  
                  {/* Contact Information with Privacy Respect */}
                  <div className="space-y-1">
                    <p className="text-sm" style={{color: 'var(--subtext)'}}>
                      {listing.seller.contactPrivacy?.emailPublic ? listing.seller.email : 'Email hidden'}
                    </p>
                    <p className="text-sm" style={{color: 'var(--subtext)'}}>
                      {listing.seller.contactPrivacy?.phonePublic ? listing.seller.phone : 'Phone hidden'}
                    </p>
                    {listing.seller.location && (
                      <p className="text-sm" style={{color: 'var(--subtext)'}}>
                        <i className="fas fa-map-marker-alt mr-1"></i>
                        {listing.seller.location?.city || 'Unknown'}, {listing.seller.location?.country || 'Unknown'}
                      </p>
                    )}
                  </div>

                  {/* Seller Stats */}
                  <div className="mt-3 pt-3" style={{borderTop: '1px solid var(--border)'}}>
                    <div className="text-center text-xs" style={{color: 'var(--subtext)'}}>
                      <span>{sellerStats.activeListings} Active Listings</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 justify-center">
                  {listing.seller.contactPrivacy?.emailPublic ? (
                    <button 
                      onClick={() => handleEmailClick(listing.seller.email)}
                      className="flex items-center justify-center transition-colors rounded-lg"
                      style={{
                        background: 'var(--accent)',
                        color: '#111',
                        border: '1px solid var(--accent)',
                        boxShadow: '0 4px 12px var(--accent-glow)',
                        width: '56px',
                        height: '56px'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = 'var(--accent-600)';
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 8px 24px var(--accent-glow)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = 'var(--accent)';
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 4px 12px var(--accent-glow)';
                      }}
                    >
                      <i className="fas fa-envelope text-2xl"></i>
                    </button>
                  ) : (
                    <button 
                      className="btn-secondary flex items-center justify-center rounded-lg" 
                      disabled 
                      style={{
                        width: '56px',
                        height: '56px'
                      }}
                    >
                      <i className="fas fa-envelope text-2xl"></i>
                    </button>
                  )}
                  
                  {listing.seller.contactPrivacy?.phonePublic ? (
                    <button 
                      onClick={() => handlePhoneClick(listing.seller.phone)}
                      className="btn-secondary flex items-center justify-center rounded-lg"
                      style={{
                        width: '56px',
                        height: '56px'
                      }}
                    >
                      <i className="fas fa-phone text-2xl"></i>
                    </button>
                  ) : (
                    <button 
                      className="btn-secondary flex items-center justify-center rounded-lg" 
                      disabled 
                      style={{
                        width: '56px',
                        height: '56px'
                      }}
                    >
                      <i className="fas fa-phone text-2xl"></i>
                    </button>
                  )}

                  {listing.seller.contactPrivacy?.phonePublic ? (
                    <button 
                      onClick={() => handleWhatsAppClick(listing.seller.phone)}
                      className="flex items-center justify-center rounded-lg transition-colors"
                      style={{
                        background: '#25D366',
                        color: 'white',
                        border: '1px solid #25D366',
                        boxShadow: '0 4px 12px rgba(37, 211, 102, 0.3)',
                        width: '56px',
                        height: '56px'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = '#128C7E';
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 8px 24px rgba(37, 211, 102, 0.4)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = '#25D366';
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 4px 12px rgba(37, 211, 102, 0.3)';
                      }}
                    >
                      <i className="fab fa-whatsapp text-2xl"></i>
                    </button>
                  ) : (
                    <button 
                      className="btn-secondary flex items-center justify-center rounded-lg" 
                      disabled 
                      style={{
                        width: '56px',
                        height: '56px'
                      }}
                    >
                      <i className="fab fa-whatsapp text-2xl"></i>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Car Details and Description - Moved to top-right */}
            <div className="lg:col-span-2">
              <div className="space-y-6">
                                 {/* Car Details */}
                 <div className="p-6 rounded-lg shadow-sm" style={{
                   background: 'var(--surface)',
                   border: '1px solid var(--border)'
                 }}>
                   <h3 className="text-xl font-bold mb-4" style={{color: 'var(--text)'}}>Car Details</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div style={{color: 'var(--text)'}}><span className="font-semibold" style={{color: 'var(--subtext)'}}>Brand:</span> {listing.brand}</div>
                     <div style={{color: 'var(--text)'}}><span className="font-semibold" style={{color: 'var(--subtext)'}}>Model:</span> {listing.model}</div>
                     <div style={{color: 'var(--text)'}}><span className="font-semibold" style={{color: 'var(--subtext)'}}>Year:</span> {listing.year}</div>
                     <div style={{color: 'var(--text)'}}><span className="font-semibold" style={{color: 'var(--subtext)'}}>Mileage:</span> {listing.mileage.toLocaleString()} km</div>
                     <div style={{color: 'var(--text)'}}><span className="font-semibold" style={{color: 'var(--subtext)'}}>Fuel Type:</span> {listing.fuelType}</div>
                     <div style={{color: 'var(--text)'}}><span className="font-semibold" style={{color: 'var(--subtext)'}}>Transmission:</span> {listing.transmission}</div>
                     {listing.color && (
                       <div className="col-span-1 md:col-span-2">
                         <span className="font-semibold" style={{color: 'var(--subtext)'}}>
                           <i className="fas fa-palette mr-2" style={{color: 'var(--accent)'}}></i>Color:
                         </span> 
                         <span className="ml-2 px-3 py-1 rounded-full text-sm font-medium" style={{
                           background: 'var(--accent-glow)',
                           color: 'var(--accent)'
                         }}>
                           {listing.color}
                         </span>
                       </div>
                     )}
                   </div>
                 </div>

                {/* Description */}
                <div className="p-6 rounded-lg shadow-sm" style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)'
                }}>
                  <h3 className="text-xl font-bold mb-4" style={{color: 'var(--text)'}}>Description</h3>
                  <p className="leading-relaxed" style={{color: 'var(--text)'}}>{listing.description}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Other Listings by Seller - Moved below seller info in list format */}
          <div className="mt-6">
            <div className="p-6 rounded-lg shadow-sm" style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)'
            }}>
              <h3 className="text-xl font-bold mb-4" style={{color: 'var(--text)'}}>
                <i className="fas fa-car mr-2" style={{color: 'var(--accent)'}}></i>
                Other Listings by {listing.seller.name}
              </h3>
              
              {loadingOtherListings ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{borderColor: 'var(--accent)'}}></div>
                  <span className="ml-2" style={{color: 'var(--subtext)'}}>Loading other listings...</span>
                </div>
              ) : otherListings.length > 0 ? (
                <div className="space-y-3">
                                     {otherListings.map((otherListing) => (
                     <Link
                       key={otherListing._id}
                       to={`/listings/${otherListing._id}`}
                       className="flex items-center p-3 rounded-lg transition-colors hover:opacity-80"
                      style={{
                        border: '1px solid var(--border)'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.borderColor = 'var(--accent)';
                        e.target.style.boxShadow = '0 4px 12px var(--accent-glow)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.borderColor = 'var(--border)';
                        e.target.style.boxShadow = 'none';
                      }}
                    >
                      {/* Small square thumbnail */}
                      <div className="w-16 h-16 rounded-lg mr-4 flex-shrink-0 overflow-hidden" style={{background: 'var(--bg)'}}>
                        {otherListing.images?.exterior?.front ? (
                          <img
                            src={otherListing.images.exterior.front}
                            alt={otherListing.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <i className="fas fa-car text-lg" style={{color: 'var(--subtext)'}}></i>
                          </div>
                        )}
                      </div>
                      
                      {/* Listing details */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm mb-1 line-clamp-1" style={{color: 'var(--text)'}}>
                          {otherListing.title}
                        </h4>
                        <p className="text-xs mb-1" style={{color: 'var(--subtext)'}}>
                          {otherListing.brand} {otherListing.model} {otherListing.year}
                        </p>
                        <p className="font-bold text-sm" style={{color: 'var(--accent)'}}>
                          {formatPriceLac(otherListing.askingPrice)}
                        </p>
                      </div>
                      
                      {/* Arrow indicator */}
                      <div className="ml-2" style={{color: 'var(--subtext)'}}>
                        <i className="fas fa-chevron-right"></i>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <i className="fas fa-car text-3xl mb-3" style={{color: 'var(--subtext)'}}></i>
                  <p style={{color: 'var(--subtext)'}}>No other listings found</p>
                </div>
              )}
              
              <div className="mt-4 pt-4" style={{borderTop: '1px solid var(--border)'}}>
                <Link
                  to={`/profile/${listing.seller._id || listing.seller.id}`}
                  className="text-sm font-medium hover:opacity-80 transition-opacity"
                  style={{color: 'var(--accent)'}}
                >
                  View all listings by {listing.seller.name} →
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Consolidated AI Analysis */}
        <div className="mt-8 -mx-4 sm:mx-0 p-4 sm:p-6 rounded-none sm:rounded-lg" style={{
          background: 'var(--surface)',
          borderLeft: 'none',
          borderRight: 'none',
          borderTop: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)'
        }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold" style={{color: 'var(--text)'}}>
              <i className="fas fa-robot mr-2" style={{color: 'var(--accent)'}}></i>
              AI Analysis
            </h3>
            <div className="flex items-center gap-2">
                                                           {listing.hasAIReport && aiReport ? (
                  <button
                    onClick={() => setShowAIReport(true)}
                    className="theme-button px-2 py-0.5 sm:px-3 sm:py-1 text-xs sm:text-sm rounded whitespace-nowrap"
                  >
                    <i className="fas fa-chart-line mr-1 text-xs"></i>View Report
                  </button>
              ) : isAuthenticated && user && listing.seller && (listing.seller._id === user.id || listing.seller.id === user.id) ? (
                <button
                  onClick={generateAIReport}
                  disabled={generatingAIReport}
                  className="px-3 py-1 text-sm rounded-lg transition-colors"
                  style={{
                    background: generatingAIReport ? 'var(--subtext)' : 'var(--accent)',
                    color: '#111',
                    border: '1px solid var(--accent)',
                    boxShadow: '0 4px 12px var(--accent-glow)'
                  }}
                >
                  {generatingAIReport ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-1"></i>Generating...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-magic mr-1"></i>Generate Report
                    </>
                  )}
                </button>
              ) : null}
            </div>
          </div>

          {/* Show AI Analysis content only if AI report exists, otherwise show not available message */}
          {listing.hasAIReport && aiReport ? (
            <div className="space-y-4">
              {/* AI Detected Features - Only show if AI report exists */}
              {listing.aiData?.detectedFeatures && listing.aiData.detectedFeatures.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-2" style={{color: 'var(--text)'}}>Detected Features</h4>
                  <div className="flex flex-wrap gap-2">
                    {listing.aiData.detectedFeatures.slice(0, 3).map((feature, index) => (
                      <span key={index} className="px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200 text-xs rounded-full">
                        {feature.name} ({Math.round(feature.confidence * 100)}%)
                      </span>
                    ))}
                    {listing.aiData.detectedFeatures.length > 3 && (
                      <span className="px-2 py-1 text-xs rounded-full" style={{
                        background: 'var(--surface)',
                        color: 'var(--subtext)',
                        border: '1px solid var(--border)'
                      }}>
                        +{listing.aiData.detectedFeatures.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

            {/* Odometer Reading - Single Line - Only show if AI report exists */}
            {listing.hasAIReport && aiReport && listing.odometerReading?.detected && (
              <div className="flex items-center justify-between py-2 border-t border-gray-200 dark:border-gray-600">
                <div className="flex items-center">
                  <i className="fas fa-tachometer-alt text-blue-500 mr-2"></i>
                  <span className="text-sm" style={{color: 'var(--subtext)'}}>Mileage:</span>
                  <span className="ml-2 font-medium">{listing.mileage.toLocaleString()} km</span>
                </div>
                <div className="flex items-center">
                  <span className="text-sm mr-2" style={{color: 'var(--subtext)'}}>AI: {listing.odometerReading.detected.toLocaleString()} km</span>
                  {(() => {
                    const difference = Math.abs(listing.mileage - listing.odometerReading.detected);
                    const percentageDiff = (difference / listing.mileage) * 100;
                    if (percentageDiff > 10) {
                      return <i className="fas fa-exclamation-triangle text-yellow-500"></i>;
                    }
                    return <i className="fas fa-check-circle text-green-500"></i>;
                  })()}
                </div>
              </div>
            )}

            {/* AI Price Analysis - Compact */}
            <div className="flex items-center justify-between py-2 border-t border-gray-200 dark:border-gray-600">
              <div>
                <div className="text-lg font-bold" style={{color: 'var(--text)'}}>
                  {formatPriceLac(listing.askingPrice)}
                </div>
                <div className="text-sm" style={{color: 'var(--subtext)'}}>Seller's Price</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium" style={{color: 'var(--accent)'}}>
                  {aiReport?.priceAssessment?.suggestedRange ? 
                    `${formatPriceLac(aiReport.priceAssessment.suggestedRange.min)} - ${formatPriceLac(aiReport.priceAssessment.suggestedRange.max)}` :
                    (listing.aiPriceRange && listing.aiPriceRange.lowerBound > 0 && listing.aiPriceRange.upperBound > 0) ?
                    `${formatPriceLac(listing.aiPriceRange.lowerBound)} - ${formatPriceLac(listing.aiPriceRange.upperBound)}` :
                    'N/A'
                  }
                </div>
                <div className="text-xs" style={{color: 'var(--subtext)'}}>AI Range</div>
              </div>
              <div className="flex flex-col items-end gap-1">
                {priceLabel && (
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    priceLabel.color === 'green' ? 'bg-green-100 text-green-800' :
                    priceLabel.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' : 
                    priceLabel.color === 'gray' ? 'bg-gray-100 text-gray-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {priceLabel.label}
                  </span>
                )}
                {confidenceLabel && (
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    confidenceLabel.color === 'green' ? 'bg-green-100 text-green-800' :
                    confidenceLabel.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' : 
                    confidenceLabel.color === 'gray' ? 'bg-gray-100 text-gray-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {confidenceLabel.label}
                  </span>
                )}
              </div>
            </div>

              {/* Seller's Note - Compact */}
              {listing.priceReason && (
                <div className="p-2 rounded text-sm" style={{
                  background: 'var(--surface)',
                  color: 'var(--subtext)',
                  border: '1px solid var(--border)'
                }}>
                  <span className="font-medium">Note:</span> {listing.priceReason}
                </div>
              )}
            </div>
          ) : (
            /* Show data not available message when no AI report exists */
            <div className="text-center py-8">
              <i className="fas fa-robot text-4xl mb-4" style={{color: 'var(--subtext)'}}></i>
              <h4 className="text-lg font-semibold mb-2" style={{color: 'var(--text)'}}>AI Analysis Not Available</h4>
              <p className="mb-4" style={{color: 'var(--subtext)'}}>
                No AI analysis has been performed on this listing yet.
              </p>
              {isAuthenticated && user && listing.seller && (listing.seller._id === user.id || listing.seller.id === user.id) && (
                <button
                  onClick={generateAIReport}
                  disabled={generatingAIReport}
                  className="theme-button px-4 py-2 rounded-lg flex items-center mx-auto"
                >
                  {generatingAIReport ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Generating AI Report...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-magic mr-2"></i>
                      Generate AI Report
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Reviews Section - Separate Container */}
      <div className="max-w-6xl mx-auto rounded-lg shadow-xl p-4 sm:p-8 mt-4 sm:mt-8" style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--card-shadow)',
        backdropFilter: 'blur(8px)'
      }}>
        <ReviewSection
          listingId={listing._id}
          listingTitle={listing.title}
          onReviewSubmit={() => {
            // Refresh reviews after submission
            fetchReviews();
          }}
        />
      </div>

      {/* You Might Be Interested In - Separate Container */}
      <div className="max-w-6xl mx-auto rounded-lg shadow-xl p-4 sm:p-8 mt-4 sm:mt-8" style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--card-shadow)',
        backdropFilter: 'blur(8px)'
      }}>
        <h2 className="text-2xl font-bold mb-6" style={{color: 'var(--text)'}}>
          <i className="fas fa-car mr-2" style={{color: 'var(--accent)'}}></i>
          You Might Be Interested In
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {otherListings.slice(0, 6).map((relatedListing) => (
             <Link
               key={relatedListing._id}
               to={`/listings/${relatedListing._id}`}
               className="group rounded-lg overflow-hidden transition-all duration-300 hover:opacity-80"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)'
              }}
              onMouseEnter={(e) => {
                e.target.style.borderColor = 'var(--accent)';
                e.target.style.boxShadow = '0 8px 24px var(--accent-glow)';
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = 'var(--border)';
                e.target.style.boxShadow = 'none';
              }}
            >
              <div className="aspect-video relative overflow-hidden" style={{background: 'var(--bg)'}}>
                {relatedListing.images?.exterior?.front ? (
                  <img
                    src={relatedListing.images.exterior.front}
                    alt={relatedListing.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <i className="fas fa-car text-3xl" style={{color: 'var(--subtext)'}}></i>
                  </div>
                )}
                <div className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                  {relatedListing.year}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-sm mb-1 line-clamp-1" style={{color: 'var(--text)'}}>
                  {relatedListing.title}
                </h3>
                <p className="text-xs mb-2" style={{color: 'var(--subtext)'}}>
                  {relatedListing.brand} {relatedListing.model}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold" style={{color: 'var(--accent)'}}>
                    {formatPriceLac(relatedListing.askingPrice)}
                  </span>
                  <span className="text-xs" style={{color: 'var(--subtext)'}}>
                    {relatedListing.mileage?.toLocaleString()} km
                  </span>
                </div>
                <div className="mt-2 flex items-center text-xs" style={{color: 'var(--subtext)'}}>
                  <i className="fas fa-map-marker-alt mr-1"></i>
                  {relatedListing.location?.city || 'Unknown'}
                </div>
              </div>
            </Link>
          ))}
        </div>
        {otherListings.length === 0 && (
          <div className="text-center py-12">
            <i className="fas fa-car text-4xl mb-4" style={{color: 'var(--subtext)'}}></i>
            <p style={{color: 'var(--subtext)'}}>No related listings found</p>
          </div>
        )}
      </div>

      {/* Email Service Modal */}
      {showEmailModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="rounded-2xl shadow-xl max-w-md w-full p-6" style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)'
            }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold" style={{color: 'var(--text)'}}>
                  <i className="fas fa-envelope mr-2" style={{color: 'var(--accent)'}}></i>
                  Choose Email Service
                </h3>
                <button
                  onClick={() => setShowEmailModal(false)}
                  className="hover:opacity-80 transition-opacity"
                  style={{color: 'var(--subtext)'}}
                >
                  <i className="fas fa-times text-xl"></i>
                </button>
              </div>
              
              <p className="text-sm mb-4" style={{color: 'var(--subtext)'}}>
                Email copied to clipboard! Choose your preferred email service:
              </p>
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => openEmailService('gmail', listing.seller.email)}
                  className="flex items-center p-3 rounded-lg transition-colors hover:opacity-80"
                  style={{
                    border: '1px solid var(--border)',
                    background: 'var(--bg)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = '#dc2626';
                    e.target.style.boxShadow = '0 4px 12px rgba(220, 38, 38, 0.2)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = 'var(--border)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <i className="fab fa-google text-red-500 mr-2"></i>
                  <span className="text-sm font-medium" style={{color: 'var(--text)'}}>Gmail</span>
                </button>
                
                <button
                  onClick={() => openEmailService('outlook', listing.seller.email)}
                  className="flex items-center p-3 rounded-lg transition-colors hover:opacity-80"
                  style={{
                    border: '1px solid var(--border)',
                    background: 'var(--bg)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = '#2563eb';
                    e.target.style.boxShadow = '0 4px 12px rgba(37, 99, 235, 0.2)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = 'var(--border)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <i className="fab fa-microsoft text-blue-500 mr-2"></i>
                  <span className="text-sm font-medium" style={{color: 'var(--text)'}}>Outlook</span>
                </button>
                
                <button
                  onClick={() => openEmailService('yahoo', listing.seller.email)}
                  className="flex items-center p-3 rounded-lg transition-colors hover:opacity-80"
                  style={{
                    border: '1px solid var(--border)',
                    background: 'var(--bg)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = '#7c3aed';
                    e.target.style.boxShadow = '0 4px 12px rgba(124, 58, 237, 0.2)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = 'var(--border)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <i className="fab fa-yahoo text-purple-500 mr-2"></i>
                  <span className="text-sm font-medium" style={{color: 'var(--text)'}}>Yahoo Mail</span>
                </button>
                
                <button
                  onClick={() => openEmailService('apple', listing.seller.email)}
                  className="flex items-center p-3 rounded-lg transition-colors hover:opacity-80"
                  style={{
                    border: '1px solid var(--border)',
                    background: 'var(--bg)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = 'var(--accent)';
                    e.target.style.boxShadow = '0 4px 12px var(--accent-glow)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = 'var(--border)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <i className="fas fa-envelope mr-2" style={{color: 'var(--accent)'}}></i>
                  <span className="text-sm font-medium" style={{color: 'var(--text)'}}>Apple Mail</span>
                </button>
              </div>
            </div>
          </div>
        )}

      {/* AI Report Modal */}
      {showAIReport && aiReport && (
        <AIReport
          aiReport={aiReport}
          onClose={() => setShowAIReport(false)}
          onUsePrice={(price) => {
            // Handle price usage if needed
            console.log('Use price:', price);
          }}
        />
      )}

      {/* Image Zoom Modal */}
      {showImageModal && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4" onClick={() => setShowImageModal(false)}>
          <div className="relative max-w-7xl max-h-[90vh] w-full h-full flex items-center justify-center">
            {/* Close button */}
            <button
              onClick={() => setShowImageModal(false)}
              className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-colors"
            >
              <i className="fas fa-times text-xl"></i>
            </button>

            {/* Zoom control button */}
            <button
              onClick={() => {
                if (isZoomed) {
                  setIsZoomed(false);
                  setZoomOffset({ x: 0, y: 0 });
                } else {
                  setIsZoomed(true);
                  setZoomOffset({ x: 0, y: 0 });
                }
              }}
              className="absolute top-4 right-16 z-10 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-colors"
            >
              <i className={`fas ${isZoomed ? 'fa-search-minus' : 'fa-search-plus'} text-xl`}></i>
            </button>

            {/* Navigation arrows */}
            {allImages.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedImageIndex(
                      selectedImageIndex === 0 ? allImages.length - 1 : selectedImageIndex - 1
                    );
                  }}
                  className="absolute left-4 z-10 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-colors"
                >
                  <i className="fas fa-chevron-left text-xl"></i>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedImageIndex(
                      selectedImageIndex === allImages.length - 1 ? 0 : selectedImageIndex + 1
                    );
                  }}
                  className="absolute right-4 z-10 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-colors"
                >
                  <i className="fas fa-chevron-right text-xl"></i>
                </button>
              </>
            )}

            {/* Main image */}
            <div 
              className="relative w-full h-full flex items-center justify-center overflow-hidden" 
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => {
                if (isZoomed) {
                  setIsDragging(true);
                  setDragStart({ x: e.clientX - zoomOffset.x, y: e.clientY - zoomOffset.y });
                }
              }}
              onMouseMove={(e) => {
                if (isDragging && isZoomed) {
                  setZoomOffset({
                    x: e.clientX - dragStart.x,
                    y: e.clientY - dragStart.y
                  });
                }
              }}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
            >
              <img
                src={allImages[selectedImageIndex]}
                alt={`${listing.brand} ${listing.model} - Zoomed View`}
                className={`rounded-lg shadow-2xl transition-all duration-300 ${
                  isZoomed ? 'cursor-grab' : 'cursor-zoom-in'
                } ${isDragging ? 'cursor-grabbing' : ''}`}
                style={{
                  maxWidth: isZoomed ? 'none' : '100%',
                  maxHeight: isZoomed ? 'none' : '100%',
                  width: isZoomed ? '250%' : 'auto',
                  height: isZoomed ? '250%' : 'auto',
                  objectFit: 'contain',
                  transform: isZoomed ? `translate(${zoomOffset.x}px, ${zoomOffset.y}px)` : 'none'
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (isZoomed) {
                    setIsZoomed(false);
                    setZoomOffset({ x: 0, y: 0 });
                  } else {
                    setIsZoomed(true);
                    setZoomOffset({ x: 0, y: 0 });
                  }
                }}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/1200x800/374151/9ca3af?text=No+Image';
                }}
              />
              
              {/* Zoom indicator */}
              {isZoomed && (
                <div className="absolute top-4 left-4 bg-black/50 text-white px-3 py-2 rounded-lg text-sm">
                  <i className="fas fa-search-plus mr-2"></i>
                  Zoomed 2.5x - Drag to pan
                </div>
              )}

              {/* Instructions */}
              {!isZoomed && (
                <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-lg text-sm">
                  <i className="fas fa-mouse mr-2"></i>
                  Double-click to zoom in • Drag to pan when zoomed
                </div>
              )}
            </div>

            {/* Image counter */}
            {allImages.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-full text-sm">
                {selectedImageIndex + 1} / {allImages.length}
              </div>
            )}

            {/* Thumbnail strip */}
            {allImages.length > 1 && (
              <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 flex gap-2 max-w-full overflow-x-auto px-4">
                {allImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedImageIndex(index);
                    }}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                      selectedImageIndex === index ? 'ring-2' : ''
                    }`}
                    style={{
                      borderColor: selectedImageIndex === index ? 'var(--accent)' : 'rgba(255, 255, 255, 0.3)',
                      boxShadow: selectedImageIndex === index ? '0 0 0 2px var(--accent-glow)' : 'none'
                    }}
                  >
                    <img
                      src={image}
                      alt={`${listing.brand} ${listing.model} ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/100x100/374151/9ca3af?text=No+Image';
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ListingDetails;