# Admin Controller Documentation

**File:** `backend/src/controllers/adminController.js`

## Overview

The admin controller handles all administrative operations including user management, listing moderation, review approval, report handling, system statistics, and admin-user messaging.

## Exported Functions

1. `getPendingReviews()` - Retrieves reviews awaiting moderation
2. `approveReview()` - Approves a review
3. `rejectReview()` - Rejects a review
4. `getAllUsers()` - Gets paginated list of all users
5. `getAllListings()` - Gets paginated list of all listings
6. `deleteUser()` - Deletes a user and related data
7. `deleteListing()` - Deletes a listing and related data
8. `getStats()` - Retrieves system statistics
9. `getAllReports()` - Gets paginated list of reports
10. `updateReportStatus()` - Updates report resolution status
11. `updateUser()` - Updates user details and subscription
12. `sendMessage()` - Sends admin message to user
13. `getNotifications()` - Gets admin notifications
14. `getUserMessages()` - Gets conversation with a user

## Function Details

### getPendingReviews()

**Purpose:** Retrieves all reviews with 'pending' status for admin moderation.

**Query Parameters:**
- `page` (default: 1): Page number
- `limit` (default: 20): Items per page

**Returns:**
```json
{
  "success": true,
  "data": {
    "reviews": [...],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 100
    }
  }
}
```

**Things to Note:**
- Populates user and listing information
- Sorted by creation date (newest first)
- Only returns reviews with status 'pending'

### approveReview()

**Purpose:** Approves a review and makes it visible on the listing.

**Request Body:**
- `adminNote` (optional): Admin's note about the approval

**Process:**
1. Finds review by ID
2. Sets status to 'approved'
3. Saves admin note if provided
4. Recalculates listing's average rating
5. Creates notifications for:
   - Review author (review approved)
   - Listing seller (review visible)

**Lines 49-53:**
```javascript
await Review.calcAverageRating(review.listing);
```
This static method recalculates the average rating from all approved reviews.

**Things to Note:**
- Average rating is recalculated after approval
- Notifications sent to both reviewer and seller
- Admin note is optional and stored for audit trail

### rejectReview()

**Purpose:** Rejects a review, preventing it from being displayed.

**Process:**
1. Finds review by ID
2. Sets status to 'rejected'
3. Saves admin note if provided
4. Creates notification for review author only

**Things to Note:**
- Rejected reviews don't affect listing ratings
- Seller is not notified of rejections
- Review data is preserved for audit purposes

### getAllUsers()

**Purpose:** Retrieves paginated list of all users with search functionality.

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 20)
- `search` (optional): Search term for name or email

**Search Logic (Lines 142-146):**
```javascript
if (search) {
  filter.$or = [
    { name: new RegExp(search, 'i') },
    { email: new RegExp(search, 'i') }
  ];
}
```
- Uses case-insensitive regex for partial matching
- Searches both name and email fields

**Things to Note:**
- Password field is excluded via `.select('-password')`
- Results sorted by creation date (newest first)
- Search uses MongoDB regex for flexibility

### deleteUser()

**Purpose:** Deletes a user and all associated data.

**Security Checks:**
- Prevents deletion of admin accounts (except self)
- Cannot delete another admin account

**Cascading Deletes:**
1. Deletes all user's listings
2. Deletes all user's reviews
3. Deletes the user account

**Lines 234-237:**
```javascript
await Listing.deleteMany({ seller: user._id });
await Review.deleteMany({ user: user._id });
await User.findByIdAndDelete(req.params.userId);
```

**Things to Note:**
- Cascading deletes ensure data integrity
- Admin protection prevents accidental deletion of admin accounts
- Related reviews and listings are permanently removed

### updateUser()

**Purpose:** Updates user details including subscription tier, verification status, and role.

**Request Body:**
- `subscriptionTier`: Updates subscription level
- `isVerified`: Sets email verification status
- `role`: Changes user role

**Subscription Logic (Lines 413-453):**
```javascript
if (subscriptionTier) {
  const normalizedTier = subscriptionTier === 'pro' ? 'premium' : subscriptionTier;
  const tierChanged = normalizedTier !== user.subscriptionTier;
  
  updateData.subscriptionTier = normalizedTier;
  
  if (normalizedTier !== 'free') {
    const expirationDate = new Date(now);
    expirationDate.setDate(expirationDate.getDate() + 30);
    updateData.subscriptionExpiresAt = expirationDate;
  }
}
```

**Key Features:**
- Normalizes 'pro' to 'premium'
- Sets 30-day expiration for paid tiers
- Resets AI report usage counters on tier change
- Creates notification on tier change

**Lines 448-450:**
```javascript
updatedUser.aiReportUsage.monthlyCount = 0;
updatedUser.aiReportUsage.lastMonthlyReset = now;
await updatedUser.save();
```
Resets monthly counter when subscription tier changes.

**Security:**
- Prevents demoting another admin
- Cannot remove admin role from other admins

### getStats()

**Purpose:** Retrieves system-wide statistics for admin dashboard.

**Returns:**
```json
{
  "success": true,
  "data": {
    "users": { "total": 1000 },
    "listings": {
      "total": 5000,
      "active": 3000,
      "sold": 2000
    },
    "reviews": {
      "total": 2000,
      "pending": 50,
      "approved": 1900
    }
  }
}
```

**Performance:**
- Uses `countDocuments()` which is efficient
- Multiple queries run independently (not in parallel)
- Could be optimized with aggregation pipeline

### sendMessage()

**Purpose:** Allows admin to send messages to users.

**Request Body:**
- `to`: User ID to send message to
- `subject`: Message subject
- `content`: Message content
- `priority` (default: 'normal'): Message priority

**Process:**
1. Creates Message document
2. Creates Notification for recipient
3. Returns created message

**Things to Note:**
- Creates both Message and Notification records
- Notification provides immediate visibility
- Message provides conversation history

## Things to Note

1. **Error Handling**: All functions use try-catch blocks with consistent error responses

2. **Pagination**: Standard pagination pattern used throughout:
   - Calculate skip: `(page - 1) * limit`
   - Return pagination metadata

3. **Population**: Uses Mongoose `.populate()` to include related data:
   - User info in reviews
   - Listing info in reviews
   - Seller info in listings

4. **Security**: Admin-only operations protected by `adminAuth` middleware

5. **Notifications**: Automated notifications created for important actions

6. **Data Integrity**: Cascading operations maintain referential integrity

## Potential Examiner Questions

### Q: Why do you recalculate average rating when approving a review?
**A:** The average rating should reflect all approved reviews. When a review is approved, it becomes part of the calculation. The `calcAverageRating` static method recalculates using all approved reviews for that listing, ensuring accuracy.

### Q: Explain the search functionality in getAllUsers.
**A:** The search uses MongoDB's `$or` operator with regex patterns. It searches both name and email fields case-insensitively. The `'i'` flag in `new RegExp(search, 'i')` makes the search case-insensitive, and the regex allows partial matching.

### Q: What happens when you delete a user?
**A:** When deleting a user, the system performs cascading deletes:
1. All listings created by the user are deleted
2. All reviews written by the user are deleted
3. Finally, the user account itself is deleted
This maintains data integrity by preventing orphaned records.

### Q: Why do you reset AI report usage counters when subscription tier changes?
**A:** When a user upgrades or downgrades their subscription, their usage limits change. Resetting the counters gives them a fresh start with their new tier's limits. This prevents users from carrying over usage from one tier to another unfairly.

### Q: Explain the subscription expiration logic.
**A:** When a user is assigned a paid subscription tier, the system sets an expiration date 30 days in the future. For free tier, expiration is set to null (no expiration). This allows automatic tier downgrades when subscriptions expire.

### Q: How does the admin message system work?
**A:** When an admin sends a message:
1. A Message document is created in the database (for conversation history)
2. A Notification is created (for immediate user visibility)
3. The user sees the notification and can view the message
This dual-system ensures both immediate notification and persistent message history.

### Q: What prevents one admin from deleting another admin?
**A:** Lines 227-232 check if the target user is an admin and if they're different from the current admin. If both conditions are true, it returns a 403 Forbidden error. This prevents accidental deletion of admin accounts which could lock out administrators.

