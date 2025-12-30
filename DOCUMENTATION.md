# Car Purchase System - Comprehensive Documentation

## Table of Contents
1. [Overview](#overview)
2. [Major Features](#major-features)
3. [System Architecture](#system-architecture)
4. [Technology Stack](#technology-stack)
5. [File Documentation](#file-documentation)
6. [Quick Reference](#quick-reference)

## Overview

The Car Purchase System is a full-stack web application for buying and selling used cars in Pakistan. It features AI-powered vehicle condition analysis, price assessment, and a comprehensive marketplace with user authentication, listings management, and review systems.

### Key Capabilities
- AI-powered vehicle condition analysis using computer vision
- Real-time market price scraping and analysis
- User authentication and profile management
- Car listing creation and management
- Review and rating system with moderation
- Admin dashboard for system management
- Notification system for user engagement
- OBD-II data analysis integration

## Major Features

### Backend Features

#### 1. Authentication System
**Location:** `backend/src/controllers/authController.js`, `backend/src/routes/auth.js`

- **User Registration**: Email-based registration with validation
- **JWT Authentication**: Token-based authentication using JSON Web Tokens
- **Password Security**: Bcrypt hashing with salt rounds of 12
- **Email Verification**: OTP-based email verification system
- **Profile Management**: User profile updates and avatar upload
- **Session Management**: Token expiration and refresh handling

**Key Functions:**
- `register()` - Creates new user accounts
- `login()` - Authenticates users and issues JWT tokens
- `getMe()` - Retrieves current authenticated user
- `updateProfile()` - Updates user profile information
- `changePassword()` - Allows password changes
- `uploadAvatar()` - Handles profile picture uploads
- `sendVerificationCode()` - Sends email verification codes
- `verifyCode()` - Verifies email verification codes

#### 2. Listing Management
**Location:** `backend/src/controllers/listingController.js`, `backend/src/routes/listings.js`

- **CRUD Operations**: Create, read, update, delete listings
- **Image Upload**: Multi-image upload via Cloudinary (exterior, interior, dashboard)
- **AI Integration**: Automatic image analysis and odometer reading detection
- **Status Management**: Active, sold, unlisted, pending, draft states
- **View Tracking**: Automatic view counter increment
- **Filtering & Search**: Full-text search and advanced filtering
- **Inquiry System**: Buyer-seller inquiry management
- **Statistics**: Listing analytics and statistics

**Key Functions:**
- `getListings()` - Retrieves paginated listings with filters
- `getListing()` - Gets single listing details with view increment
- `createListing()` - Creates new listing with image processing
- `updateListing()` - Updates existing listing
- `deleteListing()` - Deletes listing and associated data
- `getUserListings()` - Gets all listings by a user
- `addInquiry()` - Adds buyer inquiry to listing
- `generateAIReport()` - Generates AI analysis for existing listing
- `generateAIPreReport()` - Generates AI report before listing creation

#### 3. AI Report System
**Location:** `backend/src/services/aiReportService.js`, `backend/src/controllers/aiReportController.js`

- **Multi-Image Analysis**: Analyzes up to 7 images (4 exterior, 2 interior, 1 dashboard)
- **OpenRouter Integration**: Uses GPT-4o and Gemini models via OpenRouter API
- **OBD-II Analysis**: Parses and analyzes diagnostic trouble codes
- **Price Assessment**: Market price calculation with condition adjustments
- **Image Integrity**: Detects tampering and verifies image authenticity
- **Odometer Verification**: Extracts and compares odometer readings
- **Price Penalties**: Calculates price adjustments based on condition
- **Usage Tracking**: Subscription-based usage limits

**Key Features:**
- Vehicle condition scoring (1-10 scale)
- Exterior and interior condition assessment
- Damage detection and cataloging
- Market price range suggestions
- OBD error code interpretation
- Price breakdown with penalty calculations

#### 4. Review & Rating System
**Location:** `backend/src/controllers/reviewController.js`, `backend/src/models/Review.js`

- **Review Submission**: Users can submit reviews after making inquiries
- **Admin Moderation**: All reviews require admin approval
- **Rating Calculation**: Automatic average rating computation
- **Voting System**: Upvote/downvote functionality for reviews
- **Status Management**: Pending, approved, rejected states
- **One Review Per User**: Prevents duplicate reviews

**Key Functions:**
- `addReview()` - Creates new review (pending status)
- `getListingReviews()` - Retrieves approved reviews for a listing
- `getUserReviews()` - Gets all reviews by a user
- `deleteReview()` - Deletes user's own review
- `voteOnReview()` - Adds/updates vote on review
- `canReviewListing()` - Checks if user can review a listing

#### 5. Admin Dashboard
**Location:** `backend/src/controllers/adminController.js`, `backend/src/routes/admin.js`

- **User Management**: View, update, delete users
- **Listing Moderation**: Approve, reject, delete listings
- **Review Management**: Approve or reject reviews with notes
- **Report Management**: Handle user reports and disputes
- **System Statistics**: Dashboard statistics and analytics
- **Admin Messaging**: Send messages to users
- **Subscription Management**: Manage user subscription tiers

**Key Functions:**
- `getAllUsers()` - Paginated user list with search
- `getAllListings()` - Paginated listings with status filter
- `getPendingReviews()` - Gets reviews awaiting approval
- `approveReview()` / `rejectReview()` - Review moderation
- `getStats()` - System-wide statistics
- `updateUser()` - Updates user details and subscription
- `sendMessage()` - Sends admin messages to users

#### 6. Price Scraping Service
**Location:** `backend/src/services/priceScrapingService.js`

- **Web Scraping**: Scrapes PakWheels and OLX for market prices
- **Google CSE Integration**: Uses Custom Search API for price discovery
- **OpenRouter Web Search**: AI-powered web search for pricing data
- **Price Normalization**: Converts various price formats to PKR
- **Statistical Analysis**: Calculates median, quartiles, and confidence ranges
- **Data Validation**: Validates scraped prices for accuracy
- **Caching**: Price data caching to reduce API calls

**Key Features:**
- Multi-source price aggregation
- Outlier detection and filtering
- Confidence range calculation
- Luxury vehicle price validation
- Mock data fallback for testing

#### 7. Vision Service
**Location:** `backend/src/services/visionService.js`

- **Odometer Extraction**: Reads odometer from dashboard images
- **Feature Detection**: Identifies vehicle features (alloy wheels, leather seats, etc.)
- **OpenRouter Integration**: Uses GPT-4o and Gemini Pro Vision
- **Fallback Models**: Automatic model switching on failure
- **Mock Data**: Provides mock responses when API unavailable

**Key Functions:**
- `extractOdometerReading()` - Extracts mileage from dashboard
- `detectVehicleFeatures()` - Detects optional features
- `callOpenRouterAPI()` - Handles API calls with error handling

#### 8. Notification System
**Location:** `backend/src/models/Notification.js`, `backend/src/routes/notifications.js`

- **Real-time Notifications**: Various notification types
- **Email Integration**: Email notifications via Nodemailer
- **Notification Types**: Review approvals, listing updates, admin messages, etc.
- **Read Status Tracking**: Unread/read status management
- **Related Data**: Links notifications to relevant entities

### Frontend Features

#### 1. React Application Architecture
**Location:** `src/App.jsx`, `src/main.jsx`

- **Vite Build System**: Fast development and optimized production builds
- **React Router**: Client-side routing with protected routes
- **Context API**: Global state management via AuthContext
- **Lazy Loading**: Code splitting for better performance
- **Error Boundaries**: Graceful error handling

#### 2. User Interface Pages

**Homepage** (`src/pages/Homepage.jsx`)
- Hero section with call-to-action
- Feature highlights
- Statistics display
- Responsive design

**Marketplace** (`src/pages/Marketplace.jsx`)
- Browse all active listings
- Advanced filtering (brand, year, price range)
- Search functionality
- Pagination
- AI verification badges
- Price comparison indicators

**New Listing** (`src/pages/NewListing.jsx`)
- Multi-step form for listing creation
- Image upload interface (7 image slots)
- OBD data upload
- Pre-listing AI report generation
- Form validation
- Real-time image preview

**Listing Details** (`src/pages/ListingDetails.jsx`)
- Full listing information display
- Image gallery
- Seller information
- Review section
- Inquiry form
- AI report display

**Profile** (`src/pages/Profile.jsx`)
- User profile information
- Listing management
- Review history
- Statistics display

**Admin Dashboard** (`src/pages/AdminDashboard.jsx`)
- User management interface
- Listing moderation
- Review approval interface
- System statistics
- Report management

**Pricing** (`src/pages/Pricing.jsx`)
- Subscription tier information
- Feature comparison
- Usage limits display

#### 3. Components

**Navigation**
- `Navbar.jsx` - Main navigation with authentication state
- `Footer.jsx` - Site footer
- `ScrollToTop.jsx` - Auto-scroll to top on route change

**Authentication**
- `ProtectedRoute.jsx` - Route protection wrapper
- `Login.jsx` / `Signup.jsx` - Authentication forms

**Reviews**
- `ReviewForm.jsx` - Review submission form
- `ReviewSection.jsx` - Review display and pagination
- `StarRating.jsx` - Star rating input/display component
- `ReviewsList.jsx` - List of reviews

**AI Reports**
- `AIReport.jsx` - Comprehensive AI report display
- `AIReportConfirmModal.jsx` - Confirmation modal before report generation

**Utilities**
- `ErrorBoundary.jsx` - React error boundary
- `NotificationDropdown.jsx` - Notification UI component
- `PriceRangeSlider.jsx` - Price filter slider
- `ImageValidationAlert.jsx` - Image validation feedback
- `DiagnosticPanel.jsx` - Development/debug panel

#### 4. Services Layer
**Location:** `src/services/`

All API communication is handled through service modules:
- `authService.js` - Authentication API calls
- `userService.js` - User management API
- `aiReportService.js` - AI report API calls
- `notificationService.js` - Notification API
- `reviewService.js` - Review API
- `adminService.js` - Admin API
- `inquiryService.js` - Inquiry API
- `pricingService.js` - Pricing/subscription API
- `imageValidationService.js` - Image validation logic

#### 5. Utilities
**Location:** `src/utils/`

- `axiosConfig.js` - Axios instance with interceptors and error handling
- `currency.js` - Currency formatting utilities
- `priceAnalysis.js` - Price calculation and comparison helpers
- `rateLimiter.js` - Client-side rate limiting
- `debugHelper.js` - Debug utilities

## System Architecture

### Tech Stack

**Backend:**
- Node.js with Express.js
- MongoDB with Mongoose ODM
- JWT for authentication
- Cloudinary for image storage
- OpenRouter API for AI services
- Nodemailer for emails
- Multer for file uploads

**Frontend:**
- React 19.1.1
- React Router 7.9.3
- Vite 7.1.7
- TailwindCSS 3.4.18
- Axios for API calls
- Context API for state management

**External Services:**
- Cloudinary (Image hosting)
- OpenRouter API (AI models: GPT-4o, Gemini)
- Google Custom Search API (Price scraping)
- MongoDB Atlas (Database hosting)

### Data Flow

1. **User Authentication Flow:**
   - User submits login credentials
   - Backend validates and generates JWT
   - Frontend stores token in localStorage
   - Token included in all subsequent requests
   - Axios interceptor handles token injection

2. **Listing Creation Flow:**
   - User fills form and uploads images
   - Images uploaded to Cloudinary
   - Listing data sent to backend
   - Backend creates listing document
   - AI processing triggered asynchronously
   - Odometer and features extracted from images

3. **AI Report Generation Flow:**
   - User requests AI report
   - Usage limits checked
   - Images sent to OpenRouter API
   - Price data scraped from web
   - OBD data analyzed
   - Report generated and stored
   - Response sent to frontend

4. **Price Scraping Flow:**
   - Vehicle details sent to scraping service
   - Google CSE queries executed
   - PakWheels/OLX pages scraped
   - Prices extracted and normalized
   - Statistical analysis performed
   - Confidence ranges calculated

## File Documentation

Detailed documentation for each file is available in the following directories:

- **Backend Files**: `docs/backend/`
- **Frontend Files**: `docs/frontend/`
- **Architecture Diagrams**: `docs/architecture/`

Each file documentation includes:
- File overview and purpose
- Code structure breakdown
- Key functions/methods explanation
- Important design decisions
- Security considerations
- Potential examiner questions with answers
- Line-by-line explanations for critical sections

## Quick Reference

### Important Environment Variables

**Backend:**
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `JWT_EXPIRE` - Token expiration time
- `CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Cloudinary API key
- `CLOUDINARY_API_SECRET` - Cloudinary API secret
- `OPEN_ROUTER_KEY` - OpenRouter API key
- `GOOGLE_CSE_KEY` - Google Custom Search API key
- `GOOGLE_CSE_CX` - Google Custom Search Engine ID
- `FRONTEND_URL` - Frontend URL for CORS
- `PORT` - Server port (default: 5000)

**Frontend:**
- `VITE_API_URL` - Backend API URL (default: http://localhost:5000/api)

### Key API Endpoints

**Authentication:**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/verify-code` - Verify email

**Listings:**
- `GET /api/listings` - Get all listings (paginated)
- `GET /api/listings/:id` - Get single listing
- `POST /api/listings` - Create listing (auth required)
- `PUT /api/listings/:id` - Update listing (auth required)
- `DELETE /api/listings/:id` - Delete listing (auth required)
- `POST /api/listings/:id/generate-report` - Generate AI report

**Reviews:**
- `POST /api/reviews/:listingId` - Add review
- `GET /api/reviews/:listingId` - Get listing reviews
- `DELETE /api/reviews/:reviewId` - Delete review

**Admin:**
- `GET /api/admin/users` - Get all users
- `GET /api/admin/listings` - Get all listings
- `GET /api/admin/reviews/pending` - Get pending reviews
- `POST /api/admin/reviews/:reviewId/approve` - Approve review

### Database Models

- **User**: User accounts, subscriptions, stats
- **Listing**: Car listings with images and metadata
- **Review**: Reviews with moderation status
- **AIReport**: AI-generated analysis reports
- **Notification**: User notifications
- **Inquiry**: Buyer inquiries
- **Report**: User reports/disputes
- **Message**: Admin-user messages
- **CarPrice**: Price cache/storage

### Common Patterns

**Error Handling:**
- Try-catch blocks in all async functions
- Consistent error response format: `{ success: false, message: "..." }`
- Global error handler in server.js

**Authentication:**
- JWT tokens stored in localStorage
- Token included in Authorization header
- Axios interceptor for automatic token injection
- Protected routes using middleware

**Image Upload:**
- Multer for file handling
- Cloudinary for storage
- Automatic optimization and resizing
- Public ID extraction for deletion

**Pagination:**
- Query parameters: `page`, `limit`
- Response format: `{ data: [...], pagination: { currentPage, totalPages, totalItems } }`

## Additional Resources

- [Backend Documentation](docs/backend/README.md)
- [Frontend Documentation](docs/frontend/README.md)
- [Architecture Diagrams](docs/architecture/README.md)
- [Examiner Questions](docs/EXAMINER_QUESTIONS.md)

