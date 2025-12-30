# Marketplace Page Documentation

**File:** `src/pages/Marketplace.jsx`

## Overview

The Marketplace page displays all active car listings with filtering, search, and pagination capabilities. It shows AI verification badges, price indicators, and provides a comprehensive browsing experience.

## Component Structure

### CarCard Component (Lines 7-190)

A reusable card component for displaying individual listings.

**Props:**
- `listing`: Listing object with all details

**Key Features:**
1. **Image Display** (Lines 17-91):
   - Gets first available image (exterior → interior)
   - Shows placeholder if no image
   - Handles image loading errors

2. **Badges** (Lines 48-78):
   - AI Verified badge (if `hasAIReport` is true)
   - Price label badge (Good Value/Fair/Overpriced)
   - Confidence label badge

3. **Price Display** (Lines 132-144):
   - Shows asking price
   - Displays AI price range if available
   - Shows price difference text

**Image Selection Logic** (Lines 19-29):
```javascript
const getFirstImage = () => {
  if (listing.images?.exterior) {
    const exteriorImages = Object.values(listing.images.exterior).filter(img => img);
    if (exteriorImages.length > 0) return exteriorImages[0];
  }
  if (listing.images?.interior) {
    const interiorImages = Object.values(listing.images.interior).filter(img => img);
    if (interiorImages.length > 0) return interiorImages[0];
  }
  return null;
};
```
- Prioritizes exterior images
- Falls back to interior images
- Returns null if no images found

### Main Marketplace Component (Lines 192-592)

**State Management:**
- `listings`: All fetched listings
- `filteredListings`: Listings after applying filters
- `loading`: Loading state
- `searchTerm`: Search input value
- `filters`: Object with brand, year, minPrice, maxPrice
- `currentPage`: Current pagination page
- `itemsPerPage`: Fixed at 6 items per page

**Key Functions:**

#### fetchListings() (Lines 208-230)
```javascript
const fetchListings = async () => {
  try {
    const response = await axios.get('http://localhost:5000/api/listings');
    if (response.data.success) {
      setListings(response.data.data.listings);
      setFilteredListings(response.data.data.listings);
    }
  } catch (error) {
    console.error('Failed to load listings:', error);
    setListings([]);
    setFilteredListings([]);
  } finally {
    setLoading(false);
  }
};
```
- Fetches all listings on component mount
- Sets both listings and filteredListings initially
- Handles errors gracefully

#### Filtering Logic (Lines 232-263)
```javascript
useEffect(() => {
  let filtered = listings;
  
  filtered = filtered.filter(listing => listing.status === 'active');
  
  if (searchTerm) {
    filtered = filtered.filter(listing => 
      listing.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }
  
  if (filters.brand) {
    filtered = filtered.filter(listing => listing.brand === filters.brand);
  }
  
  if (filters.year) {
    filtered = filtered.filter(listing => listing.year.toString() === filters.year);
  }
  
  if (filters.minPrice && filters.minPrice > 50000) {
    filtered = filtered.filter(listing => listing.askingPrice >= filters.minPrice);
  }
  if (filters.maxPrice && filters.maxPrice < 50000000) {
    filtered = filtered.filter(listing => listing.askingPrice <= filters.maxPrice);
  }
  
  setFilteredListings(filtered);
  setCurrentPage(1); // Reset to first page
}, [listings, searchTerm, filters]);
```

**Filtering Process:**
1. Start with all listings
2. Filter by status (only 'active')
3. Apply text search (brand, model, title, description)
4. Apply exact brand match
5. Apply exact year match
6. Apply price range (min/max)
7. Reset to page 1 when filters change

**Things to Note:**
- Price filters only apply if values are not at defaults (50000, 50000000)
- Search is case-insensitive
- Filters are combined with AND logic
- Page resets when filters change

#### Pagination (Lines 265-268, 294-311)
```javascript
const totalPages = Math.ceil(filteredListings.length / itemsPerPage);
const startIndex = (currentPage - 1) * itemsPerPage;
const endIndex = startIndex + itemsPerPage;
const currentListings = filteredListings.slice(startIndex, endIndex);
```

**Pagination Features:**
- Client-side pagination (all data loaded, filtered in browser)
- Shows page numbers with ellipsis for large page counts
- Previous/Next buttons with disabled states
- Auto-scroll to top on page change

**Page Number Display Logic** (Lines 502-517):
```javascript
const shouldShow = 
  page === 1 || 
  page === totalPages || 
  (page >= currentPage - 1 && page <= currentPage + 1);
```
Shows:
- First page
- Last page
- Current page ± 1
- Ellipsis for gaps

## Things to Note

1. **Client-Side Filtering**: All filtering happens in the browser after fetching all listings. For large datasets, server-side filtering would be better.

2. **Hardcoded API URL**: Uses `http://localhost:5000/api/listings` directly instead of axios instance. Should use configured axios instance.

3. **Price Filter Defaults**: Min price defaults to 50,000 and max to 50,000,000 PKR. Filters only apply when values differ from these defaults.

4. **Image Error Handling**: Uses `onError` handler to show placeholder if image fails to load.

5. **Loading State**: Shows loading spinner while fetching initial data.

6. **Empty State**: Displays message and clear filters button when no results found.

## Potential Examiner Questions

### Q: Why do you filter client-side instead of server-side?
**A:** The current implementation filters client-side for simplicity and immediate responsiveness. However, for better performance with large datasets, server-side filtering using query parameters would be more efficient. The backend `getListings()` function already supports server-side filtering via query params.

### Q: Explain the image selection logic in CarCard.
**A:** The `getFirstImage()` function:
1. First checks exterior images object
2. Filters out null/undefined values
3. Returns first available exterior image
4. Falls back to interior images if no exterior images
5. Returns null if no images exist
This prioritizes exterior images which are more useful for browsing.

### Q: How does the pagination work?
**A:** Pagination is client-side:
1. All filtered listings are stored in `filteredListings`
2. Current page determines start/end indices
3. `slice()` extracts items for current page
4. Page numbers calculated from total items ÷ items per page
5. Navigation buttons update `currentPage` state
This approach is simple but loads all data upfront.

### Q: Why do you reset to page 1 when filters change?
**A:** When filters change, the number of results changes dramatically. If user was on page 5 of 10, and new filters only have 2 pages of results, showing page 5 would show empty results. Resetting to page 1 ensures users always see results.

### Q: Explain the price filter logic with defaults.
**A:** The price filters have default values (50,000 min, 50,000,000 max) that represent "no filter". The code only applies filters if values differ from these defaults. This allows users to clear price filters by resetting to defaults.

### Q: How are AI badges determined?
**A:** The badges come from utility functions:
- `getPriceLabel()`: Compares asking price to AI price range
- `getConfidenceLabel()`: Based on AI confidence score
- `hasAIReport`: Boolean indicating if listing has AI analysis
These are imported from `utils/priceAnalysis.js`.

## Line-by-Line Explanation

### Search Filtering (Lines 237-244)
```javascript
if (searchTerm) {
  filtered = filtered.filter(listing => 
    listing.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    listing.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    listing.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    listing.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );
}
```
- Converts both search term and listing fields to lowercase for case-insensitive search
- Uses `.includes()` for partial matching (substring search)
- Uses optional chaining (`?.`) to safely access `title` and `description`
- OR logic means listing matches if any field contains search term

### Brand Filter Generation (Line 270)
```javascript
const brands = [...new Set(listings.map(listing => listing.brand))].sort();
```
- Maps all listings to their brand names
- `new Set()` removes duplicates
- Spread operator converts Set to array
- `.sort()` alphabetically sorts brands

### Years Array Generation (Lines 272-274)
```javascript
const currentYear = new Date().getFullYear();
const startYear = 1980;
const years = Array.from({ length: currentYear - startYear + 2 }, (_, i) => startYear + i).reverse();
```
- Gets current year dynamically
- Creates array from 1980 to next year (currentYear + 1)
- `Array.from()` creates array with length
- Second argument maps index to year value
- `.reverse()` shows newest years first

