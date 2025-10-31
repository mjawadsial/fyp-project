const axios = require('axios');

class PriceScrapingService {
  constructor() {
    this.apiKey = process.env.OPEN_ROUTER_KEY;
    this.baseUrl = 'https://openrouter.ai/api/v1';
    this.googleCseKey = process.env.GOOGLE_CSE_KEY;
    this.googleCseCx = process.env.GOOGLE_CSE_CX;
    this.isInitialized = false;
    this.initializeClient();
  }
  async fetchPakWheelsPrice(url) {
    try {
      const resp = await axios.get(url, { timeout: 8000, headers: { 'User-Agent': 'Mozilla/5.0' } });
      const html = resp.data;
      // Try common patterns
      const priceMatch = html.match(/PKR\s*([0-9]{1,3}(?:[,\.][0-9]{3})*(?:\.[0-9]+)?)\s*lacs?/i) ||
                        html.match(/PKR\s*([0-9]+(?:\.[0-9]+)?)\s*lacs?/i) ||
                        html.match(/Rs\.?\s*([0-9]{1,3}(?:[,\.][0-9]{3})+)/i) ||
                        html.match(/PKR\s*([0-9]+(?:\.[0-9]+)?)\s*m(illion)?/i);
      if (priceMatch) {
        const text = priceMatch[0];
        const pkr = this.normalizePriceToPKR(text.replace(/PKR|Rs\.?/gi, '').trim());
        if (pkr) return { pricePKR: pkr, priceText: text };
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  async fetchPakWheelsSearchPrices(query, brand = '', model = '', year = '') {
    try {
      const baseSlug = `${(brand||'').trim()} ${(model||'').trim()} ${(year||'').toString().trim()}`.trim().replace(/\s+/g, '-').toLowerCase();
      const candidateUrls = [
        `https://www.pakwheels.com/used-cars/${baseSlug}`,
        `https://www.pakwheels.com/used-cars/${baseSlug}?sortby=price-asc`,
        `https://www.pakwheels.com/used-cars/${baseSlug}?sortby=price-desc`,
        `https://www.pakwheels.com/used-cars/search/-/?q=${encodeURIComponent(query)}`
      ];

      const links = new Set();
      const isTargetUrl = (u) => {
        try {
          const p = new URL(u).pathname.toLowerCase();
          const b = (brand||'').toLowerCase();
          const m = (model||'').toLowerCase();
          const y = (year||'').toString();
          const looksLikeAd = /\/used-cars\/.+?-\d{5,}$/.test(p);
          const brandMatch = p.includes(b);
          const modelMatch = p.includes(m);
          const yearMatch = p.includes(y);
          return looksLikeAd && brandMatch && modelMatch && yearMatch;
        } catch (_) {
          return false;
        }
      };
      for (const searchUrl of candidateUrls) {
        const resp = await axios.get(searchUrl, { timeout: 8000, headers: { 'User-Agent': 'Mozilla/5.0' } });
        const html = resp.data;
        // Collect AD page links only (contain a trailing numeric id)
        const adLinkRegexAbs = /href=\"(https?:\/\/www\.pakwheels\.com\/used-cars\/[^"]*?-\d{5,})\"/gi;
        const adLinkRegexRel = /href=\"(\/used-cars\/[^"]*?-\d{5,})\"/gi;
        let m;
        while ((m = adLinkRegexAbs.exec(html)) !== null) {
          if (isTargetUrl(m[1])) links.add(m[1]);
        }
        while ((m = adLinkRegexRel.exec(html)) !== null) {
          const full = `https://www.pakwheels.com${m[1]}`;
          if (isTargetUrl(full)) links.add(full);
        }
      }

      // Collect visible PKR price texts on the search page as a fast path
      const priceTexts = [];
      // We will not rely on search-page prices anymore to avoid noise for wrong sections

      const items = [];
      // Visit ad pages and parse authoritative price
      const linkArr = Array.from(links).slice(0, 60);
      for (let i = 0; i < linkArr.length; i++) {
        const url = linkArr[i];
        // Try to fetch the listing to get an accurate price
        const parsed = await this.fetchPakWheelsPrice(url);
        if (parsed?.pricePKR) {
          items.push({ site: 'PakWheels', title: query, url, priceText: parsed.priceText, pricePKR: parsed.pricePKR });
        }
        await new Promise(r => setTimeout(r, 150));
      }

      return items;
    } catch (e) {
      console.warn('[PAKWHEELS SCRAPER] Search fetch failed:', e.message);
      return [];
    }
  }

  buildInsufficientPayload(debugRaw = []) {
    return {
      scrapedBasePrice: null,
      suggestedPrice: null,
      confidenceRange: { min: null, max: null },
      breakdown: { mileagePenalty: 0, damagePenalty: 0, obdPenalty: 0, totalPenalty: 0 },
      percentageBreakdown: { mileageImpact: 0, obdImpact: 0, damageImpact: 0, totalImpact: 0 },
      scores: { mileageScore: 0, obdScore: 0, damageScore: 0 },
      dataSource: 'insufficient-data',
      lastUpdated: new Date().toISOString(),
      listings: [],
      rawResponses: debugRaw
    };
  }

  /**
   * Convert text price to numeric PKR (handles lac/lakh and commas)
   */
  normalizePriceToPKR(text) {
    if (!text) return null;
    const s = String(text).toLowerCase().replace(/,/g, '').trim();
    // PKR/Rs prefix removal
    const cleaned = s.replace(/^pk?r?\.?\s*/i, '').replace(/^rs\.?\s*/i, '');
    // Handle lac/lakh
    const lacMatch = cleaned.match(/([0-9]+(?:\.[0-9]+)?)\s*(lac|lakh)/);
    if (lacMatch) {
      const n = parseFloat(lacMatch[1]);
      if (!isNaN(n)) return Math.round(n * 100000);
    }

    // Plain number possibly with currency symbol elsewhere
    const numMatch = cleaned.match(/([0-9]{3,})/);
    if (numMatch) {
      const n = parseInt(numMatch[1], 10);
      if (!isNaN(n)) return n;
    }
    return null;
  }

  /**
   * Compute stats with outlier filtering using IQR and median
   */
  computePriceStats(prices) {
    if (!Array.isArray(prices) || prices.length === 0) return null;
    const sorted = [...prices].sort((a, b) => a - b);
    const q1 = sorted[Math.floor(sorted.length * 0.25)];
    const q3 = sorted[Math.floor(sorted.length * 0.75)];
    const iqr = q3 - q1;
    const lower = q1 - 1.5 * iqr;
    const upper = q3 + 1.5 * iqr;
    const filtered = sorted.filter(v => v >= lower && v <= upper);
    if (filtered.length < Math.min(3, sorted.length)) {
      // fallback to ±20% of median if IQR drops too much
      const med0 = sorted[Math.floor(sorted.length / 2)];
      const low = med0 * 0.8;
      const high = med0 * 1.2;
      return this.computeFromArray(sorted.filter(v => v >= low && v <= high));
    }
    return this.computeFromArray(filtered);
  }

  computeFromArray(arr) {
    if (!arr.length) return null;
    const s = [...arr].sort((a, b) => a - b);
    const median = s.length % 2 === 1 ? s[(s.length - 1) / 2] : Math.round((s[s.length / 2 - 1] + s[s.length / 2]) / 2);
    return { min: s[0], max: s[s.length - 1], median };
  }

  /**
   * Google CSE search → fetch top results → extract PKR prices
   */
  async fetchPricesViaGoogleCSE(query, preferredHosts = ['www.pakwheels.com', 'pakwheels.com', 'www.olx.com.pk', 'olx.com.pk'], maxResults = 10) {
    if (!this.googleCseKey || !this.googleCseCx) {
      console.warn('[CSE] GOOGLE_CSE_KEY or GOOGLE_CSE_CX not configured');
      return [];
    }
    try {
      const collectedLinks = new Set();
      for (let start = 1; start <= maxResults; start += 10) {
        const url = `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(query)}&key=${this.googleCseKey}&cx=${this.googleCseCx}&num=10&start=${start}`;
        const res = await axios.get(url, { timeout: 8000 });
        const items = Array.isArray(res.data.items) ? res.data.items : [];
        items.forEach(it => {
          const link = it.link;
          if (!link) return;
          try {
            const host = new URL(link).hostname.toLowerCase();
            if (preferredHosts.includes(host)) {
              collectedLinks.add(link);
            }
          } catch { /* ignore bad URLs */ }
        });
        await new Promise(r => setTimeout(r, 120));
      }

      const links = Array.from(collectedLinks).slice(0, maxResults);

      const results = [];
      for (const link of links) {
        let parsed = null;
        if (/pakwheels\.com/i.test(link)) {
          parsed = await this.fetchPakWheelsPrice(link);
        } else if (/olx\.com\.pk/i.test(link)) {
          // Simple OLX parser
          try {
            const resp = await axios.get(link, { timeout: 8000, headers: { 'User-Agent': 'Mozilla/5.0' } });
            const html = resp.data;
            const m = html.match(/Rs\.?\s*([0-9]{1,3}(?:,[0-9]{3})+)/i) || html.match(/PKR\s*([0-9]{1,3}(?:,[0-9]{3})+)/i);
            if (m) {
              const priceText = m[0];
              const pricePKR = this.normalizePriceToPKR(priceText.replace(/Rs\.?|PKR/gi, '').trim());
              if (pricePKR) parsed = { pricePKR, priceText };
            }
          } catch (_) {}
        }
        if (parsed?.pricePKR) {
          results.push({ site: /pakwheels\.com/i.test(link) ? 'PakWheels' : 'OLX', title: query, url: link, priceText: parsed.priceText, pricePKR: parsed.pricePKR });
        }
        await new Promise(r => setTimeout(r, 120));
      }
      return results;
    } catch (e) {
      console.warn('[CSE] search failed:', e.message);
      return [];
    }
  }

  /**
   * Extract JSON from AI response, handling markdown code blocks
   * @param {string} response - Raw AI response
   * @returns {Object|Array} Parsed JSON
   */
  extractJSONFromResponse(response) {
    if (!response) {
      console.error('[JSON EXTRACTION] No response provided');
      return null;
    }
    
    console.log('[JSON EXTRACTION] Raw AI response length:', response.length);
    console.log('[JSON EXTRACTION] Raw AI response preview:', response.substring(0, 200) + '...');
    
    // Remove markdown code blocks if present
    let cleanResponse = response.trim();
    
    // Check for ```json ... ``` pattern
    const jsonMatch = cleanResponse.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      cleanResponse = jsonMatch[1].trim();
      console.log('[JSON EXTRACTION] Found JSON code block, extracted:', cleanResponse.substring(0, 100) + '...');
    }
    
    // Check for ``` ... ``` pattern (without json)
    const codeMatch = cleanResponse.match(/```\s*([\s\S]*?)\s*```/);
    if (codeMatch) {
      cleanResponse = codeMatch[1].trim();
      console.log('[JSON EXTRACTION] Found code block, extracted:', cleanResponse.substring(0, 100) + '...');
    }
    
    // Try to find JSON object in the response
    const jsonObjectMatch = cleanResponse.match(/\{[\s\S]*\}/);
    if (jsonObjectMatch) {
      cleanResponse = jsonObjectMatch[0];
      console.log('[JSON EXTRACTION] Found JSON object in response');
    }
    
    try {
      const parsed = JSON.parse(cleanResponse);
      console.log('[JSON EXTRACTION] Successfully parsed JSON');
      console.log('[JSON EXTRACTION] Parsed data keys:', Object.keys(parsed));
      return parsed;
    } catch (error) {
      console.error('[JSON EXTRACTION] JSON parsing failed:', error.message);
      console.error('[JSON EXTRACTION] Cleaned response that failed to parse:', cleanResponse);
      console.error('[JSON EXTRACTION] Full original response:', response);
      return null;
    }
  }

  initializeClient() {
    if (!this.apiKey) {
      console.log('OpenRouter API key not configured for price scraping');
      this.isInitialized = false;
      return;
    }

    this.isInitialized = true;
    console.log('Price Scraping Service initialized successfully');
  }

  /**
   * Call OpenRouter API for text processing with Claude 3.5 Sonnet (web search), fallback to GPT-4o
   * @param {string} prompt - Prompt for the AI
   * @returns {Promise<Object>} AI response
   */
  async callOpenRouterAPI(prompt, searchPrompt, maxResults = 20) {
    if (!this.isInitialized) {
      throw new Error('OpenRouter API not initialized');
    }

    console.log('[PRICE SCRAPING] ===== PRICE SCRAPING SERVICE =====');
    console.log('[PRICE SCRAPING] Using AI model: google/gemini-2.5-flash:online with web search');
    console.log('[PRICE SCRAPING] This is for PRICE DATA ONLY (not image/text analysis)');
    console.log('[PRICE SCRAPING] Web search powered by Exa.ai (10 results max)');
    console.log('[PRICE SCRAPING] =======================================');

    // Try Gemini 2.0 Flash first (primary model with web search)
    try {
      const response = await axios.post(
        `${this.baseUrl}/chat/completions`,
        {
          model: "google/gemini-2.5-flash:online",
          plugins: [
            {
              id: "web",
              max_results: maxResults,  // Get more results for better accuracy
              // Guide the web search with a targeted query pattern that works best in chat
              search_prompt: searchPrompt || ""
            }
          ],
          messages: [
            {
              role: "user",
              content: prompt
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

      console.log('Gemini 2.5 Flash online primary model successful for price scraping');
      console.log('[WEB SEARCH] Using Exa.ai web search with max 10 results');
      console.log('[WEB SEARCH] Searching PakWheels, OLX, CarZone, Gari.PK');
      return response.data.choices[0].message.content;
    } catch (geminiError) {
      console.warn('Gemini 2.5 Flash online failed, trying GPT-4o online backup:', geminiError.message);
      
      // Fallback to GPT-4o with web search
      try {
        const response = await axios.post(
          `${this.baseUrl}/chat/completions`,
          {
            model: "openai/gpt-4o-2024-11-20:online",
            plugins: [
              {
                id: "web",
                max_results: maxResults,
                search_prompt: searchPrompt || ""
              }
            ],
            messages: [
              {
                role: "user",
                content: prompt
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

        console.log('GPT-4o online backup successful for price scraping');
        console.log('[WEB SEARCH] Using Exa.ai web search with max 10 results');
        console.log('[WEB SEARCH] Searching PakWheels, OLX, CarZone, Gari.PK');
        return response.data.choices[0].message.content;
      } catch (gpt4oError) {
        console.error('Both Gemini and GPT-4o failed for price scraping:', {
          geminiError: geminiError.message,
          gpt4oError: gpt4oError.message
        });
        throw new Error('All AI models failed');
      }
    }
  }

  /**
   * Scrape car prices from Pakistani websites
   * @param {Object} carData - Car information
   * @returns {Promise<Object>} Price analysis results
   */
  async scrapeCarPrices(carData) {
    console.log(`[PRICE SCRAPING] Starting price analysis for ${carData.brand} ${carData.model} ${carData.year}`);
    console.log(`[PRICE SCRAPING] Car details:`, {
      brand: carData.brand,
      model: carData.model,
      year: carData.year,
      mileage: carData.mileage,
      fuelType: carData.fuelType,
      transmission: carData.transmission
    });
    
    if (!this.isInitialized) {
      console.error(`[PRICE SCRAPING] API not initialized - OpenRouter key missing or invalid`);
      return this.buildInsufficientPayload();
    }

    try {
      const prompt = `You are performing a web search. Find relevant pages for ${carData.brand} ${carData.model} ${carData.year} price in Pakistan on PakWheels. Return the most relevant snippets and links. Do not summarize; include the raw price text as you see it.`;

      // Primary path: Google CSE (top results → page parse)
      const queryTitle = carData.searchQuery && carData.searchQuery.trim().length > 0
        ? carData.searchQuery.trim()
        : [carData.brand, carData.model, carData.year].filter(Boolean).join(' ');
      const cseItems = await this.fetchPricesViaGoogleCSE(
        `${queryTitle} price in Pakistan`,
        undefined,
        10
      );

      // Secondary path: direct PakWheels scrape
      const directItems = cseItems.length >= 3 ? [] : await this.fetchPakWheelsSearchPrices(
        queryTitle,
        carData.brand,
        carData.model,
        carData.year
      );
      let combined = [...cseItems, ...directItems];
      const rawResponses = [];

      // If we didn't get enough from direct scrape, try model-assisted fallback
      console.log('[PRICE SCRAPING] Calling OpenRouter API...');
      const exactTitle = `${carData.brand} ${carData.model} ${carData.year}`.trim();
      const tokenized = exactTitle.replace(/[^a-zA-Z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
      const variantPrompts = [
        `"${exactTitle}" site:pakwheels.com`,
        `${tokenized} site:pakwheels.com`,
        `${tokenized} price in Pakistan site:pakwheels.com`
      ];
      console.log('[PRICE SCRAPING] Web search variants:', variantPrompts);
      for (const sp of variantPrompts) {
        try {
          const resp = await this.callOpenRouterAPI(prompt, sp, 20);
          rawResponses.push(resp);
          // Try to extract structured items; if not JSON, create pseudo entries
          const json = this.extractJSONFromResponse(resp);
          if (json?.listings?.length) {
            combined = combined.concat(json.listings);
          } else {
            // Fallback: scrape links heuristically from the text
            const linkRegex = /(https?:\/\/[^\s)]+)/g;
            const links = (resp.match(linkRegex) || []).slice(0, 10);
            links.forEach(u => {
              if (/pakwheels\.com/i.test(u)) {
                combined.push({ site: 'PakWheels', title: `${carData.brand} ${carData.model} ${carData.year}`, url: u, priceText: resp.slice(0, 400) });
              }
            });
          }
        } catch (e) {
          console.warn('[PRICE SCRAPING] Variant search failed:', e.message);
        }
      }
      // Source filtering: PakWheels only
      const allowHosts = ['pakwheels.com', 'www.pakwheels.com'];
      const isAllowed = (url) => {
        try {
          const h = new URL(url).hostname.toLowerCase();
          return allowHosts.includes(h);
        } catch (_) {
          return false;
        }
      };

      const filteredCombined = combined.filter(l => l.url && isAllowed(l.url));
      const result = { listings: filteredCombined.concat(combined), rawResponses };
      
      // If AI returned text instead of JSON, log it and use mock data
      if (!result) {
        console.error('[PRICE SCRAPING] AI refused to provide JSON or returned text');
        console.error('[PRICE SCRAPING] This likely means no listings were found in web search');
        return this.buildInsufficientPayload();
      }
      
      if (result && typeof result === 'object') {
        console.log('[PRICE SCRAPING] JSON parsing successful');
        const listings = Array.isArray(result.listings) ? result.listings : [];
        if (listings.length === 0) {
          console.error('[PRICE SCRAPING] No listings in response');
          return this.buildInsufficientPayload(result.rawResponses);
        }
        
        // Normalize to PKR and keep evidence
        const evidence = [];
        const pkrs = [];
        for (const l of listings) {
          let pricePKR = this.normalizePriceToPKR(l.priceText);
          if (!pricePKR && l.url && /pakwheels\.com/i.test(l.url)) {
            const parsed = await this.fetchPakWheelsPrice(l.url);
            if (parsed) {
              l.priceText = parsed.priceText;
              pricePKR = parsed.pricePKR;
            }
          }
          if (pricePKR && pricePKR >= 200000 && pricePKR <= 200000000) {
            pkrs.push(pricePKR);
            evidence.push({
              site: /pakwheels\.com/i.test(l.url || '') ? 'PakWheels' : (/olx\.com\.pk/i.test(l.url || '') ? 'OLX' : (l.site || 'Other')),
              title: l.title || '',
              url: l.url || '',
              priceText: l.priceText || '',
              pricePKR
            });
          }
        }

        if (pkrs.length < 3) {
          if (pkrs.length === 0) {
            return {
              scrapedBasePrice: null,
              suggestedPrice: null,
              confidenceRange: { min: null, max: null },
              dataSource: 'insufficient-data',
              lastUpdated: new Date().toISOString(),
              listings: [],
              rawResponses: result.rawResponses,
              breakdown: { mileagePenalty: 0, damagePenalty: 0, obdPenalty: 0, totalPenalty: 0 },
              percentageBreakdown: { mileageImpact: 0, obdImpact: 0, damageImpact: 0, totalImpact: 0 },
              scores: { mileageScore: 0, obdScore: 0, damageScore: 0 }
            };
          }
          console.warn('[PRICE SCRAPING] Few PKR prices found; deriving conservative range from available data');
          const singleStats = this.computeFromArray(pkrs);
          return {
            scrapedBasePrice: singleStats.median,
            suggestedPrice: singleStats.median,
            confidenceRange: {
              min: Math.floor(singleStats.median * 0.9),
              max: Math.floor(singleStats.median * 1.1)
            },
            breakdown: { mileagePenalty: 0, damagePenalty: 0, obdPenalty: 0, totalPenalty: 0 },
            percentageBreakdown: { mileageImpact: 0, obdImpact: 0, damageImpact: 0, totalImpact: 0 },
            scores: { mileageScore: 10, obdScore: 10, damageScore: 10 },
            dataSource: 'Web Search Results (low sample)',
            lastUpdated: new Date().toISOString(),
            listings: evidence,
            rawResponses: result.rawResponses
          };
        }

        const stats = this.computePriceStats(pkrs);
        if (!stats) return this.buildInsufficientPayload();

        const payload = {
          scrapedBasePrice: stats.median,
          suggestedPrice: stats.median,
          confidenceRange: { min: Math.max(stats.min, Math.min(...pkrs)), max: Math.min(stats.max, Math.max(...pkrs)) },
          breakdown: { mileagePenalty: 0, damagePenalty: 0, obdPenalty: 0, totalPenalty: 0 },
          percentageBreakdown: { mileageImpact: 0, obdImpact: 0, damageImpact: 0, totalImpact: 0 },
          scores: { mileageScore: 10, obdScore: 10, damageScore: 10 },
          dataSource: 'Web Search Results',
          lastUpdated: new Date().toISOString(),
          listings: evidence,
          rawResponses: result.rawResponses
        };

        // Luxury/sanity checks remain applicable
        // Validate luxury vehicle pricing
        const isLuxuryBrand = ['BMW', 'Mercedes', 'Audi', 'Porsche', 'Lamborghini', 'Ferrari', 'McLaren', 'Rolls-Royce', 'Bentley', 'Aston Martin', 'Jaguar'].includes(carData.brand);
        
        if (isLuxuryBrand && payload.scrapedBasePrice && payload.scrapedBasePrice < 10000000) {
          console.error(`[PRICE SCRAPING] WARNING: Luxury vehicle ${carData.brand} ${carData.model} has suspiciously low price: ${payload.scrapedBasePrice} PKR`);
          console.error(`[PRICE SCRAPING] Expected price should be > 10 million PKR for luxury vehicles`);
          console.error(`[PRICE SCRAPING] This suggests the AI may have found wrong vehicle data`);
        }
        
        if (carData.brand === 'Porsche' && payload.scrapedBasePrice && payload.scrapedBasePrice < 20000000) {
          console.error(`[PRICE SCRAPING] ERROR: Porsche ${carData.model} has extremely low price: ${payload.scrapedBasePrice} PKR`);
          console.error(`[PRICE SCRAPING] Porsche vehicles should typically be > 20 million PKR`);
          console.error(`[PRICE SCRAPING] Marking as insufficient-data due to suspicious pricing`);
          return this.buildInsufficientPayload(result.rawResponses);
        }
        
        // Basic sanity check - catch obvious errors (not realistic ranges)
        if (payload.scrapedBasePrice < 500000) {
          // Less than 5 lacs - probably wrong unless it's a very old budget car
          const carAge = new Date().getFullYear() - carData.year;
          if (carAge < 15) {
            console.error(`[PRICE SCRAPING] Suspiciously low price: ${payload.scrapedBasePrice} PKR for ${carAge} year old car`);
            console.error(`[PRICE SCRAPING] This suggests AI may not have found real listings`);
            console.error(`[PRICE SCRAPING] Marking as insufficient-data`);
            return this.buildInsufficientPayload(result.rawResponses);
          }
        }
        
        if (payload.scrapedBasePrice > 1000000000) {
          // Over 10 crores - probably wrong unless it's a supercar
          console.error(`[PRICE SCRAPING] Suspiciously high price: ${payload.scrapedBasePrice} PKR`);
          console.error(`[PRICE SCRAPING] This suggests AI may have misread the data`);
          console.error(`[PRICE SCRAPING] Marking as insufficient-data`);
          return this.buildInsufficientPayload(result.rawResponses);
        }
        
        // Check if min/max range is reasonable (not too narrow or too wide)
        const priceRange = payload.confidenceRange.max - payload.confidenceRange.min;
        const rangePercentage = (priceRange / payload.scrapedBasePrice) * 100;
        
        if (rangePercentage < 5) {
          console.warn(`[PRICE SCRAPING] Very narrow price range (${rangePercentage.toFixed(1)}%) - AI may have found only 1-2 listings`);
        } else if (rangePercentage > 100) {
          console.warn(`[PRICE SCRAPING] Very wide price range (${rangePercentage.toFixed(1)}%) - listings may be inconsistent`);
        }
        
        console.log('[PRICE SCRAPING] Price validation passed, returning normalized data');
        return payload;
      } else {
        console.error('[PRICE SCRAPING] AI response not in expected format');
        return this.buildInsufficientPayload(rawResponses);
      }
    } catch (error) {
      console.error('[PRICE SCRAPING] API call failed with error:', error.message);
      console.error('[PRICE SCRAPING] Full error details:', error);
      return this.buildInsufficientPayload();
    }
  }

  /**
   * Get mock price data for testing when API is not available
   * @param {Object} carData - Car information
   * @returns {Object} Mock price data
   */
  getMockPriceData(carData) {
    console.error(`[MOCK DATA] Using mock data for ${carData.brand} ${carData.model} ${carData.year}`);
    console.error(`[MOCK DATA] This should only be used when API is unavailable or returns invalid data`);
    
    // More realistic Pakistani market pricing
    const brandMultipliers = {
      'Toyota': 1.6, 'Honda': 1.5, 'Suzuki': 0.8, 'Nissan': 1.2,
      'Hyundai': 1.3, 'Kia': 1.2, 'Audi': 2.2, 'BMW': 2.4,
      'Mercedes': 2.7, 'Volkswagen': 1.6, 'Ford': 1.1, 'Chevrolet': 1.0,
      'Porsche': 4.9, 'Lamborghini': 5.2, 'Ferrari': 6.5, 'McLaren': 4.8,
      'Rolls-Royce': 4.1, 'Bentley': 4.4, 'Aston Martin': 4.7, 'Jaguar': 5.0,
      'Land Rover': 2.6, 'Jeep': 2.3, 'Subaru': 2.1, 'Volvo': 2.0,
      };
    
    const brandMultiplier = brandMultipliers[carData.brand] || 1.0;
    const currentYear = new Date().getFullYear();
    const carAge = currentYear - carData.year;
    
    // Check if this is a luxury brand
    const isLuxuryBrand = ['BMW', 'Mercedes', 'Audi', 'Porsche', 'Lamborghini', 'Ferrari', 'McLaren', 'Rolls-Royce', 'Bentley', 'Aston Martin', 'Jaguar'].includes(carData.brand);
    
    // Luxury vehicle base pricing for Pakistani market
    let basePrice;
    if (isLuxuryBrand) {
      // Luxury vehicles: 30-50 million base price
      basePrice = Math.floor(30000000 * brandMultiplier * Math.pow(0.85, carAge));
    } else {
      // Regular vehicles: 5 million base price
      basePrice = Math.floor(5000000 * brandMultiplier * Math.pow(0.90, carAge));
    }
    
    const mileagePenalty = Math.max(0, (carData.mileage - 15000 * carAge) * (isLuxuryBrand ? 50 : 12));
    const suggestedPrice = Math.max(isLuxuryBrand ? 10000000 : 1500000, basePrice - mileagePenalty);

    const mockResult = {
      scrapedBasePrice: basePrice,
      suggestedPrice: suggestedPrice,
      confidenceRange: {
        min: Math.floor(suggestedPrice * 0.9),
        max: Math.floor(suggestedPrice * 1.1)
      },
      breakdown: {
        mileagePenalty: mileagePenalty,
        damagePenalty: 0,
        obdPenalty: 0,
        totalPenalty: mileagePenalty
      },
      percentageBreakdown: {
        mileageImpact: (mileagePenalty / basePrice) * 100,
        obdImpact: 0,
        damageImpact: 0,
        totalImpact: (mileagePenalty / basePrice) * 100
      },
      scores: {
        mileageScore: Math.max(5, 10 - (carData.mileage / 10000)),
        obdScore: 10.0,
        damageScore: 10.0
      },
      dataSource: "mock",
      lastUpdated: new Date().toISOString()
    };
    
    console.error(`[MOCK DATA] Generated mock prices:`, {
      basePrice: basePrice,
      suggestedPrice: suggestedPrice,
      range: `${Math.floor(suggestedPrice * 0.9)} - ${Math.floor(suggestedPrice * 1.1)}`,
      brandMultiplier: brandMultiplier,
      carAge: carAge
    });
    
    return mockResult;
  }

  /**
   * Check if the service is properly initialized
   * @returns {boolean} True if initialized, false otherwise
   */
  isReady() {
    return this.isInitialized;
  }
}

module.exports = new PriceScrapingService();
