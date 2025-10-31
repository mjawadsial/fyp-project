const express = require('express');
const router = express.Router();

const priceScrapingService = require('../services/priceScrapingService');

// POST /api/pricing/suggest
router.post('/suggest', async (req, res) => {
	try {
		const { query } = req.body || {};
		if (!query || typeof query !== 'string' || query.trim().length < 2) {
			return res.status(400).json({ success: false, message: 'Provide a vehicle query, e.g., "Honda Civic 2019"' });
		}

		// Non-destructive parsing: keep raw query intact for search
		const parts = query.trim().split(/\s+/);
		const yearIndex = parts.findIndex(p => /^\d{4}$/.test(p));
		const year = yearIndex >= 0 ? parseInt(parts[yearIndex], 10) : null;
		const brand = parts[0] || '';
		const model = parts.slice(1, yearIndex >= 0 ? yearIndex : parts.length).join(' ').trim();

		const carData = {
			brand,
			model,
			year,
			mileage: 50000,
			fuelType: 'Gasoline',
			transmission: 'Automatic',
			searchQuery: query.trim() // preserve exact user query
		};

		const result = await priceScrapingService.scrapeCarPrices(carData);
		return res.json({ success: true, query: carData, pricing: result });
	} catch (error) {
		console.error('[PRICING] suggest error:', error);
		return res.status(500).json({ success: false, message: 'Failed to fetch price suggestion', error: error.message });
	}
});

module.exports = router;


