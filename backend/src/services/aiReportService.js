const axios = require('axios');
const priceScrapingService = require('./priceScrapingService');

class AIReportService {
  constructor() {
    this.apiKey = process.env.OPEN_ROUTER_KEY;
    this.baseUrl = 'https://openrouter.ai/api/v1';
    this.isInitialized = false;
    this.initializeClient();
  }

  /**
   * Calculate pricing penalties and final suggestion based on inputs
   * - Missing images: 2% each (cap 10%) per user's rule (option b)
   * - Missing OBD: 10% if no OBD-II data
   * - OBD issues: 1% per issue, capped at 5%
   * - Damage: (10 - overallConditionScore) * 2% of base price
   * - Mileage: excessMileage * 10 PKR (expected 15,000 km per year)
   */
  calculatePricePenalties(carData, images, obdAnalysis, basePrice, conditionScoreOverall) {
    const safeBase = Number(basePrice) || 0;
    const nowYear = new Date().getFullYear();
    const carAgeYears = Math.max(0, (Number(carData.year) || nowYear) > 0 ? nowYear - Number(carData.year) : 0);

    // Expected mileage and penalty per excess km
    const providedMileage = Math.max(0, Number(carData.mileage) || 0);
    const expectedMileage = carAgeYears * 15000; // km
    const excessMileage = Math.max(0, providedMileage - expectedMileage);
    const mileagePenaltyPkr = Math.floor(excessMileage * 10); // 10 PKR per km

    // Determine missing images from expected slots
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
    let missingImageCount = 0;
    expectedSlots.forEach(p => { if (!hasSlot(p)) missingImageCount += 1; });
    const missingImagesPercent = Math.min(10, missingImageCount * 2); // 2% each, cap 10%

    // OBD related
    const noObdPercent = obdAnalysis?.hasData ? 0 : 5; // 5% if missing OBD (per updated rule)
    const obdIssuesCount = Array.isArray(obdAnalysis?.issues) ? obdAnalysis.issues.length : 0;
    const obdIssuesPercent = Math.min(5, Math.max(0, obdIssuesCount) * 1); // 1% per issue, cap 5%

    // Damage based on overall condition score (1..10). If not present, assume 7 (Good/Fair)
    const overallScore = Math.max(1, Math.min(10, Number(conditionScoreOverall) || 7));
    const damagePercent = Math.max(0, (10 - overallScore) * 2); // 2% per missing point

    // Aggregate percentage penalties
    const percentageComponents = {
      missingImagesPercent,
      missingObdPercent: noObdPercent,
      obdIssuesPercent,
      damagePercent
    };
    const totalPercent = Math.min(60, // hard safety cap to avoid negative prices
      missingImagesPercent + noObdPercent + obdIssuesPercent + damagePercent
    );

    // Convert percent penalties to PKR on base
    const percentToPkr = (pct) => Math.floor((pct / 100) * safeBase);
    const penaltiesPkr = {
      mileagePenalty: mileagePenaltyPkr,
      damagePenalty: percentToPkr(damagePercent),
      obdPenalty: percentToPkr(obdIssuesPercent),
      missingImagesPenalty: percentToPkr(missingImagesPercent),
      missingObdPenalty: percentToPkr(noObdPercent)
    };
    const totalPercentPkr = percentToPkr(totalPercent);
    const totalPenalties = mileagePenaltyPkr + totalPercentPkr;

    const finalSuggestedPrice = Math.max(0, safeBase - totalPenalties);

    return {
      baseMarketPrice: safeBase,
      mileagePenalty: penaltiesPkr.mileagePenalty,
      damagePenalty: penaltiesPkr.damagePenalty,
      obdPenalty: penaltiesPkr.obdPenalty,
      missingImagesPenalty: penaltiesPkr.missingImagesPenalty,
      missingOBDPenalty: penaltiesPkr.missingObdPenalty,
      totalPenalties,
      finalSuggestedPrice,
      percentageBreakdown: {
        mileageImpact: (penaltiesPkr.mileagePenalty / (safeBase || 1)) * 100,
        damageImpact: damagePercent,
        obdImpact: obdIssuesPercent,
        missingImagesImpact: missingImagesPercent,
        missingOBDImpact: noObdPercent,
        totalImpact: totalPercent + ((penaltiesPkr.mileagePenalty / (safeBase || 1)) * 100)
      },
      missingDataInfo: {
        expectedSlots: expectedSlots.length,
        providedSlots: expectedSlots.length - missingImageCount,
        missingSlots: missingImageCount,
        missingSlotNames: expectedSlots.filter(p => !hasSlot(p)),
        obdProvided: !!obdAnalysis?.hasData
      }
    };
  }

  initializeClient() {
    if (!this.apiKey) {
      console.log('OpenRouter API key not configured for AI report generation');
      this.isInitialized = false;
      return;
    }

    this.isInitialized = true;
    console.log('AI Report Service initialized successfully');
  }

  /**
   * Sanitize AI report data to ensure all values meet schema requirements
   * @param {Object} report - AI report data
   * @returns {Object} Sanitized report
   */
  sanitizeAIReport(report) {
    if (!report || typeof report !== 'object') {
      return report;
    }

    // Valid enum values for condition assessments
    const validConditionValues = ['Excellent', 'Good', 'Fair', 'Poor'];
    const defaultCondition = 'Fair';

    // Helper function to ensure valid condition enum
    const ensureValidCondition = (value) => {
      if (!value || typeof value !== 'string') {
        return defaultCondition;
      }
      const normalized = value.trim();
      return validConditionValues.includes(normalized) ? normalized : defaultCondition;
    };

    // Helper function to ensure valid score (1-10)
    const ensureValidScore = (value, defaultValue = 5) => {
      const num = Number(value);
      if (isNaN(num) || num < 1) return Math.max(1, defaultValue);
      if (num > 10) return 10;
      return num;
    };

    // Sanitize exterior condition
    if (report.exteriorCondition) {
      if (report.exteriorCondition.overall) {
        report.exteriorCondition.overall = ensureValidCondition(report.exteriorCondition.overall);
      }
      // Ensure other exterior fields are strings
      if (!report.exteriorCondition.paint) report.exteriorCondition.paint = 'Not assessed';
      if (!report.exteriorCondition.body) report.exteriorCondition.body = 'Not assessed';
      if (!report.exteriorCondition.tires) report.exteriorCondition.tires = 'Not assessed';
      if (!report.exteriorCondition.glass) report.exteriorCondition.glass = 'Not assessed';
      if (!Array.isArray(report.exteriorCondition.damage)) {
        report.exteriorCondition.damage = [];
      }
    }

    // Sanitize interior condition
    if (report.interiorCondition) {
      if (report.interiorCondition.overall) {
        report.interiorCondition.overall = ensureValidCondition(report.interiorCondition.overall);
      }
      // Only set fallback if field is completely missing (don't override AI analysis)
      if (!report.interiorCondition.seats || typeof report.interiorCondition.seats !== 'string') {
        report.interiorCondition.seats = 'Not assessed';
      }
      if (!report.interiorCondition.dashboard || typeof report.interiorCondition.dashboard !== 'string') {
        report.interiorCondition.dashboard = 'Not assessed';
      }
      if (!report.interiorCondition.steering || typeof report.interiorCondition.steering !== 'string') {
        report.interiorCondition.steering = 'Not assessed';
      }
      if (!Array.isArray(report.interiorCondition.damage)) {
        report.interiorCondition.damage = [];
      }
    }

    // Sanitize condition scores
    if (report.conditionScore) {
      report.conditionScore.exterior = ensureValidScore(report.conditionScore.exterior, 5);
      report.conditionScore.interior = ensureValidScore(report.conditionScore.interior, 5);
      report.conditionScore.overall = ensureValidScore(report.conditionScore.overall, 5);
    }

    // Sanitize vehicle info
    if (report.vehicleInfo) {
      if (!report.vehicleInfo.brand) report.vehicleInfo.brand = 'Unknown';
      if (!report.vehicleInfo.model) report.vehicleInfo.model = 'Unknown';
      if (!report.vehicleInfo.year) report.vehicleInfo.year = new Date().getFullYear();
      if (!report.vehicleInfo.color) report.vehicleInfo.color = 'Unknown';
      report.vehicleInfo.confidence = ensureValidScore(report.vehicleInfo.confidence * 10, 7) / 10;
    }

    // Sanitize price assessment
    if (report.priceAssessment) {
      report.priceAssessment.marketPrice = Number(report.priceAssessment.marketPrice) || 0;
      report.priceAssessment.conditionAdjustment = Number(report.priceAssessment.conditionAdjustment) || 0;
      if (report.priceAssessment.suggestedRange) {
        report.priceAssessment.suggestedRange.min = Number(report.priceAssessment.suggestedRange.min) || 0;
        report.priceAssessment.suggestedRange.max = Number(report.priceAssessment.suggestedRange.max) || 0;
      }
      report.priceAssessment.confidence = ensureValidScore(report.priceAssessment.confidence * 10, 6) / 10;
    }

    // Ensure summary exists
    if (!report.summary || typeof report.summary !== 'string') {
      report.summary = 'AI analysis completed successfully.';
    }

    return report;
  }

  /**
   * Extract JSON from AI response, handling markdown code blocks
   * @param {string} response - Raw AI response
   * @returns {Object|Array} Parsed JSON
   */
  extractJSONFromResponse(response) {
    if (!response) return null;
    
    // Remove markdown code blocks if present
    let cleanResponse = response.trim();
    
    // Check for ```json ... ``` pattern
    const jsonMatch = cleanResponse.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      cleanResponse = jsonMatch[1].trim();
    }
    
    // Check for ``` ... ``` pattern (without json)
    const codeMatch = cleanResponse.match(/```\s*([\s\S]*?)\s*```/);
    if (codeMatch) {
      cleanResponse = codeMatch[1].trim();
    }
    
    try {
      return JSON.parse(cleanResponse);
    } catch (error) {
      console.error('JSON parsing error:', error.message);
      console.error('Cleaned response:', cleanResponse);
      return null;
    }
  }

  /**
   * Call OpenRouter API for image analysis with free models, trying in order until one succeeds
   * @param {Array} imageUrls - Array of image URLs to analyze
   * @param {string} prompt - Prompt for the AI
   * @returns {Promise<Object>} Object with content and modelName
   */
  async callOpenRouterAPI(imageUrls, prompt) {
    if (!this.isInitialized) {
      throw new Error('OpenRouter API not initialized');
    }

    // Prepare content array with text and images
    const content = [
      {
        type: "text",
        text: prompt
      }
    ];

    // Add all images to the content
    imageUrls.forEach(imageUrl => {
      content.push({
        type: "image_url",
        image_url: {
          url: imageUrl
        }
      });
    });

    // Use only Gemini 2.5 Flash as requested
    const freeModels = [
      'google/gemini-2.5-flash'
    ];

    let lastError = null;

    // Try each model in order until one succeeds
    for (let i = 0; i < freeModels.length; i++) {
      const model = freeModels[i];
      try {
        console.log(`Trying model ${i + 1}/${freeModels.length}: ${model}`);
        const response = await axios.post(
          `${this.baseUrl}/chat/completions`,
          {
            model: model,
            messages: [
              {
                role: "user",
                content: content
              }
            ],
            max_tokens: 4000,
            temperature: 0.1
          },
          {
            headers: {
              'Authorization': `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json',
              'HTTP-Referer': 'http://localhost:5000',
              'X-Title': 'Car Purchase System'
            },
            timeout: 120000 // 120 seconds timeout for image analysis
          }
        );

        console.log(`Model ${model} successful for AI report generation`);
        return {
          content: response.data.choices[0].message.content,
          modelName: model
        };
      } catch (error) {
        console.error(`Model ${model} failed:`, error.message);
        lastError = error;
        // Continue to next model
        continue;
      }
    }

    // If all models failed, throw error
    throw new Error(`All AI models failed. Last error: ${lastError?.message || 'Unknown error'}`);
  }

  /**
   * Analyze OBD-II data for additional insights
   * @param {string} obdData - OBD-II CSV data
   * @returns {Object} OBD analysis results
   */
  analyzeOBDData(obdData) {
    if (!obdData) {
      return {
        hasData: false,
        summary: 'No OBD-II data provided',
        issues: [],
        recommendations: []
      };
    }

    try {
      // Parse CSV data
      const lines = obdData.split('\n');
      const headers = lines[0].split(',');
      const data = lines.slice(1).map(line => {
        const values = line.split(',');
        const row = {};
        headers.forEach((header, index) => {
          row[header.trim()] = values[index] ? values[index].trim() : '';
        });
        return row;
      });

      const issues = [];
      const recommendations = [];

      // Analyze common OBD parameters and critical codes
      data.forEach(row => {
        // Check for DTCs (Diagnostic Trouble Codes)
        Object.keys(row).forEach(key => {
          const value = row[key];
          if (value && typeof value === 'string') {
            // Look for DTC patterns (P0xxx, P1xxx, P2xxx, etc.)
            const dtcMatch = value.match(/(P[0-9A-F]{4}|C[0-9A-F]{4}|B[0-9A-F]{4}|U[0-9A-F]{4})/gi);
            if (dtcMatch) {
              dtcMatch.forEach(dtc => {
                const code = dtc.toUpperCase();
                if (code.startsWith('P0')) {
                  issues.push(`Critical Engine Code: ${code}`);
                  recommendations.push('Immediate engine diagnosis required');
                } else if (code.startsWith('P1')) {
                  issues.push(`Engine Code: ${code}`);
                  recommendations.push('Engine system needs attention');
                } else if (code.startsWith('C0') || code.startsWith('C1')) {
                  issues.push(`Chassis Code: ${code}`);
                  recommendations.push('Chassis system inspection needed');
                } else if (code.startsWith('B0') || code.startsWith('B1')) {
                  issues.push(`Body Code: ${code}`);
                  recommendations.push('Body control module issue');
                } else if (code.startsWith('U0') || code.startsWith('U1')) {
                  issues.push(`Network Code: ${code}`);
                  recommendations.push('Communication system problem');
                }
              });
            }
          }
        });

        // Check engine temperature
        if (row['Engine Coolant Temperature'] && parseFloat(row['Engine Coolant Temperature']) > 100) {
          issues.push('High engine temperature detected');
          recommendations.push('Check cooling system');
        }

        // Check fuel system
        if (row['Fuel System Status'] && row['Fuel System Status'].includes('Open')) {
          issues.push('Fuel system running in open loop');
          recommendations.push('Check oxygen sensors and fuel system');
        }

        // Check engine load
        if (row['Calculated Load Value'] && parseFloat(row['Calculated Load Value']) > 80) {
          issues.push('High engine load detected');
          recommendations.push('Check for engine performance issues');
        }

        // Check oxygen sensor readings
        if (row['O2 Sensor 1'] && parseFloat(row['O2 Sensor 1']) < 0.1) {
          issues.push('Oxygen sensor 1 reading low');
          recommendations.push('Replace oxygen sensor 1');
        }

        // Check catalytic converter efficiency
        if (row['Catalyst Temperature'] && parseFloat(row['Catalyst Temperature']) > 900) {
          issues.push('High catalytic converter temperature');
          recommendations.push('Check catalytic converter efficiency');
        }

        // Check misfire detection
        if (row['Misfire Count'] && parseInt(row['Misfire Count']) > 0) {
          issues.push(`${row['Misfire Count']} engine misfires detected`);
          recommendations.push('Check ignition system and fuel delivery');
        }
      });

      return {
        hasData: true,
        summary: issues.length > 0 ? 
          `OBD-II analysis found ${issues.length} potential issues` : 
          'OBD-II data shows normal operation',
        issues: issues,
        recommendations: recommendations,
        dataPoints: data.length
      };
    } catch (error) {
      console.error('Error analyzing OBD data:', error);
      return {
        hasData: false,
        summary: 'Error parsing OBD-II data',
        issues: [],
        recommendations: ['Please check OBD-II data format']
      };
    }
  }

  /**
   * Generate comprehensive vehicle report from images and data
   * @param {Object} carData - Car information
   * @param {Object} images - Image URLs object
   * @param {string} obdData - OBD-II data (optional)
   * @returns {Promise<Object>} AI-generated report
   */
  async generateVehicleReport(carData, images, obdData = null) {
    if (!this.isInitialized) {
      throw new Error('AI Report Service not available. Please check OpenRouter API configuration.');
    }

    try {
      // Collect and normalize images (upload base64 to Cloudinary to ensure stable URLs)
      const { uploadBase64Image } = require('../utils/cloudinary');
      const imageUrls = [];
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
      if (images.interior) {
        for (const imageData of Object.values(images.interior)) {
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
      if (images.dashboard) {
        const dashboardVal = typeof images.dashboard === 'string' ? images.dashboard : images.dashboard.url;
        if (dashboardVal) {
          if (dashboardVal.startsWith('data:')) {
            const uploaded = await uploadBase64Image(dashboardVal, 'car-marketplace/ai-report');
            pushUrl(uploaded);
          } else {
            pushUrl(dashboardVal);
          }
        }
      }

      // Analyze OBD data if provided
      const obdAnalysis = this.analyzeOBDData(obdData);

      // If no images are provided, we'll still generate a report based on car data and OBD analysis
      if (imageUrls.length === 0) {
        console.log('No images provided, generating text-only analysis');
        return this.generateTextOnlyReport(carData, obdAnalysis);
      }

      console.log(`Processing ${imageUrls.length} images with real AI analysis`);
      console.log('Image URLs found:', imageUrls.length > 0 ? 'Yes' : 'No');
      if (imageUrls.length > 0) {
        console.log('First image preview:', imageUrls[0].substring(0, 100) + '...');
      }

      // Get real market prices once (cache key based on car data)
      const priceCacheKey = `${carData.brand}-${carData.model}-${carData.year}`;
      if (!this._priceCache) this._priceCache = new Map();
      
      let priceData;
      if (this._priceCache.has(priceCacheKey)) {
        console.log('Using cached price data');
        priceData = this._priceCache.get(priceCacheKey);
      } else {
        console.log('Fetching real market prices...');
        priceData = await priceScrapingService.scrapeCarPrices(carData);
        console.log('Price data received:', priceData);
        // Cache for 5 minutes
        this._priceCache.set(priceCacheKey, priceData);
        setTimeout(() => this._priceCache.delete(priceCacheKey), 5 * 60 * 1000);
      }

      const prompt = `
        CRITICAL: You MUST analyze the actual images provided. DO NOT use generic descriptions or fallback data. 
        Describe EXACTLY what you see in each image. If you cannot see something clearly, say so explicitly.
        DO NOT make up or hallucinate details. Base your analysis ONLY on what is visible in the images.
        
        Analyze these car images and generate a comprehensive vehicle condition report.
        
        Car Information:
        - Brand: ${carData.brand}
        - Model: ${carData.model}
        - Year: ${carData.year}
        - Mileage: ${carData.mileage} km (PROVIDED BY SELLER)
        - Fuel Type: ${carData.fuelType}
        - Transmission: ${carData.transmission}
        - Color: ${carData.color}
        - Location: ${carData.location?.city || 'Unknown'}
        
        OBD-II Analysis:
        - Has OBD Data: ${obdAnalysis.hasData}
        - Summary: ${obdAnalysis.summary}
        - Issues Found: ${obdAnalysis.issues.join(', ') || 'None'}
        - Recommendations: ${obdAnalysis.recommendations.join(', ') || 'None'}
        
        Please analyze the images and return ONLY a JSON object with this exact format:
        {
          "individualImageAnalysis": {
            "frontView": "MANDATORY: Describe EXACTLY what is in the image. If a person, describe them. If wrong car, describe that car.",
            "backView": "MANDATORY: Describe EXACTLY what is in the image. If a person, describe them. If wrong car, describe that car.", 
            "leftSide": "MANDATORY: Describe EXACTLY what is in the image. If a person, describe them. If wrong car, describe that car.",
            "rightSide": "MANDATORY: Describe EXACTLY what is in the image. If a person, describe them. If wrong car, describe that car.",
            "frontSeats": "MANDATORY: Describe EXACTLY what is in the image. If a person, describe them. If wrong car interior, describe what you see.",
            "backSeats": "MANDATORY: Describe EXACTLY what is in the image. If a person, describe them. If wrong car interior, describe what you see.",
            "dashboard": "MANDATORY: Describe EXACTLY what is in the image. If wrong dashboard or different car, describe that dashboard/car."
          },
          "imageConsistencyCheck": {
            "allImagesSameVehicle": "boolean - do all images show the same vehicle?",
            "locationConsistency": "boolean - do images appear to be taken in the same location?",
            "lightingConsistency": "boolean - do images have consistent lighting conditions?",
            "discrepancies": ["array of specific discrepancies found between images"],
            "suspiciousContent": ["array of any suspicious or inappropriate content found"],
            "imageQualityIssues": ["array of any image quality problems detected"]
          },
          "vehicleInfo": {
            "brand": "string",
            "model": "string", 
            "year": "number",
            "color": "string",
            "confidence": "number (0-1)"
          },
          "exteriorCondition": {
            "overall": "Excellent|Good|Fair|Poor",
            "paint": "specific description of what you see in the paint (10-15 words)",
            "body": "specific description of body condition you observe (10-15 words)",
            "tires": "specific description of tire condition visible (10-15 words)",
            "glass": "specific description of glass/windshield condition (10-15 words)",
            "damage": ["array of specific damages found"]
          },
          "interiorCondition": {
            "overall": "Excellent|Good|Fair|Poor",
            "seats": "specific description of seat condition you see (10-15 words)",
            "dashboard": "specific description of dashboard condition visible (10-15 words)",
            "steering": "specific description of steering wheel condition (10-15 words)",
            "damage": ["array of specific damages found"]
          },
          "conditionScore": {
            "exterior": "number (1-10)",
            "interior": "number (1-10)",
            "overall": "number (1-10)"
          },
          "priceAssessment": {
            "marketPrice": "number (estimated market value)",
            "conditionAdjustment": "number (percentage adjustment)",
            "suggestedRange": {
              "min": "number",
              "max": "number"
            },
            "confidence": "number (0-1)"
          },
          "summary": "string (2-3 sentences about overall condition and value)",
          "obdAnalysis": {
            "hasData": "boolean",
            "summary": "string",
            "issues": ["array of issues found"],
            "recommendations": ["array of recommendations"],
            "dataPoints": "number"
          },
          "odometerAnalysis": {
            "imageReading": "number (odometer reading from image)",
            "providedReading": "number (seller provided mileage)",
            "match": "boolean (if readings match within 1000km)",
            "discrepancy": "number (difference in km)",
            "confidence": "number (0-1, confidence in image reading)",
            "notes": "string (specific observations about odometer display)"
          },
          "imageIntegrity": {
            "tamperingDetected": "boolean",
            "tamperingConfidence": "number (0-1)",
            "tamperingDetails": ["array of specific tampering indicators found"],
            "imageQuality": "Excellent|Good|Fair|Poor",
            "suspiciousElements": ["array of suspicious elements detected"],
            "recommendations": ["array of recommendations for image verification"]
          }
        }
        
        **INDIVIDUAL IMAGE ANALYSIS REQUIREMENTS:**
        - CRITICAL: You MUST describe what you ACTUALLY see, even if it's wrong
        - Example: If "dashboard" image shows a person's photo, write: "Photo of a person (man/woman) wearing [clothing], standing [pose]. NOT a dashboard image."
        - Example: If "dashboard" shows wrong car's dashboard, write: "Dashboard from different vehicle showing [what you see]. Does not match expected car."
        - For each image, describe EXACTLY: objects, people, vehicles, backgrounds, lighting, colors, clothing, facial features
        - If person: describe gender, appearance, clothing, pose, expression, identifying features
        - If celebrity: mention by name (e.g., "Shah Rukh Khan")
        - If random person: describe their appearance, clothing, features in detail
        - If wrong content: explicitly state "This image shows [wrong content], NOT the expected [expected content]"
        - For dashboard: describe EXACTLY what's shown (e.g., "Person's portrait photo" OR "Different car's dashboard" OR "Rear view of car")
        - NEVER write "No image provided" - always describe the actual content
        - Be explicit: "WRONG IMAGE: This is [X] when it should be [Y]"
        
        **IMAGE CONSISTENCY CHECKS:**
        - Verify all exterior images show the same vehicle (same color, model, damage patterns)
        - Check if interior images match the exterior vehicle type
        - Look for consistent lighting conditions across images
        - Verify images appear to be taken in the same location/setting
        - Flag any major discrepancies between images
        - Check for watermarks, logos, or signs that might indicate stock photos
        
        Be thorough in your analysis. Look for and DESCRIBE SPECIFICALLY what you see:
        - Paint condition: scratches, dents, rust, fading, chips, or pristine finish
        - Interior wear: seat condition, dashboard cracks, steering wheel wear, stains
        - Tire condition: tread depth, sidewall damage, uneven wear patterns
        - Glass condition: cracks, chips, scratches, tinting condition
        - Overall maintenance level: cleanliness, care signs, neglect indicators
        - Any visible damage or issues: be specific about location and severity
        
        **CRITICAL**: Write unique, image-specific descriptions. Avoid generic phrases like "good condition" or "well maintained". 
        Instead, describe exactly what you observe: "Minor scratches on front bumper", "Driver seat shows wear on left bolster", 
        "Dashboard has small crack near air vent", "Tires show uneven wear on rear left".
        
        **ODOMETER ANALYSIS**:
        - Look for odometer readings in dashboard images
        - Compare the displayed mileage with the provided mileage (${carData.mileage} km)
        - Note any discrepancies or inconsistencies
        - Check if odometer display appears tampered with or altered
        - Assess image clarity for odometer reading accuracy
        
        **IMAGE INTEGRITY CHECK**:
        - Look for signs of image tampering, editing, or manipulation
        - Check for inconsistent lighting, shadows, or reflections
        - Look for cloned areas, copy-paste artifacts, or digital alterations
        - Assess overall image quality and authenticity
        - Note any suspicious elements that might indicate fake images
        
        **REAL MARKET PRICE DATA:**
        ${priceData && priceData.scrapedBasePrice && priceData.scrapedBasePrice > 0 ? `
        - Scraped Base Price: ${priceData.scrapedBasePrice.toLocaleString()} PKR
        - Suggested Price: ${priceData.suggestedPrice ? priceData.suggestedPrice.toLocaleString() : priceData.scrapedBasePrice.toLocaleString()} PKR
        - Confidence Range: ${priceData.confidenceRange?.min ? priceData.confidenceRange.min.toLocaleString() : 'N/A'} - ${priceData.confidenceRange?.max ? priceData.confidenceRange.max.toLocaleString() : 'N/A'} PKR
        
        **PRICING INSTRUCTIONS:**
        - Use the REAL market price data provided above as your base
        - For a ${carData.year} ${carData.brand} ${carData.model}, the market price should be around ${priceData.scrapedBasePrice.toLocaleString()} PKR
        - **CRITICAL**: Use the actual scraped price (${priceData.scrapedBasePrice.toLocaleString()} PKR) as your market price
        - Provide a REALISTIC price range with DIFFERENT minimum and maximum values
        - Minimum price should be 10-15% below the scraped market price
        - Maximum price should be 5-10% above the scraped market price
        - The price range should have at least 15-25% difference between min and max
        - Apply condition adjustments: Excellent: +5%, Good: 0%, Fair: -10%, Poor: -20%
        - Use Pakistani Rupees (PKR) as currency
        - **USE THE REAL SCRAPED PRICE - DO NOT ESTIMATE!**
        ` : `
        **PRICING INSTRUCTIONS (Market data unavailable - estimate based on vehicle specs):**
        - For a ${carData.year} ${carData.brand} ${carData.model} in Pakistan
        - Consider: Year (${carData.year}), Mileage (${carData.mileage} km), Fuel Type (${carData.fuelType}), Transmission (${carData.transmission})
        - Research typical market prices for this vehicle in Pakistan
        - Provide a realistic price range based on vehicle condition
        - Apply condition adjustments: Excellent: +5%, Good: 0%, Fair: -10%, Poor: -20%
        - Use Pakistani Rupees (PKR) as currency
        - Provide MINIMUM and MAXIMUM values that differ by at least 15-25%
        `}
        
        IMPORTANT: Include the OBD-II analysis data in your response. If OBD data is available, 
        factor it into the condition assessment and pricing. OBD issues should lower the condition score.
      `;

      let report = null;
      const apiResponse = await this.callOpenRouterAPI(imageUrls, prompt);
      report = this.extractJSONFromResponse(apiResponse.content);
      
      if (report && typeof report === 'object') {
        // Sanitize the report data to ensure schema compliance
        const sanitizedReport = this.sanitizeAIReport(report);
        
        // Add OBD analysis to the report
        sanitizedReport.obdAnalysis = obdAnalysis;
        
        // Integrate CSE base price and penalty breakdown
        // Use AI-provided price if available, otherwise fall back to scraped price
        const aiMarketPrice = sanitizedReport?.priceAssessment?.marketPrice;
        const scrapedPrice = Number(priceData?.scrapedBasePrice || priceData?.suggestedPrice || 0);
        const basePrice = aiMarketPrice && aiMarketPrice > 0 ? aiMarketPrice : scrapedPrice;
        
        const overallScore = sanitizedReport?.conditionScore?.overall || 7.5;
        const priceBreakdown = this.calculatePricePenalties(
          carData,
          images,
          obdAnalysis,
          basePrice,
          overallScore
        );

        // Update priceAssessment to reflect deductions and final range around final price
        if (!sanitizedReport.priceAssessment) sanitizedReport.priceAssessment = {};
        
        // Use AI-provided market price if available and valid, otherwise use calculated base
        sanitizedReport.priceAssessment.marketPrice = (aiMarketPrice && aiMarketPrice > 0) 
          ? aiMarketPrice 
          : priceBreakdown.baseMarketPrice;
        
        // Use AI-provided range if available and valid, otherwise calculate from breakdown
        if (sanitizedReport.priceAssessment.suggestedRange && 
            sanitizedReport.priceAssessment.suggestedRange.min > 0 && 
            sanitizedReport.priceAssessment.suggestedRange.max > 0 &&
            sanitizedReport.priceAssessment.suggestedRange.max > sanitizedReport.priceAssessment.suggestedRange.min) {
          // AI provided valid range, keep it
        } else {
          // No valid range from AI, calculate from breakdown
          const finalPrice = priceBreakdown.finalSuggestedPrice;
          sanitizedReport.priceAssessment.suggestedRange = {
            min: Math.max(0, Math.floor(finalPrice * 0.9)),
            max: Math.max(0, Math.floor(finalPrice * 1.1))
          };
        }
        
        // Use negative conditionAdjustment to reflect deductions (percent-only components)
        const percentOnlyTotal = priceBreakdown.percentageBreakdown.damageImpact
          + priceBreakdown.percentageBreakdown.obdImpact
          + priceBreakdown.percentageBreakdown.missingImagesImpact
          + priceBreakdown.percentageBreakdown.missingOBDImpact;
        sanitizedReport.priceAssessment.conditionAdjustment = -Math.round(percentOnlyTotal);
        sanitizedReport.priceAssessment.confidence = sanitizedReport.priceAssessment.confidence || 0.75;

        // Attach full breakdown
        sanitizedReport.priceBreakdown = priceBreakdown;

        // Add metadata
        sanitizedReport.generatedAt = new Date().toISOString();
        sanitizedReport.imageCount = imageUrls.length;
        sanitizedReport.aiModel = apiResponse.modelName || 'free-model';
        return sanitizedReport;
      } else {
        throw new Error('AI response not in expected format');
      }
    } catch (error) {
      console.error('Error generating AI report:', error);
      throw new Error(`Failed to generate AI report: ${error.message}`);
    }
  }


  /**
   * Generate text-only report when no images are available
   * @param {Object} carData - Car information
   * @param {Object} obdAnalysis - OBD analysis results
   * @returns {Object} Text-only report
   */
  async generateTextOnlyReport(carData, obdAnalysis) {
    // Use cached price data if available, otherwise fetch
    const priceCacheKey = `${carData.brand}-${carData.model}-${carData.year}`;
    if (!this._priceCache) this._priceCache = new Map();
    
    let priceData;
    if (this._priceCache.has(priceCacheKey)) {
      console.log('Using cached price data for text-only report');
      priceData = this._priceCache.get(priceCacheKey);
    } else {
      console.log('Fetching real market prices for text-only report...');
      priceData = await priceScrapingService.scrapeCarPrices(carData);
      console.log('Price data received for text-only report:', priceData);
      // Cache for 5 minutes
      this._priceCache.set(priceCacheKey, priceData);
      setTimeout(() => this._priceCache.delete(priceCacheKey), 5 * 60 * 1000);
    }
    
    // Use the scraped price as base
    const suggestedPrice = priceData.scrapedBasePrice;

    // Adjust condition based on OBD analysis
    let conditionScore = 7.5;
    let conditionAdjustment = 0;
    
    if (obdAnalysis.hasData) {
      if (obdAnalysis.issues.length > 0) {
        conditionScore -= obdAnalysis.issues.length * 0.5;
        conditionAdjustment = -Math.min(15, obdAnalysis.issues.length * 3);
      } else {
        conditionScore += 0.5;
        conditionAdjustment = 5;
      }
    }

    const textOnlyReport = {
      vehicleInfo: {
        brand: carData.brand,
        model: carData.model,
        year: carData.year,
        color: carData.color || 'Unknown',
        confidence: 0.7
      },
      exteriorCondition: {
        overall: conditionScore >= 8 ? 'Good' : conditionScore >= 6 ? 'Fair' : 'Poor',
        paint: 'Visual inspection required for accurate paint condition assessment',
        body: 'Body condition cannot be determined without image analysis',
        tires: 'Tire condition and tread depth need physical inspection',
        glass: 'Windshield and glass condition require visual examination',
        damage: obdAnalysis.hasData && obdAnalysis.issues.length > 0 ? 
          ['OBD data indicates potential mechanical issues requiring inspection'] : []
      },
      interiorCondition: {
        overall: conditionScore >= 8 ? 'Good' : conditionScore >= 6 ? 'Fair' : 'Poor',
        seats: 'Seat condition and wear patterns need visual inspection',
        dashboard: 'Dashboard condition and functionality require image analysis',
        steering: 'Steering wheel condition and wear need physical examination',
        damage: []
      },
      conditionScore: {
        exterior: Math.max(1, Math.min(10, conditionScore)),
        interior: Math.max(1, Math.min(10, conditionScore)),
        overall: Math.max(1, Math.min(10, conditionScore))
      },
      priceAssessment: {
        marketPrice: suggestedPrice,
        conditionAdjustment: conditionAdjustment,
        suggestedRange: {
          min: Math.floor(suggestedPrice * (1 + conditionAdjustment/100) * 0.85),
          max: Math.floor(suggestedPrice * (1 + conditionAdjustment/100) * 1.15)
        },
        confidence: 0.6
      },
      summary: `This ${carData.year} ${carData.brand} ${carData.model} requires visual inspection for accurate assessment. ${obdAnalysis.hasData ? 
        (obdAnalysis.issues.length > 0 ? 
          `OBD scan revealed ${obdAnalysis.issues.length} mechanical issues that impact vehicle value and reliability.` : 
          'OBD diagnostics show all systems operating within normal parameters.') : 
        'No diagnostic data available for mechanical condition evaluation.'} Professional inspection recommended before purchase.`,
      obdAnalysis: obdAnalysis,
      odometerAnalysis: {
        imageReading: null,
        providedReading: carData.mileage,
        match: null,
        discrepancy: null,
        confidence: 0,
        notes: 'Odometer reading cannot be verified without dashboard images'
      },
      imageIntegrity: {
        tamperingDetected: false,
        tamperingConfidence: 0,
        tamperingDetails: [],
        imageQuality: 'Unknown',
        suspiciousElements: [],
        recommendations: ['Visual inspection required for image integrity assessment']
      },
      generatedAt: new Date().toISOString(),
      imageCount: 0,
      aiModel: 'text-analysis-gemini'
    };
    
    // Sanitize the text-only report
    return this.sanitizeAIReport(textOnlyReport);
  }

  /**
   * Check if the service is properly initialized
   * @returns {boolean} True if initialized, false otherwise
   */
  isReady() {
    return this.isInitialized;
  }
}

module.exports = new AIReportService();
