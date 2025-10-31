import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const EditListing = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');
  
  // Only editable fields
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    color: '',
    askingPrice: '',
    priceReason: '',
    videoLink: '',
    location: {
      city: '',
      country: 'Pakistan',
      coordinates: { lat: 0, lng: 0 }
    }
  });

  const colorOptions = ['White', 'Black', 'Silver', 'Gray', 'Red', 'Blue', 'Green', 'Brown', 'Beige', 'Yellow', 'Orange', 'Custom'];

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/listings/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          const listingData = data.data.listing;
          
          // Check if user owns this listing
          if (listingData.seller._id !== user._id) {
            alert('You are not authorized to edit this listing');
            navigate('/profile');
            return;
          }

          setListing(listingData);
          setFormData({
            title: listingData.title || '',
            description: listingData.description || '',
            color: listingData.color || '',
            askingPrice: listingData.askingPrice || '',
            priceReason: listingData.reasonForPriceDifference || listingData.priceReason || '',
            videoLink: listingData.videoLink || '',
            location: {
              city: listingData.location?.city || '',
              country: listingData.location?.country || 'Pakistan',
              coordinates: listingData.location?.coordinates || { lat: 0, lng: 0 }
            }
          });
        } else {
          alert('Listing not found');
          navigate('/profile');
        }
      } catch (error) {
        console.error('Error fetching listing:', error);
        alert('Error loading listing');
        navigate('/profile');
      } finally {
        setLoading(false);
      }
    };

    // Wait for AuthContext to finish loading
    if (authLoading) {
      return; // Exit early, this useEffect will run again when authLoading is false
    }

    if (token && user) {
      fetchListing();
    } else {
      navigate('/login');
    }
  }, [id, token, user, navigate, authLoading]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'city') {
      setFormData(prev => ({
        ...prev,
        location: {
          ...prev.location,
          city: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    // Basic validation
    if (!formData.title || !formData.description || !formData.askingPrice || !formData.location.city) {
      setError('Please fill in all required fields');
      setSaving(false);
      return;
    }

    if (formData.description.length < 20) {
      setError('Description must be at least 20 characters long');
      setSaving(false);
      return;
    }

    if (parseInt(formData.askingPrice) < 10000) {
      setError('Asking price must be at least 10,000 PKR');
      setSaving(false);
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/listings/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          color: formData.color || undefined,
          askingPrice: parseInt(formData.askingPrice),
          reasonForPriceDifference: formData.priceReason || undefined,
          videoLink: formData.videoLink || undefined,
          location: {
            city: formData.location.city,
            country: formData.location.country,
            coordinates: formData.location.coordinates
          }
        })
      });

      if (response.ok) {
        alert('Listing updated successfully!');
        navigate('/profile');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to update listing');
      }
    } catch (error) {
      console.error('Error updating listing:', error);
      setError('An error occurred while updating the listing');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
        color: 'var(--text)'
      }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--accent)' }}></div>
          <p style={{ color: 'var(--subtext)' }}>
            {authLoading ? 'Loading authentication...' : 'Loading listing...'}
          </p>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
        color: 'var(--text)'
      }}>
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4" style={{ color: 'var(--text)' }}>Listing Not Found</h1>
          <p style={{ color: 'var(--subtext)' }}>The listing you're trying to edit doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8" style={{
      background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
      color: 'var(--text)'
    }}>
      <div className="max-w-3xl mx-auto card-modern p-6 sm:p-8">
        <h2 className="text-3xl font-bold text-gradient mb-4 text-center">
          Edit Car Listing
        </h2>
        <p className="text-center mb-6" style={{ color: 'var(--subtext)' }}>
          Update listing details to provide better insights and information to buyers.
        </p>
        
        <div className="rounded-lg p-4 mb-6 border" style={{
          background: 'var(--surface)',
          borderColor: 'rgba(251, 191, 36, 0.3)'
        }}>
          <div className="flex items-start">
            <i className="fas fa-shield-alt mt-1 mr-3" style={{ color: '#fbbf24' }}></i>
            <div>
              <h4 className="text-sm font-medium mb-1" style={{ color: '#fbbf24' }}>
                Fraud Prevention
              </h4>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--subtext)' }}>
                Core vehicle information (brand, model, year, mileage, fuel type, transmission, images, OBD-II data, and AI reports) cannot be changed to prevent fraudulent modifications.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl mb-6 text-center border px-4 py-3" style={{
            background: 'var(--surface)',
            borderColor: 'rgba(255, 82, 82, 0.3)',
            color: '#ff5252'
          }}>
            <i className="fas fa-exclamation-triangle mr-2"></i>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Current Listing Info (Read-only) */}
          <div className="rounded-lg p-6 mb-6 border" style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)'
          }}>
            <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text)' }}>
              <i className="fas fa-info-circle mr-2" style={{ color: 'var(--accent)' }}></i>
              Core Vehicle Information (Read-only)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium" style={{ color: 'var(--subtext)' }}>Brand:</span>
                <span className="ml-2" style={{ color: 'var(--text)' }}>{listing.brand}</span>
              </div>
              <div>
                <span className="font-medium" style={{ color: 'var(--subtext)' }}>Model:</span>
                <span className="ml-2" style={{ color: 'var(--text)' }}>{listing.model}</span>
              </div>
              <div>
                <span className="font-medium" style={{ color: 'var(--subtext)' }}>Year:</span>
                <span className="ml-2" style={{ color: 'var(--text)' }}>{listing.year}</span>
              </div>
              <div>
                <span className="font-medium" style={{ color: 'var(--subtext)' }}>Mileage:</span>
                <span className="ml-2" style={{ color: 'var(--text)' }}>{listing.mileage?.toLocaleString()} km</span>
              </div>
              <div>
                <span className="font-medium" style={{ color: 'var(--subtext)' }}>Fuel Type:</span>
                <span className="ml-2" style={{ color: 'var(--text)' }}>{listing.fuelType}</span>
              </div>
              <div>
                <span className="font-medium" style={{ color: 'var(--subtext)' }}>Transmission:</span>
                <span className="ml-2" style={{ color: 'var(--text)' }}>{listing.transmission}</span>
              </div>
            </div>
          </div>

          {/* Editable Fields */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text)' }}>
              <i className="fas fa-edit mr-2" style={{ color: 'var(--accent)' }}></i>
              Editable Fields
            </h3>
            
            {/* Listing Title and Color */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Listing Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
                  <i className="fas fa-heading mr-2" style={{ color: 'var(--accent)' }}></i>Listing Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Toyota Corolla 2018 - Excellent Condition"
                  className="input-modern w-full"
                  required
                />
              </div>

              {/* Color */}
              <div>
                <label htmlFor="color" className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
                  <i className="fas fa-palette mr-2" style={{ color: 'var(--accent)' }}></i>Color (Optional)
                </label>
                <select
                  id="color"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  className="input-modern w-full"
                >
                  <option value="">Select Color</option>
                  {colorOptions.map((color) => (
                    <option key={color} value={color}>{color}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
                <i className="fas fa-align-left mr-2" style={{ color: 'var(--accent)' }}></i>Description *
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                placeholder="Provide a detailed description of your car..."
                className="input-modern w-full"
                required
              ></textarea>
            </div>

            {/* City and Video Link */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* City */}
              <div>
                <label htmlFor="city" className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
                  <i className="fas fa-map-marker-alt mr-2" style={{ color: 'var(--accent)' }}></i>City *
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.location.city}
                  onChange={handleChange}
                  placeholder="e.g., Islamabad"
                  className="input-modern w-full"
                  required
                />
              </div>

              {/* Video Link */}
              <div>
                <label htmlFor="videoLink" className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
                  <i className="fas fa-video mr-2" style={{ color: 'var(--accent)' }}></i>Car Video Link (Optional)
                </label>
                <input
                  type="url"
                  id="videoLink"
                  name="videoLink"
                  value={formData.videoLink}
                  onChange={handleChange}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="input-modern w-full"
                />
                <p className="mt-1 text-xs" style={{ color: 'var(--subtext)' }}>
                  <i className="fas fa-lightbulb mr-1" style={{ color: '#fbbf24' }}></i>
                  Update video link to help buyers assess condition
                </p>
              </div>
            </div>

            {/* Pricing fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="askingPrice" className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
                  <i className="fas fa-dollar-sign mr-2" style={{ color: 'var(--accent)' }}></i>Asking Price (PKR) *
                </label>
                <input
                  type="number"
                  id="askingPrice"
                  name="askingPrice"
                  value={formData.askingPrice}
                  onChange={handleChange}
                  placeholder="e.g., 5500000"
                  className="input-modern w-full"
                  required
                />
              </div>
              <div>
                <label htmlFor="priceReason" className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
                  <i className="fas fa-tag mr-2" style={{ color: 'var(--accent)' }}></i>Reason for Price Difference (Optional)
                </label>
                <input
                  type="text"
                  id="priceReason"
                  name="priceReason"
                  value={formData.priceReason}
                  onChange={handleChange}
                  placeholder="e.g., Brand new tires, upgraded infotainment system"
                  className="input-modern w-full"
                />
                <p className="mt-1 text-xs" style={{ color: 'var(--subtext)' }}>
                  <i className="fas fa-info-circle mr-1" style={{ color: 'var(--accent)' }}></i>
                  Help buyers understand why your price might be above or below AI estimate
                </p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-center pt-6">
            <button
              type="submit"
              disabled={saving}
              className="theme-button text-lg px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Updating Listing...
                </>
              ) : (
                <>
                  <i className="fas fa-save mr-2"></i>
                  Update Listing
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditListing;