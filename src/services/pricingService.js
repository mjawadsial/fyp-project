import axios from 'axios';

const pricingService = {
	async suggest(query) {
		const res = await axios.post('/api/pricing/suggest', { query });
		return res.data;
	}
};

export default pricingService;


