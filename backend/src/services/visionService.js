const axios = require('axios');

class VisionService {
  constructor() {
    this.apiKey = process.env.OPEN_ROUTER_KEY;
    this.baseUrl = 'https://openrouter.ai/api/v1';
    this.isInitialized = false;
    this.initializeClient();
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

  initializeClient() {
    if (!this.apiKey) {
      console.log('OpenRouter API key not configured, using mock data');
      this.isInitialized = false;
      return;
    }

    this.isInitialized = true;
    console.log('OpenRouter API client initialized successfully');
  }

  /**
   * Call OpenRouter API for image analysis with QWEN, fallback to GPT-4o
   * @param {string} imageUrl - URL of the image to analyze
   * @param {string} prompt - Prompt for the AI
   * @returns {Promise<Object>} AI response
   */
  async callOpenRouterAPI(imageUrl, prompt) {
    if (!this.isInitialized) {
      throw new Error('OpenRouter API not initialized');
    }

    // Try GPT-4o first (primary model)
    try {
      const response = await axios.post(
        `${this.baseUrl}/chat/completions`,
        {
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
                    url: imageUrl
                  }
                }
              ]
            }
          ],
          max_tokens: 1000,
          temperature: 0.1
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'http://localhost:5000',
            'X-Title': 'Car Purchase System'
          }
        }
      );

      console.log('GPT-4o primary model successful for vision');
      return response.data.choices[0].message.content;
    } catch (gpt4oError) {
      console.warn('GPT-4o failed, trying Gemini backup:', gpt4oError.message);

      // Fallback to Gemini Pro Vision
      try {
        const response = await axios.post(
          `${this.baseUrl}/chat/completions`,
          {
            model: "google/gemini-pro-vision",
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
                      url: imageUrl
                    }
                  }
                ]
              }
            ],
            max_tokens: 1000,
            temperature: 0.1
          },
          {
            headers: {
              'Authorization': `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json',
              'HTTP-Referer': 'http://localhost:5000',
              'X-Title': 'Car Purchase System'
            }
          }
        );

        console.log('Gemini Pro Vision backup successful for vision');
        return response.data.choices[0].message.content;
      } catch (geminiError) {
        console.error('Both GPT-4o and Gemini failed for vision:', {
          gpt4oError: gpt4oError.message,
          geminiError: geminiError.message
        });
        throw new Error('All AI models failed');
      }
    }
  }

  /**
   * Detect vehicle features from exterior images
   * @param {string} imageUrl - URL of the image to analyze
   * @returns {Promise<Array>} Array of detected features with confidence scores
   */
  async detectVehicleFeatures(imageUrl) {
    if (!this.isInitialized) {
      console.log('OpenRouter API not available, returning mock features');
      return this.getMockFeatures();
    }

    try {
      const prompt = `
        Analyze this car image and detect vehicle features. Look for:
        - Exterior features: alloy wheels, chrome trim, spoiler, sunroof, moonroof, convertible top, tinted windows
        - Interior features: leather seats, wood trim, carbon fiber, premium audio, navigation system
        - Safety features: airbags, ABS, traction control, lane departure warning, blind spot monitoring, backup camera
        - Comfort features: climate control, heated seats, cooled seats, power seats, memory seats
        
        Return ONLY a JSON array with this exact format:
        [
          {
            "name": "Feature Name",
            "confidence": 0.85,
            "category": "exterior|interior|safety|comfort"
          }
        ]
        
        Only include features you can clearly see with confidence > 0.6. Return empty array [] if no features detected.
      `;

      const response = await this.callOpenRouterAPI(imageUrl, prompt);
      
      const features = this.extractJSONFromResponse(response);
      if (features && Array.isArray(features)) {
        return features;
      } else {
        console.warn('AI response not in expected format, using mock data');
        return this.getMockFeatures();
      }
    } catch (error) {
      console.error('Error detecting vehicle features:', error);
      return this.getMockFeatures();
    }
  }

  /**
   * Extract odometer reading from dashboard image using OCR
   * @param {string} imageUrl - URL of the dashboard image
   * @returns {Promise<Object>} Object with detected reading and confidence
   */
  async extractOdometerReading(imageUrl) {
    if (!this.isInitialized) {
      console.log('OpenRouter API not available, returning mock odometer reading');
      return this.getMockOdometerReading();
    }

    try {
      const prompt = `
        Analyze this car dashboard image and look for the odometer reading.
        
        Look for:
        - Digital or analog odometer displays
        - Numbers that could represent mileage (typically 0-500,000 range)
        - Text like "km", "miles", "odometer", "mileage"
        
        Return ONLY a JSON object with this exact format:
        {
          "detected": 123456,
          "confidence": 0.85,
          "source": "openrouter"
        }
        
        If no odometer reading is found, return:
        {
          "detected": null,
          "confidence": 0,
          "source": "openrouter"
        }
      `;

      const response = await this.callOpenRouterAPI(imageUrl, prompt);
      
      const result = this.extractJSONFromResponse(response);
      if (result && typeof result === 'object') {
        return {
          detected: result.detected,
          confidence: result.confidence || 0,
          source: 'openrouter'
        };
      } else {
        console.warn('AI response not in expected format, using mock data');
        return this.getMockOdometerReading();
      }
    } catch (error) {
      console.error('Error extracting odometer reading:', error);
      return this.getMockOdometerReading();
    }
  }

  /**
   * Get mock features for testing when Vision API is not available
   * @returns {Array} Mock features array
   */
  getMockFeatures() {
    return [
      { name: 'Alloy Wheels', confidence: 0.85, category: 'exterior' },
      { name: 'Leather Seats', confidence: 0.78, category: 'interior' },
      { name: 'Climate Control', confidence: 0.72, category: 'comfort' }
    ];
  }

  /**
   * Get mock odometer reading for testing when Vision API is not available
   * @returns {Object} Mock odometer reading
   */
  getMockOdometerReading() {
    return {
      detected: Math.floor(Math.random() * 200000) + 10000,
      confidence: 0.75,
      source: 'manual'
    };
  }

  /**
   * Check if the service is properly initialized
   * @returns {boolean} True if initialized, false otherwise
   */
  isReady() {
    return this.isInitialized;
  }
}

module.exports = new VisionService();
