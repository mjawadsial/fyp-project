import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import AIReport from '../components/AIReport';
import AIReportConfirmModal from '../components/AIReportConfirmModal';
import ImageValidationAlert from '../components/ImageValidationAlert';
import aiReportService from '../services/aiReportService';
import { useImageValidation } from '../hooks/useImageValidation';


const NewListing = () => {
  // Image validation hook
  const { 
    validating, 
    validationResults, 
    validateImage, 
    clearResults, 
    hasUnsafeImages, 
    getUnsafeImages 
  } = useImageValidation();

  const [formData, setFormData] = useState({
    title: '',
    brand: '',
    model: '',
    year: '',
    mileage: '',
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    color: '',
    askingPrice: '',
    videoLink: '',
    priceReason: '',
    description: '',
    location: {
      city: '',
      country: 'Pakistan',
      coordinates: { lat: 0, lng: 0 }
    }
  });
  const [exteriorImages, setExteriorImages] = useState({
    front: null,
    back: null,
    left: null,
    right: null
  });
  const [interiorImages, setInteriorImages] = useState({
    frontToBack: null,
    backToFront: null
  });
  const [dashboardImage, setDashboardImage] = useState(null);
  const [obdData, setObdData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // AI Report states
  const [aiReport, setAiReport] = useState(null);
  const [showAIReport, setShowAIReport] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [currentListingId, setCurrentListingId] = useState(null);
  
  // AI Report confirmation modal states
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [usageInfo, setUsageInfo] = useState(null);
  const [aiReportId, setAiReportId] = useState(null);
  
  const navigate = useNavigate();
  const { token } = useAuth();


  const fuelTypes = ['Gasoline', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG'];
  const transmissionTypes = ['Automatic', 'Manual', 'CVT', 'Semi-Automatic'];
  const colorOptions = ['White', 'Black', 'Silver', 'Gray', 'Red', 'Blue', 'Green', 'Brown', 'Beige', 'Yellow', 'Orange', 'Custom'];
  
  // Generate years dynamically from 1980 to current year + 1 (for upcoming year) in descending order
  const currentYear = new Date().getFullYear();
  const startYear = 1980;
  const years = Array.from({ length: currentYear - startYear + 2 }, (_, i) => startYear + i).reverse();


  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'city') {
      setFormData({
        ...formData,
        location: {
          ...formData.location,
          city: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };



  const handleExteriorImageChange = async (side, e) => {
    const file = e.target.files[0];
    if (file) {
      // No blocking validation — accept image directly
      setExteriorImages(prev => ({
        ...prev,
        [side]: file
      }));
      setError(''); // Clear any previous errors
    }
    e.target.value = ''; // Clear the input
  };

  const handleInteriorImageChange = async (side, e) => {
    const file = e.target.files[0];
    if (file) {
      // No blocking validation — accept image directly
      setInteriorImages(prev => ({
        ...prev,
        [side]: file
      }));
      setError(''); // Clear any previous errors
    }
    e.target.value = ''; // Clear the input
  };

  const removeExteriorImage = (side) => {
    setExteriorImages(prev => ({
      ...prev,
      [side]: null
    }));
  };

  const removeInteriorImage = (side) => {
    setInteriorImages(prev => ({
      ...prev,
      [side]: null
    }));
  };

  const handleDashboardImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // No blocking validation — accept image directly
      setDashboardImage(file);
      setError(''); // Clear any previous errors
    }
    e.target.value = ''; // Clear the input
  };

  const removeDashboardImage = () => {
    setDashboardImage(null);
  };

  const handleObdDataChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setObdData(event.target.result);
      };
      reader.readAsText(file);
    }
  };


  // Check if minimum data is available for AI report
  const hasMinimumData = () => {
    const hasBasicInfo = formData.brand && formData.model && formData.year;
    const imageCount = Object.values(exteriorImages).filter(img => img).length + 
                     Object.values(interiorImages).filter(img => img).length + 
                     (dashboardImage ? 1 : 0);
    return hasBasicInfo && imageCount >= 2;
  };

  // Check usage limits and show confirmation modal
  const generateAIReport = async () => {
    if (!hasMinimumData()) {
      setError('Please provide brand, model, year, and at least 2 images before generating AI report');
      return;
    }

    try {
      // Get usage information
      const usageData = await aiReportService.getRemainingGenerations();
      setUsageInfo(usageData);
      
      if (!usageData.canGenerate) {
        setError(usageData.message);
        return;
      }
      
      // Show confirmation modal
      setShowConfirmModal(true);
    } catch (error) {
      console.error('Error checking usage limits:', error);
      setError('Failed to check usage limits. Please try again.');
    }
  };

  // Actually generate the AI report (called from confirmation modal)
  const confirmGenerateAIReport = async () => {
    setGeneratingReport(true);
    setError('');
    setShowConfirmModal(false);

    try {
      // Prepare car data for AI analysis
      const carData = {
        brand: formData.brand,
        model: formData.model,
        year: parseInt(formData.year),
        mileage: parseInt(formData.mileage),
        fuelType: formData.fuelType,
        transmission: formData.transmission,
        color: formData.color,
        location: formData.location,
        // Help CSE find precise results using user's title if present
        searchQuery: (formData.title && formData.title.trim().length > 0)
          ? formData.title.trim()
          : [formData.brand, formData.model, formData.year].filter(Boolean).join(' ')
      };

      // Convert File objects to base64 for AI analysis
      const images = {
        exterior: {},
        interior: {},
        dashboard: null
      };

      // Convert exterior images to base64
      for (const [side, file] of Object.entries(exteriorImages)) {
        if (file) {
          try {
            const base64 = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result);
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });
            images.exterior[side] = base64;
          } catch (error) {
            console.error(`Error converting ${side} image:`, error);
          }
        }
      }

      // Convert interior images to base64
      for (const [side, file] of Object.entries(interiorImages)) {
        if (file) {
          try {
            const base64 = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result);
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });
            images.interior[side] = base64;
          } catch (error) {
            console.error(`Error converting ${side} image:`, error);
          }
        }
      }

      // Convert dashboard image to base64
      if (dashboardImage) {
        try {
          const base64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(dashboardImage);
          });
          images.dashboard = { url: base64 };
        } catch (error) {
          console.error('Error converting dashboard image:', error);
        }
      }

      console.log('Generating AI report with data:', carData);
      
      // Call new AI report service
      const response = await aiReportService.generateReport(
        carData,
        images,
        obdData,
        currentListingId, // null for pre-listing
        'pre-listing'
      );

      console.log('AI report response:', response);
      setAiReport(response.aiReport);
      setAiReportId(response.reportId);
      
      // Show the AI report modal
      setShowAIReport(true);
      
      // Update usage info
      setUsageInfo(prev => ({
        ...prev,
        remaining: response.usageInfo.remaining,
        used: response.usageInfo.used
      }));
    } catch (error) {
      console.error('Error generating AI report:', error.response?.data || error.message);
      
      // Handle subscription requirement
      if (error.response?.data?.requiresSubscription && error.response?.data?.redirectToPricing) {
        const usageInfo = error.response?.data?.usageInfo;
        let message = 'AI report generation requires a subscription. You will be redirected to the pricing page. All your current form data will be lost. Do you want to continue?';
        
        if (usageInfo) {
          if (usageInfo.tier === 'free') {
            message = `You have reached your lifetime limit (5 AI reports total). You will be redirected to the pricing page to upgrade. All your current form data will be lost. Do you want to continue?`;
          } else if (usageInfo.tier === 'premium') {
            message = `You have reached your weekly limit (3 AI reports per week). You will be redirected to the pricing page to upgrade. All your current form data will be lost. Do you want to continue?`;
          }
        }
        
        const confirmRedirect = window.confirm(message);
        
        if (confirmRedirect) {
          navigate('/pricing');
          return;
        }
      } else {
        setError('Failed to generate AI report. Please try again.');
      }
    } finally {
      setGeneratingReport(false);
    }
  };

  // Use AI suggested price
  const useAISuggestedPrice = (price) => {
    setFormData(prev => ({
      ...prev,
      askingPrice: price.toString()
    }));
    setShowAIReport(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Basic validation
    if (!formData.title || !formData.brand || !formData.model || !formData.year || 
        !formData.mileage || !formData.askingPrice || !formData.description || 
        !formData.location.city) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (formData.description.length < 20) {
      setError('Description must be at least 20 characters long');
      setLoading(false);
      return;
    }

    if (parseInt(formData.askingPrice) < 10000) {
      setError('Asking price must be at least 10,000 PKR');
      setLoading(false);
      return;
    }

    try {
      // Create FormData for file uploads
      const formDataToSend = new FormData();
      
      // Add basic form data
      formDataToSend.append('title', formData.title);
      formDataToSend.append('brand', formData.brand);
      formDataToSend.append('model', formData.model);
      formDataToSend.append('year', parseInt(formData.year));
      formDataToSend.append('mileage', parseInt(formData.mileage));
      formDataToSend.append('fuelType', formData.fuelType);
      formDataToSend.append('transmission', formData.transmission);
      formDataToSend.append('color', formData.color || '');
      formDataToSend.append('askingPrice', parseInt(formData.askingPrice));
      formDataToSend.append('videoLink', formData.videoLink || '');
      formDataToSend.append('priceReason', formData.priceReason || '');
      formDataToSend.append('description', formData.description);
      formDataToSend.append('location[city]', formData.location.city);
      formDataToSend.append('location[country]', formData.location.country);
      formDataToSend.append('location[coordinates][lat]', formData.location.coordinates.lat);
      formDataToSend.append('location[coordinates][lng]', formData.location.coordinates.lng);
      
      // Add AI report data if available (pre-listing report that hasn't been saved yet)
      if (aiReport && !aiReportId) {
        // Send the full report data to be saved when listing is created
        formDataToSend.append('aiReportData', JSON.stringify(aiReport));
      } else if (aiReportId) {
        // If report was already saved (post-listing), just send the ID
        formDataToSend.append('aiReportId', aiReportId);
      }

      // Add exterior images
      console.log('Exterior images:', exteriorImages);
      if (exteriorImages.front) {
        console.log('Adding front image:', exteriorImages.front);
        formDataToSend.append('front', exteriorImages.front);
      }
      if (exteriorImages.back) {
        console.log('Adding back image:', exteriorImages.back);
        formDataToSend.append('back', exteriorImages.back);
      }
      if (exteriorImages.left) {
        console.log('Adding left image:', exteriorImages.left);
        formDataToSend.append('left', exteriorImages.left);
      }
      if (exteriorImages.right) {
        console.log('Adding right image:', exteriorImages.right);
        formDataToSend.append('right', exteriorImages.right);
      }

      // Add interior images
      console.log('Interior images:', interiorImages);
      if (interiorImages.frontToBack) {
        console.log('Adding frontToBack image:', interiorImages.frontToBack);
        formDataToSend.append('frontToBack', interiorImages.frontToBack);
      }
      if (interiorImages.backToFront) {
        console.log('Adding backToFront image:', interiorImages.backToFront);
        formDataToSend.append('backToFront', interiorImages.backToFront);
      }

      // Add dashboard image
      if (dashboardImage) {
        console.log('Adding dashboard image:', dashboardImage);
        formDataToSend.append('dashboard', dashboardImage);
      }

      // Add OBD data if available
      if (obdData) {
        formDataToSend.append('obdData', JSON.stringify(obdData));
      }

      const response = await axios.post('http://localhost:5000/api/listings', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setCurrentListingId(response.data.data.listing._id);
        setError(''); // Clear any errors
        // Don't navigate immediately, let user generate AI report first
      } else {
        setError('Failed to create listing. Please try again.');
      }
    } catch (err) {
      console.error('Error creating listing:', err);
      setError(err.response?.data?.message || 'Failed to create listing. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
        <div className="min-h-screen py-10 px-0 sm:px-6 lg:px-8" style={{
          background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
          color: 'var(--text)'
        }}>
          <div className="max-w-3xl mx-auto card-modern p-4 sm:p-8">
            <h2 className="text-3xl font-bold text-gradient mb-6 text-center">
              Create New Car Listing
            </h2>
            <p className="text-center mb-8" style={{color: 'var(--subtext)'}}>
              Fill out the details below to list your car for sale.
            </p>

            {error && (
              <div className="bg-red-900/20 border border-red-500 text-red-400 px-4 py-3 rounded-xl mb-6 text-center">
                <i className="fas fa-exclamation-triangle mr-2"></i>
                {error}
              </div>
            )}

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
                Validating images...
              </div>
            )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Car Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-white mb-1">
                    <i className="fas fa-heading mr-2 text-white"></i>Listing Title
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
                <div>
                  <label htmlFor="brand" className="block text-sm font-medium text-white mb-1">
                    <i className="fas fa-car mr-2 text-white"></i>Brand
                  </label>
              <input
                type="text"
                id="brand"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                placeholder="e.g., Toyota"
                className="input-modern w-full"
                required
              />
            </div>
            <div>
              <label htmlFor="model" className="block text-sm font-medium text-white mb-1">
                <i className="fas fa-car mr-2 text-white"></i>Model
              </label>
              <input
                type="text"
                id="model"
                name="model"
                value={formData.model}
                onChange={handleChange}
                placeholder="e.g., Corolla"
                className="input-modern w-full"
                required
              />
            </div>
            <div>
              <label htmlFor="year" className="block text-sm font-medium text-white mb-1">
                <i className="fas fa-calendar-alt mr-2 text-white"></i>Year
              </label>
              <select
                id="year"
                name="year"
                value={formData.year}
                onChange={handleChange}
                className="input-modern w-full"
                required
              >
                <option value="">Select Year</option>
                {years.map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="mileage" className="block text-sm font-medium text-white mb-1">
                <i className="fas fa-tachometer-alt mr-2 text-white"></i>Mileage (km)
              </label>
              <input
                type="number"
                id="mileage"
                name="mileage"
                value={formData.mileage}
                onChange={handleChange}
                placeholder="e.g., 50000"
                className="input-modern w-full"
                required
              />
            </div>
            <div>
              <label htmlFor="fuelType" className="block text-sm font-medium text-white mb-1">
                <i className="fas fa-gas-pump mr-2 text-white"></i>Fuel Type
              </label>
              <select
                id="fuelType"
                name="fuelType"
                value={formData.fuelType}
                onChange={handleChange}
                className="input-modern w-full"
                required
              >
                {fuelTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="transmission" className="block text-sm font-medium text-white mb-1">
                <i className="fas fa-cogs mr-2 text-white"></i>Transmission
              </label>
              <select
                id="transmission"
                name="transmission"
                value={formData.transmission}
                onChange={handleChange}
                className="input-modern w-full"
                required
              >
                {transmissionTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="color" className="block text-sm font-medium text-white mb-1">
                <i className="fas fa-palette mr-2 text-white"></i>Color
              </label>
              <select
                id="color"
                name="color"
                value={formData.color}
                onChange={handleChange}
                className="input-modern w-full"
              >
                <option value="">Select Color (Optional)</option>
                {colorOptions.map((color) => (
                  <option key={color} value={color}>{color}</option>
                ))}
              </select>
            </div>
                <div>
                  <label htmlFor="videoLink" className="block text-sm font-medium text-white mb-1">
                    <i className="fas fa-video mr-2 text-white"></i>Car Video Link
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
                  <p className="mt-1 text-xs text-gray-400">
                    <i className="fas fa-lightbulb mr-1 text-yellow-400"></i>
                    Upload to YouTube as unlisted and paste the link here. Buyers can watch to assess condition.
                  </p>
                </div>
                <div className="relative">
                  <label htmlFor="city" className="block text-sm font-medium text-white mb-1">
                    <i className="fas fa-map-marker-alt mr-2 text-white"></i>City
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.location.city}
                    onChange={handleChange}
                    placeholder="Enter city name"
                    className="input-modern w-full"
                    required
                  />
                </div>
            
          </div>

          <div>
              <label htmlFor="description" className="block text-sm font-medium text-white mb-1">
                <i className="fas fa-align-left mr-2 text-white"></i>Description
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


          {/* Image Upload */}
          <div className="mt-8 space-y-8">
            {/* Exterior Images */}
            <div>
              <h3 className="text-lg font-medium text-white mb-4">
                <i className="fas fa-car mr-2 text-white"></i>Exterior Images
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Front View */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white">
                    <i className="fas fa-arrow-up mr-1 text-white"></i>Front View
                  </label>
                  <div className="relative">
                    {exteriorImages.front ? (
                      <div className="relative group">
                        <img
                          src={URL.createObjectURL(exteriorImages.front)}
                          alt="Front view"
                          className="w-full h-32 object-cover rounded-lg border border-gray-600"
                        />
                        <button
                          type="button"
                          onClick={() => removeExteriorImage('front')}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors duration-200"
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    ) : (
                      <div className="w-full h-32 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center bg-black hover:bg-gray-900 transition-colors duration-200">
                        <input
                          type="file"
                          id="exterior-front"
                          accept="image/*"
                          onChange={(e) => handleExteriorImageChange('front', e)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <i className="fas fa-camera text-gray-400 text-2xl mb-2"></i>
                        <span className="text-gray-300 text-sm">Click to upload</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Back View */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white">
                    <i className="fas fa-arrow-down mr-1 text-white"></i>Back View
                  </label>
                  <div className="relative">
                    {exteriorImages.back ? (
                      <div className="relative group">
                        <img
                          src={URL.createObjectURL(exteriorImages.back)}
                          alt="Back view"
                          className="w-full h-32 object-cover rounded-lg border border-gray-600"
                        />
                        <button
                          type="button"
                          onClick={() => removeExteriorImage('back')}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors duration-200"
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    ) : (
                      <div className="w-full h-32 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center bg-black hover:bg-gray-900 transition-colors duration-200">
                        <input
                          type="file"
                          id="exterior-back"
                          accept="image/*"
                          onChange={(e) => handleExteriorImageChange('back', e)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <i className="fas fa-camera text-gray-400 text-2xl mb-2"></i>
                        <span className="text-gray-300 text-sm">Click to upload</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Left Side */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white">
                    <i className="fas fa-arrow-left mr-1 text-white"></i>Left Side
                  </label>
                  <div className="relative">
                    {exteriorImages.left ? (
                      <div className="relative group">
                        <img
                          src={URL.createObjectURL(exteriorImages.left)}
                          alt="Left side"
                          className="w-full h-32 object-cover rounded-lg border border-gray-600"
                        />
                        <button
                          type="button"
                          onClick={() => removeExteriorImage('left')}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors duration-200"
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    ) : (
                      <div className="w-full h-32 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center bg-black hover:bg-gray-900 transition-colors duration-200">
                        <input
                          type="file"
                          id="exterior-left"
                          accept="image/*"
                          onChange={(e) => handleExteriorImageChange('left', e)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <i className="fas fa-camera text-gray-400 text-2xl mb-2"></i>
                        <span className="text-gray-300 text-sm">Click to upload</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Side */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white">
                    <i className="fas fa-arrow-right mr-1 text-white"></i>Right Side
                  </label>
                  <div className="relative">
                    {exteriorImages.right ? (
                      <div className="relative group">
                        <img
                          src={URL.createObjectURL(exteriorImages.right)}
                          alt="Right side"
                          className="w-full h-32 object-cover rounded-lg border border-gray-600"
                        />
                        <button
                          type="button"
                          onClick={() => removeExteriorImage('right')}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors duration-200"
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    ) : (
                      <div className="w-full h-32 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center bg-black hover:bg-gray-900 transition-colors duration-200">
                        <input
                          type="file"
                          id="exterior-right"
                          accept="image/*"
                          onChange={(e) => handleExteriorImageChange('right', e)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <i className="fas fa-camera text-gray-400 text-2xl mb-2"></i>
                        <span className="text-gray-300 text-sm">Click to upload</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Interior Images */}
            <div>
              <h3 className="text-lg font-medium text-white mb-4">
                <i className="fas fa-couch mr-2 text-white"></i>Interior Images
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Front to Back */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white">
                    <i className="fas fa-eye mr-1 text-white"></i>Front Seats View
                  </label>
                  <div className="relative">
                    {interiorImages.frontToBack ? (
                      <div className="relative group">
                        <img
                          src={URL.createObjectURL(interiorImages.frontToBack)}
                          alt="Front to back view"
                          className="w-full h-32 object-cover rounded-lg border border-gray-600"
                        />
                        <button
                          type="button"
                          onClick={() => removeInteriorImage('frontToBack')}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors duration-200"
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    ) : (
                      <div className="w-full h-32 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center bg-black hover:bg-gray-900 transition-colors duration-200">
                        <input
                          type="file"
                          id="interior-frontToBack"
                          accept="image/*"
                          onChange={(e) => handleInteriorImageChange('frontToBack', e)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <i className="fas fa-camera text-gray-400 text-2xl mb-2"></i>
                        <span className="text-gray-300 text-sm">Click to upload</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Back to Front */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white">
                    <i className="fas fa-eye mr-1 text-white"></i>Back Seats View
                  </label>
                  <div className="relative">
                    {interiorImages.backToFront ? (
                      <div className="relative group">
                        <img
                          src={URL.createObjectURL(interiorImages.backToFront)}
                          alt="Back to front view"
                          className="w-full h-32 object-cover rounded-lg border border-gray-600"
                        />
                        <button
                          type="button"
                          onClick={() => removeInteriorImage('backToFront')}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors duration-200"
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    ) : (
                      <div className="w-full h-32 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center bg-black hover:bg-gray-900 transition-colors duration-200">
                        <input
                          type="file"
                          id="interior-backToFront"
                          accept="image/*"
                          onChange={(e) => handleInteriorImageChange('backToFront', e)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <i className="fas fa-camera text-gray-400 text-2xl mb-2"></i>
                        <span className="text-gray-300 text-sm">Click to upload</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Dashboard Image */}
            <div className="mt-6">
              <h3 className="text-lg font-medium text-white mb-4">
                <i className="fas fa-tachometer-alt mr-2 text-white"></i>Dashboard Image (Optional)
              </h3>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-white">
                  <i className="fas fa-dashboard mr-1 text-white"></i>Odometer Reading
                </label>
                <div className="relative">
                  {dashboardImage ? (
                    <div className="relative group">
                      <img
                        src={URL.createObjectURL(dashboardImage)}
                        alt="Dashboard view"
                        className="w-full h-32 object-cover rounded-lg border border-gray-600"
                      />
                      <button
                        type="button"
                        onClick={removeDashboardImage}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors duration-200"
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                  ) : (
                    <div className="w-full h-32 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center bg-black hover:bg-gray-900 transition-colors duration-200">
                      <input
                        type="file"
                        id="dashboard"
                        accept="image/*"
                        onChange={handleDashboardImageChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <i className="fas fa-camera text-gray-400 text-2xl mb-2"></i>
                      <span className="text-gray-300 text-sm">Click to upload dashboard image</span>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-400">
                  <i className="fas fa-lightbulb mr-1 text-yellow-400"></i>
                  Upload a clear photo of the dashboard showing the odometer reading for AI analysis
                </p>
              </div>
            </div>
          </div>

          {/* OBD-II Data Upload */}
          <div className="mt-6">
            <label htmlFor="obdData" className="block text-sm font-medium text-white mb-1">
              <i className="fas fa-file-csv mr-2 text-white"></i>Upload OBD-II Data (CSV)
            </label>
            <input
              type="file"
              id="obdData"
              name="obdData"
              accept=".csv"
              onChange={handleObdDataChange}
              className="w-full text-white file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[#A8FF5A] file:text-black hover:file:bg-[#C6FF7F] transition-colors duration-200"
            />
            <p className="mt-2 text-xs text-gray-400">
              <i className="fas fa-info-circle mr-1 text-blue-400"></i>
              Optional: Upload a CSV file containing OBD-II sensor data.
            </p>
          </div>

          {/* AI Report Generation Section */}
          <div className="mt-8 bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-600/30 rounded-lg p-6 backdrop-blur-sm">
            <div className="flex items-center mb-4">
              <i className="fas fa-robot text-green-400 text-2xl mr-3"></i>
              <h3 className="text-lg font-semibold text-white">
                AI Vehicle Analysis
              </h3>
            </div>
            <p className="text-gray-300 mb-4">
              Generate an AI-powered analysis of your vehicle's condition and get pricing suggestions based on market data and image analysis.
            </p>
            
            {!aiReport ? (
              <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
                <button
                  type="button"
                  onClick={generateAIReport}
                  disabled={generatingReport || !hasMinimumData()}
                  className="btn-primary flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed rounded-xl px-6 py-3"
                >
                  <i className="fas fa-file-alt mr-2"></i>
                  {generatingReport ? 'Generating AI Report...' : 'Generate AI Report'}
                </button>
                <div className="text-sm text-gray-400 flex items-center">
                  <i className="fas fa-info-circle mr-2 text-blue-400"></i>
                  Requires: Brand, Model, Year, and at least 2 images
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-gray-800/70 rounded-lg p-4 border border-gray-600/50">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-white">AI Analysis Complete</h4>
                    <span className="text-sm text-green-400">
                      <i className="fas fa-check-circle mr-1"></i>
                      Generated by UCM AI
                    </span>
                  </div>
                  <p className="text-sm text-gray-300 mb-3">
                    Suggested Price Range: <span className="font-semibold text-green-400">
                      {new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 }).format(aiReport.priceAssessment.suggestedRange.min)} - {new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 }).format(aiReport.priceAssessment.suggestedRange.max)}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAIReport(true)}
                      className="btn-outline text-sm rounded-lg px-4 py-2"
                    >
                      <i className="fas fa-chart-line mr-1"></i>
                      View Full Report
                    </button>
                    <button
                      type="button"
                      onClick={() => useAISuggestedPrice(aiReport.priceAssessment.suggestedRange.min)}
                      className="btn-primary text-sm rounded-lg px-4 py-2"
                    >
                      <i className="fas fa-dollar-sign mr-1"></i>
                      Use Min Price
                    </button>
                    <button
                      type="button"
                      onClick={() => useAISuggestedPrice(aiReport.priceAssessment.suggestedRange.max)}
                      className="btn-primary text-sm rounded-lg px-4 py-2"
                    >
                      <i className="fas fa-dollar-sign mr-1"></i>
                      Use Max Price
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Pricing fields moved near submit */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="askingPrice" className="block text-sm font-medium text-white mb-1">
                <i className="fas fa-dollar-sign mr-2 text-white"></i>Asking Price (PKR)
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
              <label htmlFor="priceReason" className="block text-sm font-medium text-white mb-1">
                <i className="fas fa-tag mr-2 text-white"></i>Reason for Price Difference (Optional)
              </label>
              <input
                type="text"
                id="priceReason"
                name="priceReason"
                value={formData.priceReason}
                onChange={handleChange}
                placeholder="e.g., Brand new tires, upgraded infotainment system, rare color"
                className="input-modern w-full"
              />
              <p className="mt-1 text-xs text-gray-400">
                <i className="fas fa-info-circle mr-1 text-green-400"></i>
                Help buyers understand why your price might be above or below AI estimate
              </p>
            </div>
          </div>

          {/* Submit Button */}
              <div className="mt-10 text-center">
              <button
                type="submit"
                className="btn-primary w-full md:w-auto text-lg px-8 py-3 rounded-xl"
                disabled={loading}
              >
                <i className="fas fa-plus-circle mr-2"></i>
                {loading ? 'Submitting...' : 'Create Listing'}
              </button>
              </div>
        </form>

        {/* Success Message */}
        {currentListingId && (
          <div className="mt-8 bg-green-100 dark:bg-green-900/40 border-2 border-green-600 dark:border-green-700 rounded-lg p-6">
            <div className="flex items-center mb-4">
              <i className="fas fa-check-circle text-green-700 dark:text-green-400 text-2xl mr-3"></i>
              <h3 className="text-lg font-semibold text-green-900 dark:text-green-100">
                Listing Created Successfully!
              </h3>
            </div>
            <p className="text-green-800 dark:text-green-200 font-medium mb-4">
              Your listing has been created and is now live in the marketplace.
            </p>
            <div className="flex space-x-4">
              <button
                onClick={() => navigate('/marketplace')}
                className="btn-primary flex items-center rounded-xl px-6 py-3"
              >
                <i className="fas fa-eye mr-2"></i>
                View in Marketplace
              </button>
            </div>
          </div>
        )}
      </div>


      {/* AI Report Confirmation Modal */}
      <AIReportConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={confirmGenerateAIReport}
        usageInfo={usageInfo}
        loading={generatingReport}
      />

      {/* AI Report Modal */}
      {showAIReport && aiReport && (
        <AIReport
          aiReport={aiReport}
          onClose={() => setShowAIReport(false)}
          onUsePrice={useAISuggestedPrice}
          isForListingCreation={true}
        />
      )}
    </div>
  );
};

export default NewListing;