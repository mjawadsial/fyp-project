# Examiner Questions and Answers

This document provides comprehensive answers to potential questions examiners might ask about the Car Purchase System.

## Table of Contents

1. [General Architecture Questions](#general-architecture-questions)
2. [Backend Questions](#backend-questions)
3. [Frontend Questions](#frontend-questions)
4. [Database Questions](#database-questions)
5. [Security Questions](#security-questions)
6. [AI Integration Questions](#ai-integration-questions)
7. [Code-Specific Questions](#code-specific-questions)

## General Architecture Questions

### Q: Why did you choose this tech stack?
**A:** 
- **React + Vite**: Modern, fast development with excellent developer experience. Vite provides instant HMR and optimized builds.
- **Node.js + Express**: JavaScript throughout the stack reduces context switching and allows code sharing between frontend/backend.
- **MongoDB**: Flexible schema for varying listing data, excellent for rapid development, and handles nested data structures well.
- **Cloudinary**: Handles image optimization, transformations, and CDN automatically, reducing server load.

### Q: Explain the overall system architecture.
**A:** The system follows a three-tier architecture:
1. **Presentation Layer**: React SPA with client-side routing
2. **Application Layer**: Express.js REST API with middleware pipeline
3. **Data Layer**: MongoDB with Mongoose ODM

External services (Cloudinary, OpenRouter, Google CSE) are integrated through service modules. The frontend communicates with the backend via RESTful API calls using Axios.

### Q: How do you handle errors across the application?
**A:**
- **Backend**: Try-catch blocks in all async functions, global error handler in server.js catches unhandled errors, consistent error response format
- **Frontend**: Error boundaries for React components, Axios interceptors for API errors, user-friendly error messages
- **API Errors**: Structured responses with success boolean and message field

### Q: How is the codebase organized?
**A:** 
- **Backend**: MVC-like structure with controllers (business logic), models (database schemas), routes (URL routing), services (external integrations), middleware (request processing), utils (helpers)
- **Frontend**: Component-based with pages (routes), components (reusable UI), services (API calls), contexts (state management), utils (helpers), hooks (custom hooks)

## Backend Questions

### Q: Explain JWT authentication implementation.
**A:**
1. User logs in with email/password
2. Backend validates credentials and generates JWT using `jwt.sign({ id: user._id }, secret, { expiresIn: '7d' })`
3. Token returned to frontend and stored in localStorage
4. Frontend includes token in Authorization header: `Bearer {token}`
5. Backend middleware extracts token, verifies signature, and loads user from database
6. User attached to request object for subsequent handlers

**Why JWT?** Stateless authentication, scalable, works across domains, no server-side session storage needed.

### Q: How does password hashing work?
**A:** 
- Uses bcrypt with 12 salt rounds
- Implemented as Mongoose pre-save hook: `userSchema.pre('save', async function(next) { ... })`
- Only hashes if password was modified: `if (!this.isModified('password')) return next()`
- Password field has `select: false` to prevent accidental exposure
- Comparison uses `bcrypt.compare(candidatePassword, hashedPassword)` which is timing-safe

**Why bcrypt?** Specifically designed for password hashing, adaptive hashing (slows down as hardware improves), prevents rainbow table attacks.

### Q: Explain the image upload process.
**A:**
1. Frontend sends FormData with image files
2. Multer middleware (`upload.js`) receives files
3. CloudinaryStorage uploads directly to Cloudinary (not local disk)
4. Cloudinary returns URL which is stored in database
5. Images optimized automatically (resize, compression, format conversion)
6. Different storage configs for car images (1200x900, auto quality) and avatars (400x400, face crop)

**Why Cloudinary?** Reduces server storage needs, automatic optimization, CDN delivery, image transformations on-the-fly.

### Q: How does the review moderation system work?
**A:**
1. Users can only review listings they've inquired about
2. Reviews created with status 'pending'
3. Admin sees pending reviews in dashboard
4. Admin can approve (status → 'approved') or reject (status → 'rejected')
5. On approval, average rating recalculated using `Review.calcAverageRating()`
6. Only approved reviews shown to users and included in rating calculations
7. Admin can add notes explaining decisions

### Q: Explain the subscription system.
**A:**
- **Tiers**: free, basic, standard, premium, ultimate
- **Features**: Different AI report generation limits per tier
- **Tracking**: Monthly, weekly, daily, and lifetime counters
- **Expiration**: Paid tiers expire after 30 days
- **Counters**: Reset when tier changes
- **Usage Check**: Before generating AI report, checks if user has remaining quota
- **Reset Logic**: Counters reset at appropriate intervals (daily/weekly/monthly)

## Frontend Questions

### Q: How does state management work?
**A:**
- **AuthContext**: Global authentication state (user, token, isAuthenticated)
- **Component State**: Local state using useState for component-specific data
- **No Redux**: Context API sufficient for this application's needs
- **Token Storage**: localStorage for persistence across sessions
- **Auto-Load**: On mount, AuthContext checks for token and fetches user data

### Q: Explain the routing system.
**A:**
- Uses React Router v7 with BrowserRouter
- Routes defined in `App.jsx`
- Protected routes wrapped in `<ProtectedRoute>` component
- ProtectedRoute checks authentication and redirects to login if needed
- Lazy loading for heavy components (NewListing)
- ScrollToTop component resets scroll position on route change

### Q: How do you handle API calls?
**A:**
- Service modules in `src/services/` encapsulate API logic
- Axios instance configured in `axiosConfig.js` with:
  - Base URL configuration
  - Request interceptor: Adds Authorization header from localStorage
  - Response interceptor: Handles 401 (logout), 429 (rate limit), 403 (forbidden)
- Each service exports functions (e.g., `login()`, `getListings()`) that return promises
- Components call service functions, handle loading/error states

### Q: Explain the image upload UI flow.
**A:**
1. User selects file via `<input type="file">`
2. File stored in component state
3. Preview shown using `URL.createObjectURL(file)`
4. On form submit, files added to FormData
5. FormData sent via POST request
6. Backend receives via Multer middleware
7. Files uploaded to Cloudinary
8. URLs returned and stored in listing

### Q: How does filtering work in Marketplace?
**A:**
- Client-side filtering: All listings fetched, then filtered in browser
- Filter state: React state object with brand, year, price range
- useEffect hook: Re-runs filtering when listings or filters change
- Filter chain: Status → Search → Brand → Year → Price
- Pagination: Applied after filtering
- Reset: Filters reset to defaults, page resets to 1

## Database Questions

### Q: Explain the data models and relationships.
**A:**
- **User**: Standalone collection, referenced by ObjectId
- **Listing**: References User (seller), has embedded inquiries array
- **Review**: References User and Listing (many-to-one each)
- **AIReport**: References User (generatedBy) and optionally Listing
- **Notification**: References User
- **Inquiry**: References User and Listing

**Relationships**:
- User → Listings: One-to-many
- User → Reviews: One-to-many (user can review multiple listings)
- Listing → Reviews: One-to-many (listing can have multiple reviews)
- User → AIReport: One-to-many (user can generate multiple reports)

### Q: How do you ensure data integrity?
**A:**
- **Validation**: Mongoose schema validation (required fields, enums, min/max)
- **References**: Foreign keys using ObjectId references
- **Cascading Deletes**: Manual cascading in controllers (delete user → delete listings → delete reviews)
- **Unique Constraints**: Indexes for uniqueness (e.g., one review per user per listing)
- **Atomic Operations**: Use MongoDB transactions where needed (though not heavily used here)

### Q: Explain indexing strategy.
**A:**
- **User**: Email has unique index for fast lookups
- **Listing**: 
  - Text index on title, brand, model, description (for search)
  - Compound indexes on brand+model+year+fuelType+transmission (for filtering)
  - Index on askingPrice (for price sorting)
  - Index on status+featured (for marketplace queries)
- **Review**: 
  - Compound unique index on listing+user (one review per user per listing)
  - Index on status (for admin queries)
  - Index on listing+status (for listing page queries)

## Security Questions

### Q: What security measures are implemented?
**A:**
1. **Password Security**: Bcrypt hashing (12 rounds), passwords never returned in API responses
2. **Authentication**: JWT tokens, token expiration, secure token storage
3. **Authorization**: Role-based access (admin vs user), middleware checks
4. **Input Validation**: Mongoose validation, express-validator middleware
5. **SQL Injection**: Not applicable (NoSQL), but input sanitization prevents NoSQL injection
6. **XSS Protection**: React automatically escapes content, user input sanitized
7. **CORS**: Configured with specific allowed origins
8. **Helmet**: Security headers middleware
9. **Rate Limiting**: express-rate-limit (though not heavily configured)
10. **File Upload**: File type validation, size limits, Cloudinary handles malicious files

### Q: How do you protect admin routes?
**A:**
1. Route protected by `adminAuth` middleware
2. Middleware calls `auth` middleware first (verifies token)
3. Then checks if `req.user.role === 'admin'`
4. Returns 403 if not admin
5. Frontend ProtectedRoute also checks `isAdmin` from AuthContext

### Q: Explain the password comparison process.
**A:**
```javascript
const isPasswordValid = await user.comparePassword(password);
```
- Uses bcrypt.compare() which is timing-safe (prevents timing attacks)
- Compares plaintext password with stored hash
- Returns boolean
- Always takes same time regardless of password match (prevents side-channel attacks)

## AI Integration Questions

### Q: How does AI report generation work?
**A:**
1. User requests AI report with vehicle images and data
2. Backend checks usage limits based on subscription tier
3. Images uploaded to Cloudinary (if base64)
4. Market prices scraped from PakWheels/OLX
5. OBD data parsed and analyzed
6. Comprehensive prompt built with all vehicle data
7. Images and prompt sent to OpenRouter API (GPT-4o/Gemini)
8. AI analyzes images and returns structured JSON
9. Response sanitized and validated
10. Price penalties calculated based on condition
11. Report stored in database and returned to user

### Q: Why use OpenRouter instead of direct API access?
**A:**
- **Model Selection**: Easy switching between models (GPT-4o, Gemini)
- **Unified Interface**: Single API for multiple providers
- **Cost Management**: Can use free/cheap models
- **Fallback Support**: Automatic fallback to alternative models
- **Rate Limiting**: Handled by OpenRouter

### Q: Explain price scraping logic.
**A:**
1. Vehicle details used to build search queries
2. Google Custom Search API queries PakWheels/OLX
3. Results scraped using regex patterns
4. Prices extracted and normalized to PKR
5. Outliers removed using IQR (Interquartile Range) method
6. Statistical analysis: median, min, max calculated
7. Confidence range derived from price distribution
8. Results cached for 5 minutes
9. Mock data fallback if scraping fails

### Q: How do you handle AI response inconsistencies?
**A:**
1. **JSON Extraction**: Multiple methods (markdown code blocks, plain code blocks, object extraction)
2. **Data Sanitization**: `sanitizeAIReport()` validates all fields
3. **Defaults**: Provides sensible defaults for missing fields
4. **Validation**: Ensures enums match allowed values, scores in valid ranges
5. **Error Handling**: Falls back to mock data or throws descriptive errors

## Code-Specific Questions

### Q: Explain this line: `userSchema.pre('save', async function(next) { ... })`
**A:** This is a Mongoose pre-save hook. It runs before a document is saved to the database. In this case, it hashes the password. `async function(next)` allows async operations, and `next()` must be called to continue the save process.

### Q: What does `select: false` do on the password field?
**A:** It prevents the password field from being included in query results by default. This is a security measure. To include it, you must explicitly use `.select('+password')` in the query.

### Q: Explain: `const { user, token } = await login(email, password)`
**A:** This destructures the response from the login function. The login function returns an object with `user` and `token` properties. Destructuring extracts these into separate variables.

### Q: What is the purpose of `populate()` in Mongoose?
**A:** `populate()` replaces ObjectId references with the actual referenced documents. For example, `Review.find().populate('user')` replaces the `user` ObjectId with the full User document, avoiding multiple queries.

### Q: Explain the price penalty calculation formula.
**A:**
```
Mileage Penalty = excessMileage * 10 PKR
Image Penalty = (missingImages / expectedImages) * 10% (max 10%)
OBD Missing Penalty = 5% (if no OBD data)
OBD Issues Penalty = issuesCount * 1% (max 5%)
Damage Penalty = (10 - conditionScore) * 2% (max 18%)
Total Penalty = Sum of all penalties (capped at 60% of base price)
Final Price = Base Price - Total Penalty
```

### Q: Why use `Object.values()` in image processing?
**A:** `Object.values()` converts object values to an array. For `images.exterior = { front: url1, back: url2, ... }`, `Object.values()` gives `[url1, url2, ...]`, which is easier to filter and iterate over than the object.

### Q: Explain the useEffect dependency array.
**A:** The dependency array `[listings, searchTerm, filters]` tells React when to re-run the effect. It only runs when one of these values changes. Empty array `[]` means run once on mount. No array means run on every render (usually wrong).

### Q: What is `useState` and how does it work?
**A:** `useState` is a React hook that manages component state. `const [value, setValue] = useState(initialValue)` returns the current state and a function to update it. Calling `setValue(newValue)` triggers a re-render with the new value.

### Q: Explain async/await in the context of this application.
**A:** `async/await` is syntactic sugar for Promises. `async function` returns a Promise. `await` pauses execution until Promise resolves. Example:
```javascript
async function fetchListings() {
  const response = await axios.get('/api/listings');
  return response.data;
}
```
This is cleaner than:
```javascript
axios.get('/api/listings').then(response => response.data)
```

### Q: What is the purpose of middleware in Express?
**A:** Middleware functions execute in sequence and can:
- Modify request/response objects
- End request-response cycle
- Call next middleware with `next()`
Examples: authentication (checks token), validation (validates input), error handling (catches errors).

---

## Quick Reference

### Common Code Patterns

**Async Controller Pattern:**
```javascript
const functionName = async (req, res) => {
  try {
    // Logic here
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error message' });
  }
};
```

**Protected Route Pattern:**
```javascript
router.get('/protected', auth, controllerFunction);
```

**Pagination Pattern:**
```javascript
const skip = (page - 1) * limit;
const items = await Model.find().skip(skip).limit(limit);
const total = await Model.countDocuments();
```

**State Update Pattern:**
```javascript
setState(prev => ({ ...prev, newValue: value }));
```

