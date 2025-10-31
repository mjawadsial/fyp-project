import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { mockAPI } from '../data/mockData';
import { formatPrice, formatPriceLac } from '../utils/currency';
import { getPriceLabel, getConfidenceLabel } from '../utils/priceAnalysis';
import { useAuth } from '../contexts/AuthContext';
import { updateContactInfo, updateProfile } from '../services/userService';
import ReviewsList from '../components/ReviewsList';
import StarRating from '../components/StarRating';
import ImageValidationAlert from '../components/ImageValidationAlert';
import { useImageValidation } from '../hooks/useImageValidation';

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, isAuthenticated, token, loading: authLoading } = useAuth();
  
  // Image validation hook
  const { 
    validating, 
    validationResults, 
    validateImage, 
    clearResults 
  } = useImageValidation();
  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem('profileActiveTab');
    return saved || 'listings';
  });
  const [activeListingsTab, setActiveListingsTab] = useState(() => {
    const saved = localStorage.getItem('profileListingsTab');
    return saved || 'active';
  });
  const [user, setUser] = useState(null);
  const [userListings, setUserListings] = useState([]);
  const [activeListings, setActiveListings] = useState([]);
  const [unlistedListings, setUnlistedListings] = useState([]);
  const [soldListings, setSoldListings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('spam');
  const [reportDescription, setReportDescription] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);
  const avatarInputRef = React.useRef(null);

  // Contact info editing states
  const [editingContact, setEditingContact] = useState(false);
  const [contactFormData, setContactFormData] = useState({
    email: '',
    phone: '',
    location: {
      city: '',
      country: 'Pakistan'
    },
    emailPublic: false,
    phonePublic: false,
    bio: ''
  });
  const [updatingContact, setUpdatingContact] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);

  // Check if viewing own profile
  const isOwnProfile = isAuthenticated && currentUser && currentUser._id === id;

  useEffect(() => {
    const loadProfileData = async () => {
      try {
        setLoading(true);
        
        // Wait for AuthContext to finish loading if we're authenticated
        if (isAuthenticated && !currentUser) {
          console.log('Waiting for AuthContext to load user data...');
          return; // Exit early, this useEffect will run again when currentUser is available
        }

        console.log('Profile data loading:', { id, currentUser: currentUser?._id, isAuthenticated, token: !!token });

        // If viewing own profile, use current user data
        if (id === currentUser?._id || !id) {
          if (!currentUser) {
            console.error('Current user not available');
            setLoading(false);
            return;
          }
          
          setUser(currentUser);
          
          // Fetch user's actual listings from API
          try {
            const response = await fetch(`http://localhost:5000/api/listings/my/listings`, {
              headers: {
                'Authorization': `Bearer ${token}`
              }
            });
            
            if (response.ok) {
              const data = await response.json();
              const userListings = data.data.listings || [];
              console.log('Fetched user listings:', userListings.length);
              setUserListings(userListings);
              
              // Categorize listings by status
              setActiveListings(userListings.filter(listing => listing.status === 'active'));
              setUnlistedListings(userListings.filter(listing => listing.status === 'unlisted'));
              setSoldListings(userListings.filter(listing => listing.status === 'sold'));
            } else {
              const errorData = await response.json().catch(() => ({}));
              console.error('Failed to fetch user listings:', response.status, errorData);
              setUserListings([]);
              setActiveListings([]);
              setUnlistedListings([]);
              setSoldListings([]);
            }
          } catch (error) {
            console.error('Error fetching user listings:', error);
            setUserListings([]);
            setActiveListings([]);
            setUnlistedListings([]);
            setSoldListings([]);
          }

          // Fetch user's reviews
          try {
            const reviewsResponse = await fetch(`http://localhost:5000/api/users/${currentUser._id}/reviews`);
            if (reviewsResponse.ok) {
              const reviewsData = await reviewsResponse.json();
              console.log('Fetched user reviews:', reviewsData.data.reviews?.length || 0);
              setReviews(reviewsData.data.reviews || []);
              
              // Update user stats with real review data
              setUser(prev => ({
                ...prev,
                stats: {
                  ...prev.stats,
                  averageRating: reviewsData.data.averageRating || 0,
                  totalReviews: reviewsData.data.totalReviews || 0
                }
              }));
            } else {
              const errorData = await reviewsResponse.json().catch(() => ({}));
              console.error('Failed to fetch user reviews:', reviewsResponse.status, errorData);
              setReviews([]);
            }
          } catch (error) {
            console.error('Error fetching user reviews:', error);
            setReviews([]);
          }
        } else {
          // Fetch other user's profile from API
          try {
            const response = await fetch(`http://localhost:5000/api/users/${id}`);
            if (response.ok) {
              const data = await response.json();
              setUser(data.data.user);
            } else {
              // Fallback to mock data if user not found
              const mockUser = mockAPI.getUserById(id);
              setUser(mockUser);
            }
          } catch (error) {
            console.error('Error fetching user profile:', error);
            // Fallback to mock data
            const mockUser = mockAPI.getUserById(id);
            setUser(mockUser);
          }

          // Fetch other user's listings
          try {
            const response = await fetch(`http://localhost:5000/api/listings/user/${id}`);
            if (response.ok) {
              const data = await response.json();
              // Filter out unlisted listings for other users
              const userListings = (data.data.listings || []).filter(listing => listing.status !== 'unlisted');
              setUserListings(userListings);
              setActiveListings(userListings.filter(listing => listing.status === 'active'));
              setUnlistedListings([]); // Other users cannot see unlisted listings
              setSoldListings(userListings.filter(listing => listing.status === 'sold'));
            } else {
              console.error('Failed to fetch user listings');
              setUserListings([]);
              setActiveListings([]);
              setUnlistedListings([]);
              setSoldListings([]);
            }
          } catch (error) {
            console.error('Error fetching user listings:', error);
            setUserListings([]);
            setActiveListings([]);
            setUnlistedListings([]);
            setSoldListings([]);
          }

          // Fetch other user's reviews
          try {
            const reviewsResponse = await fetch(`http://localhost:5000/api/users/${id}/reviews`);
            if (reviewsResponse.ok) {
              const reviewsData = await reviewsResponse.json();
              setReviews(reviewsData.data.reviews || []);
              setUser(prev => ({
                ...prev,
                stats: {
                  ...prev.stats,
                  averageRating: reviewsData.data.averageRating || 0,
                  totalReviews: reviewsData.data.totalReviews || 0
                }
              }));
            } else {
              console.error('Failed to fetch user reviews');
              setReviews([]);
            }
          } catch (error) {
            console.error('Error fetching user reviews:', error);
            setReviews([]);
          }
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Failed to load user data:', error);
        setLoading(false);
      }
    };

    loadProfileData();
  }, [id, currentUser, token, isAuthenticated]);

  // Initialize contact form data when user changes
  useEffect(() => {
    if (user && isOwnProfile) {
      setContactFormData({
        email: user.email || '',
        phone: user.phone || '',
        location: {
          city: user.location?.city || '',
          country: user.location?.country || 'Pakistan'
        },
        emailPublic: user.contactPrivacy?.emailPublic || false,
        phonePublic: user.contactPrivacy?.phonePublic || false,
        bio: user.bio || ''
      });
    }
  }, [user, isOwnProfile]);

  // Switch to active tab if viewing other user's profile and on unlisted tab
  useEffect(() => {
    // Only switch away from unlisted tab if viewing someone else's profile
    // Don't run while auth is loading
    if (!authLoading && !isOwnProfile && activeListingsTab === 'unlisted') {
      setActiveListingsTab('active');
    }
  }, [authLoading, isOwnProfile, activeListingsTab]);

  // Save active tab to localStorage
  useEffect(() => {
    localStorage.setItem('profileActiveTab', activeTab);
  }, [activeTab]);

  // Save listings tab to localStorage
  useEffect(() => {
    localStorage.setItem('profileListingsTab', activeListingsTab);
  }, [activeListingsTab]);

  // Contact info handlers
  const handleContactChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setContactFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setContactFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleUpdateContact = async () => {
    setUpdatingContact(true);
    try {
      // Update contact (email/privacy) and profile (phone/bio/location) separately
      const [contactResp, profileResp] = await Promise.all([
        updateContactInfo({
          email: contactFormData.email,
          phone: contactFormData.phone, // also accepted by contact endpoint
          location: contactFormData.location,
          emailPublic: contactFormData.emailPublic,
          phonePublic: contactFormData.phonePublic
        }, token),
        updateProfile({
          phone: contactFormData.phone,
          bio: contactFormData.bio,
          location: contactFormData.location
        }, token)
      ]);
      if ((contactResp && contactResp.success) || (profileResp && profileResp.success)) {
      setUser(prev => ({
        ...prev,
        email: contactFormData.email,
        phone: contactFormData.phone,
        location: contactFormData.location,
        bio: contactFormData.bio,
        contactPrivacy: {
          emailPublic: contactFormData.emailPublic,
          phonePublic: contactFormData.phonePublic
        }
      }));
      setEditingContact(false);
      alert('Contact information updated successfully!');
      } else {
        alert('Failed to update profile information');
      }
    } catch (error) {
      console.error('Error updating contact info:', error);
      alert('An error occurred while updating profile information');
    } finally {
      setUpdatingContact(false);
    }
  };

  // Avatar upload handler
  const handleAvatarUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    // Validate image for NSFW content
    console.log('Validating avatar image...', file.name);
    const validationResult = await validateImage(file, 'profile');
    console.log('Validation result:', validationResult);
    
    if (!validationResult.isValid || (validationResult.safetyCheck && !validationResult.safetyCheck.isSafe)) {
      console.log('Image validation failed:', validationResult);
      const reasons = validationResult.safetyCheck ? validationResult.safetyCheck.reasons : ['Image validation failed'];
      alert(`Image validation failed: ${reasons.join(', ')}`);
      event.target.value = ''; // Clear the input
      return;
    }
    
    if (validationResult && validationResult.safetyCheck && validationResult.safetyCheck.warnings && validationResult.safetyCheck.warnings.length > 0) {
      console.log('Image validation warnings:', validationResult.safetyCheck.warnings);
    }

    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await fetch('http://localhost:5000/api/users/avatar', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUser(prev => ({ ...prev, avatar: data.data.avatar }));
          alert('Avatar updated successfully!');
        } else {
          alert(data.message || 'Failed to update avatar');
        }
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to update avatar');
      }
    } catch (error) {
      console.error('Error uploading avatar:', error);
      alert('An error occurred while uploading avatar');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Handle phone contact
  const handlePhoneClick = async (phoneNumber) => {
    try {
      // Try to copy to clipboard (works on HTTPS or localhost)
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(phoneNumber);
        alert('Phone number copied to clipboard!');
      } else {
        // Fallback for non-secure contexts
        const textArea = document.createElement('textarea');
        textArea.value = phoneNumber;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert('Phone number copied to clipboard!');
      }
    } catch (error) {
      console.error('Error copying phone number:', error);
      // Fallback: just show modal
      setShowEmailModal(true);
    }
  };

  // Handle email contact
  const handleEmailClick = async (email) => {
    try {
      // Try to copy to clipboard (works on HTTPS or localhost)
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
        alert('Email copied to clipboard!');
      } else {
        // Fallback for non-secure contexts
        const textArea = document.createElement('textarea');
        textArea.value = email;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert('Email copied to clipboard!');
      }
    } catch (error) {
      console.error('Error copying email:', error);
      // Fallback: just show modal
      setShowEmailModal(true);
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

  // Handle WhatsApp contact
  const handleWhatsAppClick = (phoneNumber) => {
    try {
      // Remove any non-numeric characters and ensure it starts with country code
      let cleanNumber = phoneNumber.replace(/\D/g, '');
      
      // If number doesn't start with country code, assume it's Pakistani (+92)
      if (!cleanNumber.startsWith('92')) {
        if (cleanNumber.startsWith('0')) {
          // Remove leading 0 and add 92
          cleanNumber = '92' + cleanNumber.substring(1);
      } else {
          // Add 92 prefix
          cleanNumber = '92' + cleanNumber;
        }
      }
      
      // Open WhatsApp with the phone number
      const whatsappUrl = `https://wa.me/${cleanNumber}`;
      window.open(whatsappUrl, '_blank');
    } catch (error) {
      console.error('Error opening WhatsApp:', error);
      alert('Unable to open WhatsApp. Please try again.');
    }
  };

  // Listing management handlers
  const handleEditListing = (listingId) => {
    // Navigate to edit page using React Router
    navigate(`/listings/${listingId}/edit`);
  };

  const handleDeleteListing = async (listingId) => {
    if (!window.confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/listings/${listingId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        // Remove from local state - use _id instead of id
        setUserListings(prev => prev.filter(listing => listing._id !== listingId));
        setActiveListings(prev => prev.filter(listing => listing._id !== listingId));
        setUnlistedListings(prev => prev.filter(listing => listing._id !== listingId));
        setSoldListings(prev => prev.filter(listing => listing._id !== listingId));
        alert('Listing deleted successfully!');
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to delete listing');
      }
    } catch (error) {
      console.error('Error deleting listing:', error);
      alert('An error occurred while deleting the listing');
    }
  };

  const handleToggleVisibility = async (listingId, newStatus) => {
    try {
      console.log('Updating listing status:', { listingId, newStatus });
      
      const response = await fetch(`http://localhost:5000/api/listings/${listingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      console.log('Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Success response:', data);
        
        // Update local state
        setUserListings(prev => prev.map(listing => 
          listing._id === listingId ? { ...listing, status: newStatus } : listing
        ));
        
        // Update categorized lists
        if (newStatus === 'active') {
          const listing = userListings.find(l => l._id === listingId);
          setActiveListings(prev => [...prev, listing]);
          setUnlistedListings(prev => prev.filter(l => l._id !== listingId));
        } else if (newStatus === 'unlisted') {
          const listing = userListings.find(l => l._id === listingId);
          setUnlistedListings(prev => [...prev, listing]);
          setActiveListings(prev => prev.filter(l => l._id !== listingId));
        }
        
        alert(`Listing ${newStatus === 'active' ? 'published' : 'unlisted'} successfully!`);
      } else {
        const errorData = await response.json();
        console.error('Failed to update listing:', errorData);
        alert(errorData.message || 'Failed to update listing status');
      }
    } catch (error) {
      console.error('Error updating listing status:', error);
      alert('An error occurred while updating the listing');
    }
  };

  const handleMarkAsSold = async (listingId) => {
    if (!window.confirm('Are you sure you want to mark this listing as sold?')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/listings/${listingId}/mark-sold`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        // Update local state
        setUserListings(prev => prev.map(listing => 
          listing._id === listingId ? { ...listing, status: 'sold' } : listing
        ));
        
        // Move from active/unlisted to sold
        setSoldListings(prev => [...prev, userListings.find(l => l._id === listingId)]);
        setActiveListings(prev => prev.filter(l => l._id !== listingId));
        setUnlistedListings(prev => prev.filter(l => l._id !== listingId));
        
        alert('Listing marked as sold successfully!');
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to mark listing as sold');
      }
    } catch (error) {
      console.error('Error marking listing as sold:', error);
      alert('An error occurred while marking listing as sold');
    }
  };

  const tabs = [
    { id: 'listings', label: 'All Listings', icon: 'fas fa-car' },
    { id: 'reviews', label: 'Reviews & Ratings', icon: 'fas fa-award' }
  ];

  const listingTabs = [
    { id: 'active', label: 'Active', count: activeListings.length },
    { id: 'unlisted', label: 'Unlisted', count: unlistedListings.length },
    { id: 'sold', label: 'Sold', count: soldListings.length }
  ];

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
        color: 'var(--text)'
      }}>
        <div className="text-center">
          <div 
            className="animate-spin rounded-full h-12 w-12 mx-auto mb-4"
            style={{
              border: '3px solid rgba(168, 255, 90, 0.2)',
              borderTopColor: '#A8FF5A',
              borderRightColor: '#A8FF5A',
              boxShadow: '0 0 20px rgba(168, 255, 90, 0.4)'
            }}
          ></div>
          <p style={{ color: 'var(--subtext)' }}>
            {authLoading ? 'Loading authentication...' : 'Loading profile...'}
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
        color: 'var(--text)'
      }}>
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4" style={{ color: 'var(--text)' }}>User Not Found</h1>
          <p style={{ color: 'var(--subtext)' }}>The user you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
      color: 'var(--text)'
    }}>
      <div className="container mx-auto px-4 py-8">
        {/* Image Validation Alerts */}
        {Object.values(validationResults).map((result, index) => (
          result && !result.safetyCheck.isSafe && (
            <ImageValidationAlert
              key={index}
              validationResult={result}
              onDismiss={() => clearResults()}
              showDetails={true}
            />
          )
        ))}

        {/* Validation Loading Indicator */}
        {validating && (
          <div className="bg-blue-900/20 border border-blue-500 text-blue-400 px-4 py-3 rounded-xl mb-6 text-center">
            <i className="fas fa-spinner fa-spin mr-2"></i>
            Validating image...
          </div>
        )}

        {/* Back Button */}
        <div className="mb-6">
          <Link 
            to="/marketplace" 
            className="inline-flex items-center text-[#A8FF5A] hover:text-[#C6FF7F] transition-colors"
          >
            <i className="fas fa-arrow-left mr-2"></i>
            Back to Marketplace
          </Link>
        </div>

        {/* Profile Header */}
        <div className="card-modern p-8 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Details Card */}
            <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 rounded-xl border border-gray-600/30 p-6">
              <div className="flex items-center gap-5 mb-4">
                <div className="relative group w-20 h-20 flex-shrink-0">
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 cursor-pointer">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <i className="fas fa-user text-3xl text-gray-400"></i>
                      </div>
                    )}
                  </div>
                  {isOwnProfile && (
                    <button
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={uploadingAvatar}
                      className="absolute bottom-0 right-0 bg-blue-600 text-white rounded-full p-1.5 hover:bg-blue-700 transition-all duration-200 opacity-0 group-hover:opacity-100 disabled:opacity-50 shadow-lg"
                      title="Change avatar"
                    >
                      {uploadingAvatar ? (
                        <i className="fas fa-spinner fa-spin"></i>
                      ) : (
                        <i className="fas fa-camera"></i>
                      )}
                    </button>
                  )}
                  <input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-white">{user.name}</h1>
                    {isOwnProfile && (
                      <button
                        onClick={() => setEditingContact(true)}
                        className="inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg bg-gray-800/60 border border-gray-700 text-white hover:bg-gray-700 transition-colors"
                      >
                        <i className="fas fa-pencil-alt"></i>
                        Edit
                      </button>
                    )}
                  </div>
                  <p className="text-white/90 mt-1">
                    {user.location?.city && user.location?.country ? `${user.location.city}, ${user.location.country}` : 'Location not specified'}
                  </p>
                </div>
              </div>
              <div className="divide-y divide-gray-600/40 text-sm">
                <div className="py-2 flex items-center gap-3">
                  <i className="fas fa-id-card text-[#A8FF5A]"></i>
                  <span className="text-white/70 w-28">Name</span>
                  <span className="text-white/95">{user.name}</span>
                </div>
                <div className="py-2 flex items-center gap-3">
                  <i className="fas fa-envelope text-[#A8FF5A]"></i>
                  <span className="text-white/70 w-28">Email</span>
                  <span className="text-white/95">
                    {isOwnProfile || user.contactPrivacy?.emailPublic ? (user.email || 'Not set') : 'Hidden'}
                  </span>
                </div>
                <div className="py-2 flex items-center gap-3">
                  <i className="fas fa-phone text-[#A8FF5A]"></i>
                  <span className="text-white/70 w-28">Phone</span>
                  <span className="text-white/95">
                    {isOwnProfile || user.contactPrivacy?.phonePublic ? (user.phone || 'Not set') : 'Hidden'}
                  </span>
                </div>
                <div className="py-2 flex items-center gap-3">
                  <i className="fas fa-map-marker-alt text-[#A8FF5A]"></i>
                  <span className="text-white/70 w-28">Location</span>
                  <span className="text-white/95">{user.location?.city ? `${user.location.city}, ${user.location?.country || ''}` : 'Not set'}</span>
                </div>
                <div className="py-2 flex items-start gap-3">
                  <i className="fas fa-info-circle text-[#A8FF5A] mt-0.5"></i>
                  <span className="text-white/70 w-28">Bio</span>
                  <span className="text-white/95">{user.bio || 'No bio provided'}</span>
                </div>
                <div className="py-2 flex items-center gap-3">
                  <i className="fas fa-badge-check text-[#A8FF5A]"></i>
                  <span className="text-white/70 w-28">Verified</span>
                  <span className={`px-2 py-0.5 text-xs rounded-full border ${user.isVerified ? 'bg-green-900/30 text-green-300 border-green-600/30' : 'bg-yellow-900/30 text-yellow-300 border-yellow-600/30'}`}>
                    {user.isVerified ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>

            {/* Stats Card */}
            <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 rounded-xl border border-gray-600/30 p-6">
              <h2 className="text-lg font-semibold text-white mb-3">Profile Stats</h2>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-white/70">Listings</span>
                  <span className="text-white font-semibold">{activeListings.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/70">Ratings</span>
                  <span className="text-white font-semibold">{user.stats?.averageRating || user.rating || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/70">Reviews</span>
                  <span className="text-white font-semibold">{user.stats?.totalReviews || user.totalReviews || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/70">Joined</span>
                  <span className="text-white font-semibold">{user.createdAt ? new Date(user.createdAt).getFullYear() : '2025'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="card-modern p-6">
          <div className="flex flex-wrap border-b border-gray-600 mb-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-6 py-3 text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'text-[#A8FF5A] border-b-2 border-[#A8FF5A]'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <i className={`${tab.icon} mr-2`}></i>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="min-h-[400px]">
            {activeTab === 'listings' && (
              <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                    <h2 className="text-2xl font-bold text-white">All Listings</h2>
                          {isOwnProfile && (
                      <p className="text-sm text-white mt-1">
                        You can edit: title, city, description, price, and reason for price difference
                      </p>
                          )}
                        </div>
                  <div className="text-sm text-white">
                    {userListings.length} cars listed
                      </div>
                    </div>

                {/* Listing Tabs */}
                <div className="flex space-x-1 bg-gray-800 rounded-lg p-1">
                  {listingTabs
                    .filter(tab => isOwnProfile || tab.id !== 'unlisted')
                    .map((tab) => (
                        <button
                      key={tab.id}
                      onClick={() => setActiveListingsTab(tab.id)}
                      className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                        activeListingsTab === tab.id
                          ? 'bg-[#A8FF5A] text-black shadow-sm'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {tab.label} {tab.count}
                        </button>
                  ))}
                      </div>

                {/* Listings Grid */}
                {activeListingsTab === 'active' && activeListings.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {activeListings.map((listing) => {
                      const priceLabel = getPriceLabel(listing.askingPrice, listing.aiPriceRange);
                      const confidenceLabel = getConfidenceLabel(listing.aiConfidence, listing.aiPriceRange);

                      return (
                        <div key={listing._id} className="card-modern-hover overflow-hidden relative group">

                          <Link to={`/listings/${listing._id}`} className="block">
                            {/* Car Image */}
                            <div className="relative h-48 bg-gray-700">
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
                                  if (listing.images?.dashboard) {
                                    return listing.images.dashboard;
                                  }
                                  return null;
                                };
                                
                                const firstImage = getFirstImage();
                                
                                return firstImage ? (
                                  <img
                                    src={firstImage}
                                    alt={`${listing.brand} ${listing.model}`}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.src = 'https://via.placeholder.com/400x300/374151/9ca3af?text=Car+Image';
                                    }}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-gray-700">
                                    <div className="text-center text-gray-400">
                                      <i className="fas fa-car text-4xl mb-2"></i>
                                      <p className="text-sm">No Image</p>
                                    </div>
                                  </div>
                                );
                              })()}
                              <div className="absolute top-4 right-4 flex flex-col gap-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                  listing.status === 'active' 
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                                    : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                                }`}>
                                  {listing.status === 'active' ? 'Public' : 'Unlisted'}
                                </span>
                                {priceLabel && (
                                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                    priceLabel.color === 'green' ? 'bg-green-300 text-gray-900' :
                                    priceLabel.color === 'yellow' ? 'bg-yellow-400 text-gray-900' : 
                                    priceLabel.color === 'gray' ? 'bg-gray-400 text-gray-900' : 'bg-red-400 text-gray-900'
                                  }`}>
                                    {priceLabel.label}
                                  </span>
                                )}
                                {confidenceLabel && (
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

                            {/* Car Details */}
                            <div className="p-6">
                              <h3 className="text-lg font-semibold text-white mb-2">
                                {listing.title || `${listing.brand} ${listing.model} ${listing.year}`}
                              </h3>
                              <p className="text-gray-300 text-sm mb-4">
                                {listing.location?.city && listing.location?.country 
                                  ? `${listing.location.city}, ${listing.location.country}`
                                  : 'Location not specified'
                                }
                              </p>
                              
                              <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-400">Mileage:</span>
                                  <span className="text-white font-medium">{listing.mileage?.toLocaleString()} km</span>
                      </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-400">Fuel:</span>
                                  <span className="text-white font-medium">{listing.fuelType}</span>
                        </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-400">Transmission:</span>
                                  <span className="text-white font-medium">{listing.transmission}</span>
                      </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-400">Year:</span>
                                  <span className="text-white font-medium">{listing.year}</span>
                    </div>
                      </div>

                              <div className="flex items-center justify-between">
                      <div>
                                  <div className="text-2xl font-bold text-[#A8FF5A]">
                                    {formatPriceLac(listing.askingPrice)}
                        </div>
                                  {listing.aiPriceRange && listing.aiPriceRange.min && listing.aiPriceRange.max && !isNaN(listing.aiPriceRange.min) && !isNaN(listing.aiPriceRange.max) && (
                                    <div className="text-sm text-gray-300">
                                      AI Range: {formatPriceLac(listing.aiPriceRange.min)} - {formatPriceLac(listing.aiPriceRange.max)}
                      </div>
                                  )}
                    </div>
                                <button className="btn-primary text-sm rounded-lg px-4 py-2">
                                  Details
                            </button>
                        </div>

                        {/* Management Actions - Only show for own profile */}
                        {isOwnProfile && (
                          <div className="flex justify-center gap-3 mt-4 pt-4 border-t border-gray-600">
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                handleEditListing(listing._id);
                              }}
                              className="p-2 text-white hover:text-[#A8FF5A] transition-colors"
                              title="Edit Listing"
                            >
                              <i className="fas fa-edit text-sm"></i>
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                handleDeleteListing(listing._id);
                              }}
                              className="p-2 text-white hover:text-red-400 transition-colors"
                              title="Delete Listing"
                            >
                              <i className="fas fa-trash text-sm"></i>
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                handleToggleVisibility(listing._id, listing.status === 'active' ? 'unlisted' : 'active');
                              }}
                              className="p-2 text-white hover:text-[#A8FF5A] transition-colors"
                              title={listing.status === 'active' ? 'Unlist' : 'Publish'}
                            >
                              <i className={`fas ${listing.status === 'active' ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                handleMarkAsSold(listing._id);
                              }}
                              className="p-2 text-white hover:text-[#A8FF5A] transition-colors"
                              title="Mark as Sold"
                            >
                              <i className="fas fa-check text-sm"></i>
                            </button>
                          </div>
                        )}
                      </div>
                          </Link>
                    </div>
                      );
                    })}
                  </div>
                )}

                {activeListingsTab === 'unlisted' && unlistedListings.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {unlistedListings.map((listing) => {
                      const priceLabel = getPriceLabel(listing.askingPrice, listing.aiPriceRange);
                      const confidenceLabel = getConfidenceLabel(listing.aiConfidence, listing.aiPriceRange);

                      return (
                        <div key={listing._id} className="card-modern-hover overflow-hidden relative group">
                          <Link to={`/listings/${listing._id}`} className="block">
                            {/* Car Image */}
                            <div className="relative h-48 bg-gray-700">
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
                                  if (listing.images?.dashboard) {
                                    return listing.images.dashboard;
                                  }
                                  return null;
                                };
                                
                                const firstImage = getFirstImage();
                                
                                return firstImage ? (
                                  <img
                                    src={firstImage}
                                    alt={`${listing.brand} ${listing.model}`}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.src = 'https://via.placeholder.com/400x300/374151/9ca3af?text=Car+Image';
                                    }}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-gray-700">
                                    <div className="text-center text-gray-400">
                                      <i className="fas fa-car text-4xl mb-2"></i>
                                      <p className="text-sm">No Image</p>
                                    </div>
                                  </div>
                                );
                              })()}
                              <div className="absolute top-4 right-4 flex flex-col gap-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                  listing.status === 'active' 
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                                    : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                                }`}>
                                  {listing.status === 'active' ? 'Public' : 'Unlisted'}
                                </span>
                                {priceLabel && (
                                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                    priceLabel.color === 'green' ? 'bg-green-300 text-gray-900' :
                                    priceLabel.color === 'yellow' ? 'bg-yellow-400 text-gray-900' : 
                                    priceLabel.color === 'gray' ? 'bg-gray-400 text-gray-900' : 'bg-red-400 text-gray-900'
                                  }`}>
                                    {priceLabel.label}
                                  </span>
                                )}
                                {confidenceLabel && (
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

                            {/* Car Details */}
                            <div className="p-6">
                              <h3 className="text-lg font-semibold text-white mb-2">
                                {listing.title || `${listing.brand} ${listing.model} ${listing.year}`}
                              </h3>
                              <p className="text-gray-300 text-sm mb-4">
                                {listing.location?.city && listing.location?.country 
                                  ? `${listing.location.city}, ${listing.location.country}`
                                  : 'Location not specified'
                                }
                              </p>
                              
                              <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-400">Mileage:</span>
                                  <span className="text-white font-medium">{listing.mileage?.toLocaleString()} km</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-400">Fuel:</span>
                                  <span className="text-white font-medium">{listing.fuelType}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-400">Transmission:</span>
                                  <span className="text-white font-medium">{listing.transmission}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-400">Year:</span>
                                  <span className="text-white font-medium">{listing.year}</span>
                                </div>
                              </div>

                                                             <div className="flex items-center justify-between">
                                 <div>
                                   <div className="text-2xl font-bold text-[#A8FF5A]">
                                     {formatPriceLac(listing.askingPrice)}
                                   </div>
                                   {listing.aiPriceRange && listing.aiPriceRange.min && listing.aiPriceRange.max && !isNaN(listing.aiPriceRange.min) && !isNaN(listing.aiPriceRange.max) && (
                                     <div className="text-sm text-gray-300">
                                       AI Range: {formatPriceLac(listing.aiPriceRange.min)} - {formatPriceLac(listing.aiPriceRange.max)}
                                     </div>
                                   )}
                                 </div>
                                 <button className="btn-primary text-sm rounded-lg px-4 py-2">
                                   Details
                                 </button>
                               </div>

                               {/* Management Actions - Only show for own profile */}
                               {isOwnProfile && (
                                 <div className="flex justify-center gap-3 mt-4 pt-4 border-t border-gray-600">
                                   <button
                                     onClick={(e) => {
                                       e.preventDefault();
                                       handleEditListing(listing._id);
                                     }}
                                     className="p-2 text-white hover:text-[#A8FF5A] transition-colors"
                                     title="Edit Listing"
                                   >
                                     <i className="fas fa-edit text-sm"></i>
                                   </button>
                                   <button
                                     onClick={(e) => {
                                       e.preventDefault();
                                       handleDeleteListing(listing._id);
                                     }}
                                     className="p-2 text-white hover:text-red-400 transition-colors"
                                     title="Delete Listing"
                                   >
                                     <i className="fas fa-trash text-sm"></i>
                                   </button>
                                   <button
                                     onClick={(e) => {
                                       e.preventDefault();
                                       handleToggleVisibility(listing._id, listing.status === 'active' ? 'unlisted' : 'active');
                                     }}
                                     className="p-2 text-white hover:text-[#A8FF5A] transition-colors"
                                     title={listing.status === 'active' ? 'Unlist' : 'Publish'}
                                   >
                                     <i className={`fas ${listing.status === 'active' ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                                   </button>
                                   <button
                                     onClick={(e) => {
                                       e.preventDefault();
                                       handleMarkAsSold(listing._id);
                                     }}
                                     className="p-2 text-white hover:text-[#A8FF5A] transition-colors"
                                     title="Mark as Sold"
                                   >
                                     <i className="fas fa-check text-sm"></i>
                                   </button>
                                 </div>
                               )}
                             </div>
                           </Link>
                         </div>
                       );
                     })}
                   </div>
                 )}

                {activeListingsTab === 'sold' && soldListings.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {soldListings.map((listing) => {
                      const priceLabel = getPriceLabel(listing.askingPrice, listing.aiPriceRange);
                      const confidenceLabel = getConfidenceLabel(listing.aiConfidence, listing.aiPriceRange);

                      return (
                        <div key={listing._id} className="card-modern-hover overflow-hidden relative group">
                          <Link to={`/listings/${listing._id}`} className="block">
                            {/* Car Image */}
                            <div className="relative h-48 bg-gray-700">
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
                                  if (listing.images?.dashboard) {
                                    return listing.images.dashboard;
                                  }
                                  return null;
                                };
                                
                                const firstImage = getFirstImage();
                                
                                return firstImage ? (
                                  <img
                                    src={firstImage}
                                    alt={`${listing.brand} ${listing.model}`}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.src = 'https://via.placeholder.com/400x300/374151/9ca3af?text=Car+Image';
                                    }}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-gray-700">
                                    <div className="text-center text-gray-400">
                                      <i className="fas fa-car text-4xl mb-2"></i>
                                      <p className="text-sm">No Image</p>
                                    </div>
                                  </div>
                                );
                              })()}
                              <div className="absolute top-4 right-4 flex flex-col gap-2">
                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                                  Sold
                                </span>
                                {priceLabel && (
                                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                    priceLabel.color === 'green' ? 'bg-green-300 text-gray-900' :
                                    priceLabel.color === 'yellow' ? 'bg-yellow-400 text-gray-900' : 
                                    priceLabel.color === 'gray' ? 'bg-gray-400 text-gray-900' : 'bg-red-400 text-gray-900'
                                  }`}>
                                    {priceLabel.label}
                                  </span>
                                )}
                                {confidenceLabel && (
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

                            {/* Car Details */}
                            <div className="p-6">
                              <h3 className="text-lg font-semibold text-white mb-2">
                                {listing.title || `${listing.brand} ${listing.model} ${listing.year}`}
                              </h3>
                              <p className="text-gray-300 text-sm mb-4">
                                {listing.location?.city && listing.location?.country 
                                  ? `${listing.location.city}, ${listing.location.country}`
                                  : 'Location not specified'
                                }
                              </p>
                              
                              <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-400">Mileage:</span>
                                  <span className="text-white font-medium">{listing.mileage?.toLocaleString()} km</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-400">Fuel:</span>
                                  <span className="text-white font-medium">{listing.fuelType}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-400">Transmission:</span>
                                  <span className="text-white font-medium">{listing.transmission}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-400">Year:</span>
                                  <span className="text-white font-medium">{listing.year}</span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="text-2xl font-bold text-white">
                                    {formatPriceLac(listing.askingPrice)}
                                  </div>
                                  {listing.aiPriceRange && listing.aiPriceRange.min && listing.aiPriceRange.max && !isNaN(listing.aiPriceRange.min) && !isNaN(listing.aiPriceRange.max) && (
                                    <div className="text-sm text-gray-300">
                                      AI Range: {formatPriceLac(listing.aiPriceRange.min)} - {formatPriceLac(listing.aiPriceRange.max)}
                                    </div>
                                  )}
                                </div>
                                <button className="btn-primary text-sm rounded-lg px-4 py-2">
                                  Details
                                </button>
                              </div>
                            </div>
                        </Link>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Empty states for each tab */}
                {activeListingsTab === 'active' && activeListings.length === 0 && (
                  <div className="text-center py-12">
                      <i className="fas fa-car text-gray-400 text-3xl"></i>
                    <h3 className="text-xl font-semibold text-gray-300 mb-2">No Active Listings</h3>
                    <p className="text-gray-400">This seller hasn't listed any active cars yet.</p>
                  </div>
                )}

                {activeListingsTab === 'unlisted' && unlistedListings.length === 0 && (
                  <div className="text-center py-12">
                    <i className="fas fa-eye-slash text-gray-400 text-3xl"></i>
                    <h3 className="text-xl font-semibold text-gray-300 mb-2">No Unlisted Cars</h3>
                    <p className="text-gray-400">This seller doesn't have any unlisted cars.</p>
                  </div>
                )}

                {activeListingsTab === 'sold' && soldListings.length === 0 && (
                  <div className="text-center py-12">
                    <i className="fas fa-check-circle text-gray-400 text-3xl"></i>
                    <h3 className="text-xl font-semibold text-gray-300 mb-2">No Sold Cars</h3>
                    <p className="text-gray-400">This seller hasn't sold any cars yet.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                    <h2 className="text-2xl font-bold text-white">
                      <i className="fas fa-award text-yellow-400 mr-2"></i>
                      Reviews & Ratings
                    </h2>
                    <p className="text-white mt-1">Customer feedback and ratings</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-center bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl p-4 border border-gray-600/30">
                      <div className="text-3xl font-bold text-white">{user.stats?.averageRating || user.rating || 0}</div>
                      <div className="text-sm text-white">Average Rating</div>
                    </div>
                    <div className="text-center bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl p-4 border border-gray-600/30">
                      <div className="text-3xl font-bold text-white">{user.stats?.totalReviews || user.totalReviews || 0}</div>
                      <div className="text-sm text-white">Total Reviews</div>
                    </div>
                  </div>
                </div>

                {/* Reviews List */}
                <ReviewsList
                  reviews={reviews}
                  averageRating={user.stats?.averageRating || user.rating || 0}
                  totalReviews={user.stats?.totalReviews || user.totalReviews || 0}
                  showHeader={false}
                />
              </div>
            )}
          </div>
        </div>

        {/* Email Modal */}
        {showEmailModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Choose Email Service
                </h3>
              <div className="space-y-3">
                <button
                  onClick={() => openEmailService('gmail', user.email)}
                  className="w-full flex items-center p-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <i className="fab fa-google text-red-500 mr-3"></i>
                  Gmail
                </button>
                <button
                  onClick={() => openEmailService('outlook', user.email)}
                  className="w-full flex items-center p-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <i className="fab fa-microsoft text-blue-500 mr-3"></i>
                  Outlook
                </button>
                <button
                  onClick={() => openEmailService('yahoo', user.email)}
                  className="w-full flex items-center p-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <i className="fab fa-yahoo text-purple-500 mr-3"></i>
                  Yahoo Mail
                </button>
                <button
                  onClick={() => openEmailService('apple', user.email)}
                  className="w-full flex items-center p-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <i className="fas fa-envelope text-gray-500 mr-3"></i>
                  Default Mail App
                </button>
              </div>
              <button
                onClick={() => setShowEmailModal(false)}
                className="w-full mt-4 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Edit Contact Modal */}
        {editingContact && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="card-modern p-6 sm:p-8 max-w-2xl w-full mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Edit Profile Info</h3>
                <button onClick={() => setEditingContact(false)} className="text-gray-500 hover:text-white">
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Name (read-only) */}
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                    <span className="text-xs text-gray-400">Unchangeable</span>
                  </div>
                  <input type="text" value={user.name} disabled className="w-full px-3 py-2 rounded-lg bg-gray-900/60 dark:bg-gray-800 border border-gray-700 text-gray-300 cursor-not-allowed" />
                </div>

                {/* Email (left) */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                    <label className="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
                      <input type="checkbox" name="emailPublic" checked={contactFormData.emailPublic} onChange={handleContactChange} className="rounded border-gray-600" style={{ accentColor: '#A8FF5A' }} />
                      Public
                    </label>
                  </div>
                  <input type="email" name="email" value={contactFormData.email} onChange={handleContactChange} className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-[#A8FF5A] focus:border-[#A8FF5A] bg-gray-900/60 dark:bg-gray-800 text-white" placeholder="name@example.com" />
                </div>

                {/* Phone (right) */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                    <label className="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
                      <input type="checkbox" name="phonePublic" checked={contactFormData.phonePublic} onChange={handleContactChange} className="rounded border-gray-600" style={{ accentColor: '#A8FF5A' }} />
                      Public
                    </label>
                  </div>
                  <input type="tel" name="phone" value={contactFormData.phone} onChange={handleContactChange} className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-[#A8FF5A] focus:border-[#A8FF5A] bg-gray-900/60 dark:bg-gray-800 text-white" placeholder="03xx xxxxxxx" />
                </div>

                {/* City (left) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
                  <input type="text" name="location.city" value={contactFormData.location.city} onChange={handleContactChange} className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-[#A8FF5A] focus:border-[#A8FF5A] bg-gray-900/60 dark:bg-gray-800 text-white" placeholder="City" />
                </div>

                {/* Country (right) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Country</label>
                  <input type="text" name="location.country" value={contactFormData.location.country} onChange={handleContactChange} className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-[#A8FF5A] focus:border-[#A8FF5A] bg-gray-900/60 dark:bg-gray-800 text-white" placeholder="Country" />
                </div>

                {/* Bio */}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
                  <textarea name="bio" rows={3} value={contactFormData.bio} onChange={handleContactChange} className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-[#A8FF5A] focus:border-[#A8FF5A] bg-gray-900/60 dark:bg-gray-800 text-white" placeholder="Tell buyers about yourself..." />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 mt-6">
                <button onClick={() => setEditingContact(false)} className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">Cancel</button>
                <button onClick={handleUpdateContact} disabled={updatingContact} className="flex-1 px-4 py-2 bg-[#A8FF5A] text-black rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">{updatingContact ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </div>
          </div>
        )}

        {/* Report Modal */}
        {showReportModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Report User
                </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Reason
                  </label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    <option value="spam">Spam</option>
                    <option value="inappropriate">Inappropriate Content</option>
                    <option value="fraud">Fraud</option>
                    <option value="harassment">Harassment</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Please provide details about the issue..."
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setShowReportModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                  onClick={() => {
                    // Handle report submission
                    setShowReportModal(false);
                    alert('Report submitted successfully');
                  }}
                  disabled={!reportDescription.trim()}
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submittingReport ? 'Submitting...' : 'Submit Report'}
                  </button>
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
