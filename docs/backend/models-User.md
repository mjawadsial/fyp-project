# User Model Documentation

**File:** `backend/src/models/User.js`

## Overview

The User model defines the schema for user accounts in the system. It includes authentication credentials, profile information, subscription management, statistics tracking, and AI report usage limits.

## Schema Structure

### Basic Information
- `name` (String, required): User's full name (max 50 characters)
- `email` (String, required, unique): User's email address (lowercase, validated)
- `phone` (String, required): Pakistani phone number (validated format: +92XXXXXXXXXX)
- `password` (String, required): Hashed password (min 6 characters, not returned in queries)
- `role` (String, enum: 'user', 'admin'): User role (default: 'user')
- `isVerified` (Boolean): Email verification status (default: false)

### Subscription Management
- `subscriptionTier` (String, enum: 'free', 'basic', 'standard', 'premium', 'ultimate'): Subscription level
- `subscriptionExpiresAt` (Date): Subscription expiration date
- `subscriptionTierChangedAt` (Date): Last tier change timestamp

### Verification
- `verificationCode` (String, not returned): Email verification code
- `verificationCodeExpires` (Date, not returned): Code expiration time

### Profile
- `avatar` (String): Profile picture URL
- `bio` (String, max 500 chars): User biography
- `location`: Object with `city` (required) and `country` (default: 'Pakistan')
- `contactPrivacy`: Object with `emailPublic` and `phonePublic` booleans

### Statistics
- `stats`: Object tracking user activity:
  - `totalListings`: Total listings created
  - `activeListings`: Currently active listings
  - `unlistedListings`: Unlisted listings count
  - `soldCars`: Number of cars sold
  - `totalViews`: Total views on all listings
  - `averageRating`: Average rating received (0-5)
  - `totalReviews`: Number of reviews received

### AI Report Usage
- `aiReportUsage`: Object tracking subscription-based usage:
  - `monthlyCount`: Reports generated this month
  - `dailyCount`: Reports generated today
  - `weeklyCount`: Reports generated this week
  - `lifetimeCount`: Total reports generated
  - `lastMonthlyReset`: Last monthly counter reset date
  - `lastDailyReset`: Last daily counter reset date
  - `lastWeeklyReset`: Last weekly counter reset date

## Key Features

### Password Hashing
**Lines 161-166:**
```javascript
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
```

**What it does:**
- Automatically hashes passwords before saving
- Uses bcrypt with 12 salt rounds for security
- Only hashes if password was modified

**Why this approach:**
- Prevents storing plaintext passwords
- 12 rounds provide good security-performance balance
- Pre-hook ensures hashing happens before save

### Password Comparison Method
**Lines 168-170:**
```javascript
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};
```

**What it does:**
- Compares plaintext password with stored hash
- Returns boolean indicating match

**Security considerations:**
- Uses bcrypt.compare() for timing-safe comparison
- Prevents timing attacks on password verification

### Subscription Tier Normalization
**Lines 154-159:**
```javascript
userSchema.pre('save', function(next) {
  if (this.subscriptionTier === 'pro') {
    this.subscriptionTier = 'premium';
  }
  next();
});
```

**What it does:**
- Normalizes 'pro' tier to 'premium'
- Ensures consistency in tier naming

**Why this exists:**
- Legacy support for 'pro' tier name
- Prevents confusion from multiple tier names

### JSON Serialization
**Lines 172-177:**
```javascript
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.verificationCode;
  return user;
};
```

**What it does:**
- Removes sensitive fields from JSON output
- Automatically applied when user object is stringified

**Security:**
- Prevents password leakage in API responses
- Protects verification codes from exposure

## Things to Note

1. **Password Field**: The `select: false` option on password field means it won't be returned in queries unless explicitly requested using `.select('+password')`

2. **Phone Validation**: Pakistani phone numbers must match pattern `/^\+92\d{10}$/` (e.g., +923001234567)

3. **Email Validation**: Uses regex pattern to validate email format

4. **Subscription Tiers**: Free tier has no expiration, paid tiers expire after 30 days

5. **Statistics**: Stats are maintained manually by controllers, not automatically calculated

6. **Timestamps**: Automatic `createdAt` and `updatedAt` fields via `timestamps: true`

## Potential Examiner Questions

### Q: Why do you use bcrypt with 12 rounds?
**A:** Bcrypt with 12 rounds provides strong security while maintaining reasonable performance. Higher rounds (13+) would slow down authentication, while lower rounds (10-) would be less secure. 12 rounds is the current recommended balance.

### Q: Explain the `select: false` on the password field.
**A:** This prevents the password field from being returned in query results by default. This is a security measure to prevent accidental password exposure. When we need to access the password (e.g., for login verification), we explicitly use `.select('+password')` to include it.

### Q: What happens if a user tries to set subscriptionTier to 'pro'?
**A:** The pre-save hook (lines 154-159) automatically converts 'pro' to 'premium' before saving. This ensures consistency and handles legacy tier names.

### Q: How are user statistics updated?
**A:** Statistics are updated manually in controllers. For example, when a listing is created, the `listingController.js` increments `stats.totalListings` and `stats.activeListings` using MongoDB's `$inc` operator.

### Q: Why do you track AI report usage separately (daily, weekly, monthly)?
**A:** Different subscription tiers may have different limits (daily, weekly, or monthly). Tracking all three allows flexibility in implementing various subscription plans without schema changes.

### Q: Explain the `toJSON` method.
**A:** This method is automatically called when a user object is serialized to JSON (e.g., in API responses). It removes sensitive fields like password and verificationCode to prevent them from being exposed to clients.

## Line-by-Line Explanation

### Phone Validation (Lines 21-22)
```javascript
match: [/^\+92\d{10}$/, 'Please enter a valid Pakistani phone number']
```
- Regex pattern: `^\+92\d{10}$`
  - `^` - Start of string
  - `\+92` - Literal "+92" country code
  - `\d{10}` - Exactly 10 digits
  - `$` - End of string
- Example valid: "+923001234567"

### Email Validation (Line 16)
```javascript
match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
```
- Validates basic email format
- Allows letters, numbers, dots, hyphens in local part
- Requires @ symbol
- Validates domain with TLD

### Stats Default Values (Lines 88-119)
- All stats default to 0
- `averageRating` has min/max constraints (0-5)
- These defaults ensure users start with zero stats
- Controllers increment these values as activity occurs

