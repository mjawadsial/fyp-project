# Backend Documentation

This directory contains detailed documentation for all backend files.

## Structure

- **models/** - Mongoose schemas and models
- **controllers/** - Request handlers and business logic
- **services/** - External service integrations and complex business logic
- **routes/** - Express route definitions
- **middleware/** - Request processing middleware
- **utils/** - Utility functions and helpers

## Documentation Files

### Models
- [User.js](models-User.md) - User schema with subscriptions and stats
- [Listing.js](models-Listing.md) - Car listing schema
- [Review.js](models-Review.md) - Review and rating schema
- [AIReport.js](models-AIReport.md) - AI report storage schema

### Controllers
- [authController.js](controllers-authController.md) - Authentication logic
- [listingController.js](controllers-listingController.md) - Listing CRUD operations
- [reviewController.js](controllers-reviewController.md) - Review management
- [adminController.js](controllers-adminController.md) - Admin operations

### Services
- [aiReportService.js](services-aiReportService.md) - AI report generation
- [visionService.js](services-visionService.md) - Image analysis
- [priceScrapingService.js](services-priceScrapingService.md) - Price scraping

### Core Files
- [server.js](core-server.md) - Express server setup
- [routes/index.js](routes-index.md) - Main router

### Middleware
- [auth.js](middleware-auth.md) - JWT authentication
- [upload.js](middleware-upload.md) - File upload handling

### Utils
- [database.js](utils-database.md) - MongoDB connection
- [cloudinary.js](utils-cloudinary.md) - Cloudinary integration
- [email.js](utils-email.md) - Email sending

