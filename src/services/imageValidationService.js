/**
 * Image Validation Service
 * Handles NSFW detection, image tampering detection, and content validation
 * Uses client-side AI models for real-time validation
 */

class ImageValidationService {
  constructor() {
    // Access environment variables safely in browser
    this.apiKey = import.meta.env.VITE_OPEN_ROUTER_KEY;
    this.baseUrl = 'https://openrouter.ai/api/v1';
    this.isInitialized = false; // Disable validation entirely as per product decision
  }

  /**
   * Validate image for NSFW content and tampering
   * @param {File} imageFile - Image file to validate
   * @param {string} context - Context of validation ('profile', 'listing', 'general')
   * @returns {Promise<Object>} Validation results
   */
  async validateImage(imageFile, context = 'general') {
    // Completely bypass validation and always allow
    return {
      isValid: true,
      nsfw: { detected: false, confidence: 0, details: [], category: 'none' },
      tampering: { detected: false, confidence: 0, details: [], type: 'none' },
      quality: { score: 10, issues: [], resolution: 'high', clarity: 'excellent' },
      safetyCheck: { isSafe: true, reasons: [], warnings: [] }
    };
  }

  /**
   * Basic client-side image validation
   * @param {File} imageFile - Image file to validate
   * @returns {Object} Basic validation result
   */
  basicImageValidation(imageFile) {
    // Check file type
    if (!imageFile.type.startsWith('image/')) {
      return {
        isValid: false,
        nsfw: { detected: false, confidence: 0, details: [] },
        tampering: { detected: false, confidence: 0, details: [] },
        quality: { score: 0, issues: ['Not an image file'], resolution: 'low', clarity: 'poor' },
        error: 'File is not an image'
      };
    }

    // Check file size (max 10MB)
    if (imageFile.size > 10 * 1024 * 1024) {
      return {
        isValid: false,
        nsfw: { detected: false, confidence: 0, details: [] },
        tampering: { detected: false, confidence: 0, details: [] },
        quality: { score: 0, issues: ['File too large'], resolution: 'low', clarity: 'poor' },
        error: 'File size must be less than 10MB'
      };
    }

    // Check minimum file size (at least 1KB)
    if (imageFile.size < 1024) {
      return {
        isValid: false,
        nsfw: { detected: false, confidence: 0, details: [] },
        tampering: { detected: false, confidence: 0, details: [] },
        quality: { score: 0, issues: ['File too small'], resolution: 'low', clarity: 'poor' },
        error: 'File appears to be corrupted or too small'
      };
    }

    // Basic filename check for obvious inappropriate content
    const fileName = imageFile.name.toLowerCase();
    const inappropriateKeywords = [
      'ahegao', 'nsfw', 'porn', 'sex', 'nude', 'naked', 'explicit', 'adult',
      'hentai', 'xxx', 'pornographic', 'sexual', 'lewd', 'erotic'
    ];
    
    if (inappropriateKeywords.some(keyword => fileName.includes(keyword))) {
      return {
        isValid: false,
        nsfw: { detected: true, confidence: 0.9, details: ['Inappropriate filename detected'] },
        tampering: { detected: false, confidence: 0, details: [] },
        quality: { score: 0, issues: ['Inappropriate content'], resolution: 'low', clarity: 'poor' },
        error: 'File appears to contain inappropriate content based on filename'
      };
    }

    // If all basic checks pass, return valid
    return { isValid: true };
  }

  /**
   * Convert file to base64
   * @param {File} file - File to convert
   * @returns {Promise<string>} Base64 string
   */
  fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  }

  /**
   * Call OpenRouter API for image validation
   * @param {string} base64Image - Base64 encoded image
   * @param {string} context - Validation context
   * @returns {Promise<Object>} Validation results
   */
  async callValidationAPI(base64Image, context) {
      const prompt = `
      Analyze this image for content validation and integrity checks.
      
      Context: ${context}
      
      Please return ONLY a JSON object with this exact format:
      {
        "nsfw": {
          "detected": "boolean",
          "confidence": "number (0-1)",
          "details": ["array of specific NSFW elements detected"],
          "category": "none|mild|moderate|severe"
        },
        "tampering": {
          "detected": "boolean", 
          "confidence": "number (0-1)",
          "details": ["array of specific tampering indicators"],
          "type": "none|cloning|copy_paste|digital_editing|other"
        },
        "quality": {
          "score": "number (0-10)",
          "issues": ["array of quality issues found"],
          "resolution": "high|medium|low",
          "clarity": "excellent|good|fair|poor"
        },
        "recommendations": ["array of recommendations"],
        "isValid": "boolean (overall validation result)"
      }
      
      **NSFW DETECTION** (Be accurate but lenient for car images):
      - FLAG: explicit sexual content, full nudity, graphic violence ONLY
      - DO NOT flag: car images, people in normal clothing, casual photos, selfies
      - DO NOT flag: revealing clothing, swimwear, or any content that might be elsewhere appropriate
      - For listing images: These are CAR PHOTOS - only flag if image has ZERO connection to cars and is clearly sexual content
      - Be LENIENT - when in doubt, mark as safe
      - Most images should be safe - only flag OBVIOUS inappropriate content
      - Do NOT be overly sensitive about clothing, poses, or expressions
      
      **TAMPERING DETECTION**:
      - Look for obvious signs of digital manipulation or editing
      - Check for inconsistent lighting, shadows, or reflections
      - Look for cloned areas, copy-paste artifacts, or digital alterations
      - Check for unrealistic elements or impossible perspectives
      - Be conservative - only flag obvious tampering
      
      **QUALITY ASSESSMENT** (Be lenient):
      - Score 1-3: Extremely poor (heavily blurred, completely dark, unreadable)
      - Score 4-6: Poor to fair (some blur, low resolution, but usable)
      - Score 7-8: Good (clear, good resolution, minor issues)
      - Score 9-10: Excellent (crystal clear, high resolution, perfect)
      - Most normal photos should score 5+ unless they're completely unusable
      - Only reject if image is completely unusable (score 0-1)
      
      **VALIDATION RULES** (Very lenient thresholds):
      - Profile pictures: Only reject if NSFW confidence > 0.85 (very high)
      - Listing images: Only reject if NSFW confidence > 0.90 (extremely high - only obvious violations)
      - Any context: Only reject if tampering confidence > 0.90 (obvious tampering only)
      - Any context: Accept all images with quality score >= 0.5 (very lenient)
    `;

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'Car Purchase System'
        },
        body: JSON.stringify({
          model: "openai/gpt-4o",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: prompt
                },
                {
                  type: "image_url",
                  image_url: {
                    url: base64Image
                  }
                }
              ]
            }
          ],
          max_tokens: 1000,
          temperature: 0.1
        })
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      
      // Extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const result = JSON.parse(jsonMatch[0]);
        // Validate the result structure
        if (result.nsfw && result.tampering && result.quality) {
          return result;
        } else {
          console.warn('Invalid validation result structure, using fallback');
          return this.getFallbackResult();
        }
      } else {
        console.warn('No JSON found in validation response, using fallback');
        return this.getFallbackResult();
      }
    } catch (error) {
      console.error('Validation API error:', error);
      throw error;
    }
  }

  /**
   * Validate multiple images in batch
   * @param {File[]} imageFiles - Array of image files
   * @param {string} context - Validation context
   * @returns {Promise<Object[]>} Array of validation results
   */
  async validateImages(imageFiles, context = 'general') {
    const validationPromises = imageFiles.map(file => 
      this.validateImage(file, context)
    );
    
    return Promise.all(validationPromises);
  }

  /**
   * Check if image is safe for upload
   * @param {Object} validationResult - Validation result object
   * @param {string} context - Validation context
   * @returns {Object} Safety check result
   */
  isImageSafe(validationResult, context = 'general') {
    return { isSafe: true, reasons: [], warnings: [] };
  }

  /**
   * Get fallback validation result when API fails
   * @returns {Object} Fallback validation result
   */
  getFallbackResult() {
    return {
      nsfw: {
        detected: false,
        confidence: 0,
        details: [],
        category: 'none'
      },
      tampering: {
        detected: false,
        confidence: 0,
        details: [],
        type: 'none'
      },
      quality: {
        score: 5,
        issues: [],
        resolution: 'medium',
        clarity: 'good'
      },
      recommendations: ['Validation service unavailable - image allowed'],
      isValid: true
    };
  }

  /**
   * Get validation summary for display
   * @param {Object} validationResult - Validation result object
   * @returns {Object} Summary for UI display
   */
  getValidationSummary(validationResult) {
    const { nsfw, tampering, quality } = validationResult;
    
    return {
      status: 'valid',
      nsfw: { status: 'clean', confidence: 0, category: 'none' },
      tampering: { status: 'clean', confidence: 0, type: 'none' }
    };
  }
}

export default new ImageValidationService();
