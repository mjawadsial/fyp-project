# Car Purchase System - Backend API

A Node.js backend API for the Car Purchase System built with Express.js and MongoDB.

## Features

- **User Authentication**: Registration, login, profile management
- **Car Listings**: Create, read, update, delete car listings
- **Image Upload**: Handle exterior and interior car images
- **Search & Filter**: Advanced search and filtering capabilities
- **Inquiries**: Contact system for buyers and sellers
- **AI Integration**: Mock AI price analysis and condition scoring
- **Security**: JWT authentication, rate limiting, input validation

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer
- **Validation**: Express Validator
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
   cp env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/car-purchase-system
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRE=7d
   MAX_FILE_SIZE=5242880
   UPLOAD_PATH=./uploads/images
   FRONTEND_URL=http://localhost:5173
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system.

5. **Run the application**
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
- `POST /api/listings/:id/inquiry` - Add inquiry to listing (Protected)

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

