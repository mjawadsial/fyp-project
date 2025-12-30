# AI Report Service Documentation

**File:** `backend/src/services/aiReportService.js`

## Overview

The AI Report Service is responsible for generating comprehensive vehicle condition reports using AI vision models. It analyzes multiple car images, processes OBD-II data, scrapes market prices, and generates detailed condition assessments with price breakdowns.

## Key Responsibilities

1. **Image Analysis**: Sends vehicle images to OpenRouter API (GPT-4o/Gemini) for analysis
2. **OBD-II Processing**: Parses and analyzes diagnostic trouble codes
3. **Price Calculation**: Integrates with price scraping service and calculates penalties
4. **Report Generation**: Combines all data into comprehensive report structure
5. **Data Sanitization**: Validates and normalizes AI responses

## Main Functions

### generateVehicleReport()

**Purpose:** Main function that generates complete AI report for a vehicle.

**Parameters:**
- `carData`: Object with brand, model, year, mileage, fuelType, transmission, color, location
- `images`: Object with exterior, interior, and dashboard images
- `obdData` (optional): OBD-II CSV data string

**Process Flow:**

1. **Image Upload** (Lines 346-383):
   - Checks if images are base64 or URLs
   - Uploads base64 images to Cloudinary
   - Collects all image URLs for API call

2. **OBD Analysis** (Line 384):
   ```javascript
   const obdAnalysis = this.analyzeOBDData(obdData);
   ```

3. **Price Data Fetching** (Lines 394-406):
   - Checks price cache
   - Fetches market prices if not cached
   - Caches results for 5 minutes

4. **AI API Call** (Lines 407-577):
   - Builds comprehensive prompt with all vehicle data
   - Sends images and prompt to OpenRouter
   - Uses free models (gemini-2.5-flash) with fallback

5. **Response Processing** (Lines 578-625):
   - Extracts JSON from AI response
   - Sanitizes report data
   - Calculates price penalties
   - Combines all analysis into final report

**Price Penalty Calculation** (Lines 10-82):
```javascript
calculatePricePenalties(carData, images, obdAnalysis, basePrice, conditionScoreOverall)
```

This function calculates price adjustments based on:
- **Mileage Penalty**: Excess mileage beyond expected (15000 km/year)
- **Missing Images Penalty**: Up to 10% for incomplete image sets
- **Missing OBD Penalty**: 5% if no OBD data
- **OBD Issues Penalty**: 1% per issue found (max 5%)
- **Damage Penalty**: Based on condition score (up to 18%)

**Example Calculation:**
- Base Price: 5,000,000 PKR
- Excess Mileage: 50,000 km → Penalty: 500,000 PKR
- Missing 2 images → Penalty: 4% = 200,000 PKR
- OBD Issues: 3 → Penalty: 3% = 150,000 PKR
- Condition Score 6/10 → Penalty: 8% = 400,000 PKR
- **Total Penalty**: 1,250,000 PKR
- **Final Suggested Price**: 3,750,000 PKR

### analyzeOBDData()

**Purpose:** Parses CSV OBD-II data and extracts diagnostic trouble codes.

**Process:**
1. Splits CSV into lines
2. Extracts headers from first line
3. Parses data rows
4. Searches for DTC codes (P, C, B, U codes)
5. Identifies common issues (high temperature, fuel system, etc.)

**DTC Code Interpretation:**
- `P0xxx`: Critical engine codes → "Immediate engine diagnosis required"
- `P1xxx`: Engine codes → "Engine system needs attention"
- `C0xxx/C1xxx`: Chassis codes → "Chassis system inspection needed"
- `B0xxx/B1xxx`: Body codes → "Body control module issue"
- `U0xxx/U1xxx`: Network codes → "Communication system problem"

**Lines 273-293:**
```javascript
const dtcMatch = value.match(/(P[0-9A-F]{4}|C[0-9A-F]{4}|B[0-9A-F]{4}|U[0-9A-F]{4})/gi);
```
Uses regex to find DTC codes in the data.

### sanitizeAIReport()

**Purpose:** Validates and normalizes AI response data.

**Validations:**
- Condition values: Only 'Excellent', 'Good', 'Fair', 'Poor'
- Score ranges: 1-10 for all scores
- Missing fields: Provides defaults
- Array fields: Ensures arrays exist

**Lines 96-104:**
```javascript
const ensureValidCondition = (value) => {
  if (!value || typeof value !== 'string') {
    return defaultCondition;
  }
  const normalized = value.trim();
  return validConditionValues.includes(normalized) ? normalized : defaultCondition;
};
```

### extractJSONFromResponse()

**Purpose:** Extracts JSON from AI response that may contain markdown code blocks.

**Process:**
1. Tries to extract JSON from markdown code blocks (```json ... ```)
2. Falls back to plain code blocks (``` ... ```)
3. Attempts to parse as JSON
4. Returns null if parsing fails

**Why needed:** AI models often wrap JSON responses in markdown code blocks for readability.

### callOpenRouterAPI()

**Purpose:** Calls OpenRouter API with images and prompt.

**Model Strategy:**
1. Tries `google/gemini-2.5-flash` (free model)
2. Falls back to other free models if needed
3. Includes images as base64 data URLs
4. Uses temperature 0.1 for deterministic results

**Lines 203-244:**
Uses free models to keep costs low while maintaining functionality.

## Things to Note

1. **Image Processing**: Images can be base64 strings or URLs. Base64 images are uploaded to Cloudinary first.

2. **Price Caching**: Price data is cached for 5 minutes to reduce API calls and improve performance.

3. **Error Handling**: If AI API fails, the service throws an error rather than returning partial data.

4. **OBD Analysis**: OBD data is parsed client-side. The service expects CSV format with headers.

5. **Price Penalties**: Penalties are calculated as percentages and converted to PKR amounts.

6. **Model Selection**: Uses free/cheap models to keep operational costs low.

7. **Timeout**: API calls have 120-second timeout for AI report generation.

## Potential Examiner Questions

### Q: How does the price penalty calculation work?
**A:** The function calculates multiple penalty types:
1. **Mileage Penalty**: Linear penalty (10 PKR per excess km) for mileage above expected (15000 km/year)
2. **Missing Images**: Up to 10% penalty, 2% per missing expected image (7 total)
3. **Missing OBD**: 5% flat penalty if no OBD data provided
4. **OBD Issues**: 1% per issue found, max 5%
5. **Damage Penalty**: Based on condition score (10 - score) * 2%, max 18%
All percentages are applied to base price, then converted to PKR. Total penalty is capped at 60% of base price.

### Q: Explain the OBD data parsing logic.
**A:** The function:
1. Splits CSV data into lines
2. Extracts column headers from first line
3. Creates objects for each row with header keys
4. Searches all values for DTC codes using regex
5. Categorizes codes by type (P/C/B/U) and provides recommendations
6. Also checks for common parameter issues (high temperature, fuel system status, etc.)

### Q: Why do you upload base64 images to Cloudinary before sending to AI?
**A:** OpenRouter API expects publicly accessible URLs for image analysis. Base64 images need to be uploaded first to get URLs. Already-uploaded images (URLs) can be used directly, saving upload time.

### Q: What happens if the AI returns invalid JSON?
**A:** The `extractJSONFromResponse()` function attempts multiple extraction methods:
1. Extracts from markdown JSON code blocks
2. Extracts from plain code blocks
3. Tries to find JSON object in response
If all fail, it returns null and the service throws an error "AI response not in expected format".

### Q: Explain the price caching mechanism.
**A:** Price data is cached using a Map with cache keys like "Toyota-Corolla-2020". When requesting price data:
1. Check if key exists in cache
2. If found, return cached data
3. If not, fetch from scraping service
4. Cache for 5 minutes (auto-delete after timeout)
This reduces redundant API calls for popular vehicle models.

### Q: How do you handle AI model failures?
**A:** The service tries models in order:
1. Primary: `google/gemini-2.5-flash` (free)
2. If that fails, tries other free models in the array
3. If all models fail, throws error with last error message
The function uses a loop to try each model until one succeeds or all fail.

### Q: What is the purpose of sanitizeAIReport()?
**A:** AI responses can be unpredictable. This function:
1. Validates condition strings against allowed values
2. Clamps scores to valid ranges (1-10)
3. Provides defaults for missing fields
4. Ensures arrays exist even if empty
5. Normalizes confidence values
This ensures the database receives valid, consistent data regardless of AI response quality.

## Line-by-Line Explanation

### Price Penalty: Missing Images (Lines 18-31)
```javascript
const expectedSlots = [
  'exterior.front', 'exterior.back', 'exterior.left', 'exterior.right',
  'interior.frontToBack', 'interior.backToFront', 'dashboard'
];
const hasSlot = (path) => {
  try {
    return path.split('.').reduce((acc, key) => (acc && acc[key] ? acc[key] : null), images);
  } catch (_) {
    return null;
  }
};
```
- Defines 7 expected image slots
- `hasSlot()` safely traverses nested object using reduce
- Returns null if path doesn't exist or is falsy
- Counts missing slots and applies 2% penalty per missing image

### Mileage Penalty Calculation (Lines 13-17)
```javascript
const carAgeYears = Math.max(0, (Number(carData.year) || nowYear) > 0 ? nowYear - Number(carData.year) : 0);
const providedMileage = Math.max(0, Number(carData.mileage) || 0);
const expectedMileage = carAgeYears * 15000;
const excessMileage = Math.max(0, providedMileage - expectedMileage);
const mileagePenaltyPkr = Math.floor(excessMileage * 10);
```
- Calculates car age in years
- Assumes 15,000 km/year is normal usage
- Only penalizes excess mileage (positive difference)
- Penalty: 10 PKR per excess kilometer
- Uses `Math.floor()` to round down to whole numbers

### Image URL Collection (Lines 347-382)
```javascript
const pushUrl = (u) => { if (u) imageUrls.push(u); };
if (images.exterior) {
  for (const imageData of Object.values(images.exterior)) {
    if (!imageData) continue;
    const val = typeof imageData === 'string' ? imageData : imageData.url;
    if (val && val.startsWith('data:')) {
      const uploaded = await uploadBase64Image(val, 'car-marketplace/ai-report');
      pushUrl(uploaded);
    } else {
      pushUrl(val);
    }
  }
}
```
- Helper function `pushUrl` safely adds URLs (only if truthy)
- Iterates through exterior images
- Handles both string URLs and object with url property
- Uploads base64 images to Cloudinary before adding to array
- Skips null/undefined images

