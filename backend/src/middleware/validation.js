const { body, validationResult } = require('express-validator');

// Validation result handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Validation errors:', errors.array());
    console.log('Request body:', req.body);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// User validation rules
const validateUserRegistration = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('phone')
    .matches(/^\+92\d{10}$/)
    .withMessage('Please provide a valid Pakistani phone number (+92XXXXXXXXXX)'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('location.city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),
  handleValidationErrors
];

const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// Listing validation rules
const validateListing = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('brand')
    .trim()
    .notEmpty()
    .withMessage('Brand is required'),
  body('model')
    .trim()
    .notEmpty()
    .withMessage('Model is required'),
  body('year')
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage('Please provide a valid year'),
  body('mileage')
    .isInt({ min: 0 })
    .withMessage('Mileage must be a positive number'),
  body('fuelType')
    .isIn(['Gasoline', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG'])
    .withMessage('Please select a valid fuel type'),
  body('transmission')
    .isIn(['Automatic', 'Manual', 'CVT', 'Semi-Automatic'])
    .withMessage('Please select a valid transmission type'),
  body('askingPrice')
    .isInt({ min: 10000 })
    .withMessage('Asking price must be at least 10,000 PKR'),
  body('description')
    .trim()
    .isLength({ min: 20, max: 2000 })
    .withMessage('Description must be between 20 and 2000 characters'),
  body().custom((value, { req }) => {
    const city = req.body['location[city]'] || req.body.location?.city;
    if (!city || !city.trim()) {
      throw new Error('City is required');
    }
    return true;
  }),
  handleValidationErrors
];

// Search and filter validation
const validateSearch = [
  body('query')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters'),
  body('minPrice')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Minimum price must be a positive number'),
  body('maxPrice')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Maximum price must be a positive number'),
  body('year')
    .optional()
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage('Please provide a valid year'),
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateUserRegistration,
  validateUserLogin,
  validateListing,
  validateSearch
};


