import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockAPI } from '../data/mockData';

// Comprehensive list of Pakistani cities
const pakistaniCities = [
  // Major Cities
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta',
  // Punjab
  'Gujranwala', 'Sialkot', 'Sargodha', 'Bahawalpur', 'Sahiwal', 'Jhang', 'Sheikhupura', 'Rahim Yar Khan',
  'Gujrat', 'Kasur', 'Mardan', 'Mingora', 'Nawabshah', 'Chiniot', 'Kotri', 'Khanpur', 'Hafizabad',
  'Kohat', 'Jacobabad', 'Shikarpur', 'Muzaffargarh', 'Khanewal', 'Jhelum', 'Hunza', 'Gilgit',
  // Sindh
  'Hyderabad', 'Sukkur', 'Larkana', 'Nawabshah', 'Mirpur Khas', 'Jacobabad', 'Shikarpur', 'Dadu',
  'Khairpur', 'Badin', 'Ghotki', 'Sanghar', 'Naushahro Feroze', 'Shaheed Benazirabad', 'Tando Allahyar',
  'Tando Muhammad Khan', 'Thatta', 'Umerkot', 'Tharparkar', 'Kashmore', 'Jamshoro', 'Matiari',
  // Khyber Pakhtunkhwa
  'Mardan', 'Mingora', 'Kohat', 'Abbottabad', 'Mansehra', 'Swabi', 'Nowshera', 'Charsadda',
  'Mardan', 'Dera Ismail Khan', 'Bannu', 'Lakki Marwat', 'Tank', 'Haripur', 'Karak', 'Hangu',
  'Battagram', 'Shangla', 'Buner', 'Dir', 'Malakand', 'Swat', 'Upper Dir', 'Lower Dir',
  // Balochistan
  'Quetta', 'Turbat', 'Khuzdar', 'Chaman', 'Hub', 'Sibi', 'Loralai', 'Mastung', 'Zhob',
  'Gwadar', 'Dera Bugti', 'Kohlu', 'Barkhan', 'Musakhel', 'Sherani', 'Ziarat', 'Pishin',
  'Killa Abdullah', 'Killa Saifullah', 'Nushki', 'Washuk', 'Panjgur', 'Kech', 'Awaran',
  // Azad Kashmir
  'Muzaffarabad', 'Mirpur', 'Kotli', 'Bhimber', 'Rawalakot', 'Bagh', 'Haveli', 'Poonch',
  'Sudhnuti', 'Neelum', 'Hattian Bala', 'Haveli', 'Pallandri',
  // Gilgit-Baltistan
  'Gilgit', 'Skardu', 'Hunza', 'Nagar', 'Ghanche', 'Shigar', 'Kharmang', 'Gupis-Yasin',
  'Astore', 'Diamer', 'Ghizer', 'Roundu'
];

const NewListing = () => {
  const [formData, setFormData] = useState({
    title: '',
    brand: '',
    model: '',
    year: '',
    mileage: '',
    fuelType: 'Gasoline',
    transmission: 'Automatic',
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
  const [obdData, setObdData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [citySearch, setCitySearch] = useState('');
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const cityDropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(event.target)) {
        setShowCityDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const fuelTypes = ['Gasoline', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG'];
  const transmissionTypes = ['Automatic', 'Manual', 'CVT', 'Semi-Automatic'];
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

  // Filter cities based on search
  const filteredCities = pakistaniCities.filter(city =>
    city.toLowerCase().includes(citySearch.toLowerCase())
  );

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

  const handleCitySelect = (city) => {
    setFormData({
      ...formData,
      location: {
        ...formData.location,
        city: city
      }
    });
    setCitySearch(city);
    setShowCityDropdown(false);
  };

  const handleCitySearchChange = (e) => {
    setCitySearch(e.target.value);
    setShowCityDropdown(true);
    if (e.target.value === '') {
      setFormData({
        ...formData,
        location: {
          ...formData.location,
          city: ''
        }
      });
    }
  };

  const handleExteriorImageChange = (side, e) => {
    const file = e.target.files[0];
    if (file) {
      setExteriorImages(prev => ({
        ...prev,
        [side]: file
      }));
      setError(''); // Clear any previous errors
    }
    e.target.value = ''; // Clear the input
  };

  const handleInteriorImageChange = (side, e) => {
    const file = e.target.files[0];
    if (file) {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Mock image upload
      const exteriorImageUrls = Object.values(exteriorImages).filter(Boolean).map((file, index) => `https://via.placeholder.com/400x300/374151/9ca3af?text=Exterior+${index + 1}`);
      const interiorImageUrls = Object.values(interiorImages).filter(Boolean).map((file, index) => `https://via.placeholder.com/400x300/374151/9ca3af?text=Interior+${index + 1}`);
      const allImageUrls = [...exteriorImageUrls, ...interiorImageUrls];

      const newListing = {
        ...formData,
        images: allImageUrls,
        obdData: obdData,
        aiPriceRange: {
          lowerBound: Math.floor(parseInt(formData.askingPrice) * 0.85),
          upperBound: Math.floor(parseInt(formData.askingPrice) * 1.05),
          confidence: 0.75 + Math.random() * 0.2
        },
        aiData: {
          featuresDetected: ["Mock AI analysis"],
          imageAnalysis: "Mock image analysis"
        },
        seller: {
          name: "Current User", // Will be fetched from user profile
          email: "user@example.com", // Will be fetched from user profile
          phone: "+923001234567", // Will be fetched from user profile
          role: "user"
        }
      };

      await mockAPI.createListing(newListing);
      navigate('/');
    } catch (err) {
      setError('Failed to create listing. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
        <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white py-10 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto card-modern p-8">
            <h2 className="text-3xl font-bold text-gradient mb-6 text-center">
              Create New Car Listing
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-center mb-8">
              Fill out the details below to list your car for sale.
            </p>

            {error && (
              <div className="bg-red-900/20 border border-red-500 text-red-400 px-4 py-3 rounded-xl mb-6 text-center">
                <i className="fas fa-exclamation-triangle mr-2"></i>
                {error}
              </div>
            )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Car Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    <i className="fas fa-heading mr-2 text-gray-900 dark:text-white"></i>Listing Title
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
                  <label htmlFor="brand" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    <i className="fas fa-car mr-2 text-gray-900 dark:text-white"></i>Brand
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
              <label htmlFor="model" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Model</label>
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
              <label htmlFor="year" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year</label>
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
              <label htmlFor="mileage" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Mileage (km)</label>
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
              <label htmlFor="fuelType" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fuel Type</label>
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
              <label htmlFor="transmission" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Transmission</label>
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
                  <label htmlFor="videoLink" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    <i className="fas fa-video mr-2 text-gray-900 dark:text-white"></i>Car Video Link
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
                  <p className="mt-1 text-xs text-gray-500">
                    <i className="fas fa-lightbulb mr-1 text-gray-900 dark:text-white"></i>
                    Upload to YouTube as unlisted and paste the link here. Buyers can watch to assess condition.
                  </p>
                </div>
                <div className="relative" ref={cityDropdownRef}>
                  <label htmlFor="city" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    <i className="fas fa-map-marker-alt mr-2 text-gray-900 dark:text-white"></i>City
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="city"
                      name="city"
                      value={citySearch}
                      onChange={handleCitySearchChange}
                      onFocus={() => setShowCityDropdown(true)}
                      placeholder="Search for a city..."
                      className="input-modern w-full pl-10"
                      required
                    />
                    <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                    {showCityDropdown && (
                      <div className="absolute z-10 w-full mt-1 bg-white text-gray-900 border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto dark:bg-gray-700 dark:text-white dark:border-gray-600">
                        {filteredCities.length > 0 ? (
                          filteredCities.map((city) => (
                            <button
                              key={city}
                              type="button"
                              onClick={() => handleCitySelect(city)}
                              className="w-full px-4 py-2 text-left text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none dark:text-white dark:hover:bg-gray-600 dark:focus:bg-gray-600"
                            >
                              <i className="fas fa-map-marker-alt mr-2 text-gray-900 dark:text-white"></i>
                              {city}
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-2 text-gray-500 dark:text-gray-400">
                            <i className="fas fa-search mr-2"></i>
                            No cities found
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
            
          </div>

          <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <i className="fas fa-align-left mr-2 text-gray-900 dark:text-white"></i>Description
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
              <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4">
                <i className="fas fa-car mr-2 text-gray-900 dark:text-white"></i>Exterior Images
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Front View */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    <i className="fas fa-arrow-up mr-1 text-green-500"></i>Front View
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
                      <div className="w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                        <input
                          type="file"
                          id="exterior-front"
                          accept="image/*"
                          onChange={(e) => handleExteriorImageChange('front', e)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <i className="fas fa-camera text-gray-500 dark:text-gray-400 text-2xl mb-2"></i>
                        <span className="text-gray-600 dark:text-gray-400 text-sm">Click to upload</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Back View */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    <i className="fas fa-arrow-down mr-1 text-green-500"></i>Back View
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
                      <div className="w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                        <input
                          type="file"
                          id="exterior-back"
                          accept="image/*"
                          onChange={(e) => handleExteriorImageChange('back', e)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <i className="fas fa-camera text-gray-500 dark:text-gray-400 text-2xl mb-2"></i>
                        <span className="text-gray-600 dark:text-gray-400 text-sm">Click to upload</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Left Side */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    <i className="fas fa-arrow-left mr-1 text-green-500"></i>Left Side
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
                      <div className="w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                        <input
                          type="file"
                          id="exterior-left"
                          accept="image/*"
                          onChange={(e) => handleExteriorImageChange('left', e)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <i className="fas fa-camera text-gray-500 dark:text-gray-400 text-2xl mb-2"></i>
                        <span className="text-gray-600 dark:text-gray-400 text-sm">Click to upload</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Side */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    <i className="fas fa-arrow-right mr-1 text-green-500"></i>Right Side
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
                      <div className="w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                        <input
                          type="file"
                          id="exterior-right"
                          accept="image/*"
                          onChange={(e) => handleExteriorImageChange('right', e)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <i className="fas fa-camera text-gray-500 dark:text-gray-400 text-2xl mb-2"></i>
                        <span className="text-gray-600 dark:text-gray-400 text-sm">Click to upload</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Interior Images */}
            <div>
              <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4">
                <i className="fas fa-couch mr-2 text-gray-900 dark:text-white"></i>Interior Images
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Front to Back */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    <i className="fas fa-eye mr-1 text-green-500"></i>Front Seats View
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
                      <div className="w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                        <input
                          type="file"
                          id="interior-frontToBack"
                          accept="image/*"
                          onChange={(e) => handleInteriorImageChange('frontToBack', e)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <i className="fas fa-camera text-gray-500 dark:text-gray-400 text-2xl mb-2"></i>
                        <span className="text-gray-600 dark:text-gray-400 text-sm">Click to upload</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Back to Front */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    <i className="fas fa-eye mr-1 text-green-500"></i>Back Seats View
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
                      <div className="w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                        <input
                          type="file"
                          id="interior-backToFront"
                          accept="image/*"
                          onChange={(e) => handleInteriorImageChange('backToFront', e)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <i className="fas fa-camera text-gray-500 dark:text-gray-400 text-2xl mb-2"></i>
                        <span className="text-gray-600 dark:text-gray-400 text-sm">Click to upload</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* OBD-II Data Upload */}
          <div className="mt-6">
            <label htmlFor="obdData" className="block text-sm font-medium text-gray-300 mb-1">Upload OBD-II Data (CSV)</label>
            <input
              type="file"
              id="obdData"
              name="obdData"
              accept=".csv"
              onChange={handleObdDataChange}
              className="w-full text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-600 file:text-white hover:file:bg-primary-700 transition-colors duration-200"
            />
            <p className="mt-2 text-xs text-gray-500">Optional: Upload a CSV file containing OBD-II sensor data.</p>
          </div>

          {/* AI Price & Report CTA */}
          <div className="mt-6 p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-start gap-3">
              <i className="fas fa-info-circle text-green-500 mt-0.5"></i>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Having an AI report and price significantly boosts the trust of your listing and increases buyer engagement.
              </p>
            </div>
            <button type="button" className="btn-outline whitespace-nowrap">
              <i className="fas fa-robot mr-2"></i>
              Get AI Price & Report
            </button>
          </div>

          {/* Pricing fields moved near submit */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="askingPrice" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Asking Price (PKR)</label>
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
              <label htmlFor="priceReason" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <i className="fas fa-tag mr-2 text-gray-900 dark:text-white"></i>Reason for Price Difference (Optional)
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
              <p className="mt-1 text-xs text-gray-500">
                <i className="fas fa-info-circle mr-1 text-green-500"></i>
                Help buyers understand why your price might be above or below AI estimate
              </p>
            </div>
          </div>

          {/* Submit Button */}
              <div className="mt-10 text-center">
              <button
                type="submit"
                className="btn-primary w-full md:w-auto text-lg px-8 py-3"
                disabled={loading}
              >
                <i className="fas fa-plus-circle mr-2"></i>
                {loading ? 'Submitting...' : 'Create Listing'}
              </button>
              </div>
        </form>
      </div>
    </div>
  );
};

export default NewListing;