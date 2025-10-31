# Car Purchase System - Backend API

A Node.js backend API for the Car Purchase System built with Express.js and MongoDB.

## Features

- **User Authentication**: Registration, login, profile management
- **Car Listings**: Create, read, update, delete car listings
- **Image Upload**: Handle exterior and interior car images
- **Search & Filter**: Advanced search and filtering capabilities
- **Inquiries**: Contact system for buyers and sellers
- **AI Integration**: OpenRouter API for feature detection, odometer reading, and price analysis
- **Security**: JWT authentication, rate limiting, input validation

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer
- **Validation**: Express Validator
- **AI Vision**: OpenRouter API (Qwen models)
- **Security**: Helmet, CORS, Rate Limiting

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd car-purchase-system/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   # Create .env file
   touch .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/car-purchase-system
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRE=7d
   OPEN_ROUTER_KEY=your_openrouter_api_key_here
   ```
   
   **Important**: To enable AI features (AI analysis, price estimation, feature detection), you need to:
   1. Sign up for an OpenRouter account at https://openrouter.ai/
   2. Get your API key from the dashboard
   3. Add it to your `.env` file as `OPEN_ROUTER_KEY`
   MAX_FILE_SIZE=5242880
   UPLOAD_PATH=./uploads/images
   FRONTEND_URL=http://localhost:5173
   
   # Google Vision API Configuration
   GOOGLE_APPLICATION_CREDENTIALS=path/to/your/service-account-key.json
   GOOGLE_CLOUD_PROJECT_ID=your-project-id
   ```

4. **Google Vision API Setup** (Optional)
   To enable AI feature detection and odometer reading:
   
   a. Go to [Google Cloud Console](https://console.cloud.google.com/)
   b. Create a new project or select existing one
   c. Enable the Vision API
   d. Create a service account and download the JSON key file
   e. Set the environment variables in your `.env` file:
      ```env
      GOOGLE_APPLICATION_CREDENTIALS=path/to/your/service-account-key.json
      GOOGLE_CLOUD_PROJECT_ID=your-project-id
      ```
   
   **Note**: Without Google Vision API credentials, the system will use mock data for AI features.

5. **Start MongoDB**
   Make sure MongoDB is running on your system.

6. **Run the application**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)
- `PUT /api/auth/profile` - Update user profile (Protected)
- `PUT /api/auth/change-password` - Change password (Protected)

### Listings
- `GET /api/listings` - Get all listings with filters
- `GET /api/listings/:id` - Get single listing
- `POST /api/listings` - Create new listing (Protected)
- `PUT /api/listings/:id` - Update listing (Protected)
- `DELETE /api/listings/:id` - Delete listing (Protected)
- `GET /api/listings/user/:userId` - Get user's listings
- `GET /api/listings/user/:userId/other` - Get seller's other active listings
- `POST /api/listings/:id/inquiry` - Add inquiry to listing (Protected)
- `POST /api/listings/:id/analyze` - Analyze listing with AI (Protected)

### Health Check
- `GET /api/health` - API health status

## Database Models

### User
- Personal information (name, email, phone)
- Authentication (password, verification)
- Profile (bio, avatar, location)
- Statistics (listings, sales)

### Listing
- Car details (brand, model, year, mileage)
- Pricing and description
- Images (exterior and interior)
- AI analysis data
- Seller information
- Inquiries and views

## File Upload

The API supports uploading car images with the following structure:

### Exterior Images (4 images)
- Front view
- Back view
- Left side
- Right side

### Interior Images (2 images)
- Front seats view
- Back seats view

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: Comprehensive request validation
- **File Upload Security**: Image type and size validation
- **CORS Protection**: Configured for frontend access
- **Helmet**: Security headers

## Development

### Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests

### Project Structure
```
backend/
├── src/
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── utils/          # Utility functions
│   └── server.js       # Main server file
├── uploads/            # File upload directory
├── package.json
└── README.md
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment | development |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/car-purchase-system |
| `JWT_SECRET` | JWT secret key | - |
| `JWT_EXPIRE` | JWT expiration time | 7d |
| `MAX_FILE_SIZE` | Maximum file upload size | 5242880 (5MB) |
| `UPLOAD_PATH` | File upload directory | ./uploads/images |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:5173 |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License







