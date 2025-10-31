import { useState } from 'react';
import pricingService from '../services/pricingService';

const PriceTester = () => {
	const [query, setQuery] = useState('Honda Civic 2019');
	const [loading, setLoading] = useState(false);
	const [result, setResult] = useState(null);
	const [error, setError] = useState('');
	const [showRaw, setShowRaw] = useState(false);

	const handleFetch = async () => {
		if (!query.trim()) return;
		setLoading(true);
		setError('');
		setResult(null);
		try {
			const data = await pricingService.suggest(query.trim());
			setResult(data);
		} catch (e) {
			setError(e?.response?.data?.message || 'Failed to fetch price');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="max-w-2xl mx-auto px-4 py-10">
			<h1 className="text-2xl font-semibold mb-4">Vehicle Price Tester</h1>
			<p className="text-sm opacity-80 mb-6">Uses Gemini 2.5 Flash web search to fetch a price range without generating a full AI report.</p>
			<div className="flex gap-2">
				<input
					type="text"
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					placeholder="e.g., Toyota Corolla 2018"
					className="flex-1 border rounded px-3 py-2 bg-transparent"
				/>
				<button onClick={handleFetch} disabled={loading} className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50">
					{loading ? 'Fetching...' : 'Get Vehicle Price'}
				</button>
			</div>

			{error && (
				<div className="mt-4 text-red-500 text-sm">{error}</div>
			)}

			{result && result.success && (
				<div className="mt-6 border rounded p-4">
					<h2 className="font-medium mb-2">Result</h2>
					<div className="text-sm opacity-80 mb-2">Parsed Query: {result.query.brand} {result.query.model} {result.query.year}</div>
					{result.pricing && (
						<div className="space-y-1">
							<div>Suggested Price: {new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 }).format(result.pricing.suggestedPrice || 0)}</div>
							<div>Scraped Base: {new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 }).format(result.pricing.scrapedBasePrice || 0)}</div>
							{result.pricing.confidenceRange && (
								<div>Range: {new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 }).format(result.pricing.confidenceRange.min || 0)} - {new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 }).format(result.pricing.confidenceRange.max || 0)}</div>
							)}
							<div className="text-xs opacity-70">Source: {result.pricing.dataSource}</div>
							<div className="text-xs opacity-70">Updated: {new Date(result.pricing.lastUpdated).toLocaleString()}</div>
					{Array.isArray(result.pricing.listings) && result.pricing.listings.length > 0 && (
						<div className="mt-4">
							<div className="font-medium mb-2">Evidence (all listings)</div>
							<ul className="space-y-2 text-sm">
								{result.pricing.listings.map((l, idx) => (
										<li key={idx} className="border rounded p-2">
											<div className="opacity-80">{l.site} — {l.title}</div>
											<div className="opacity-80">{l.priceText} {l.pricePKR ? `(${new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 }).format(l.pricePKR)})` : ''}</div>
											{l.url && (
												<a href={l.url} target="_blank" rel="noreferrer" className="text-blue-400 underline break-all">{l.url}</a>
											)}
										</li>
									))}
								</ul>
							</div>
						)}
						</div>
					)}

					{Array.isArray(result.pricing.rawResponses) && result.pricing.rawResponses.length > 0 && (
						<div className="mt-4">
							<button onClick={() => setShowRaw(!showRaw)} className="text-sm underline">
								{showRaw ? 'Hide raw model responses' : 'Show raw model responses'}
							</button>
							{showRaw && (
								<div className="mt-2 space-y-3">
									{result.pricing.rawResponses.map((r, idx) => (
										<div key={idx} className="border rounded p-2 bg-black/40">
											<div className="text-xs opacity-70 mb-1">Variant {idx + 1}</div>
											<pre className="whitespace-pre-wrap text-xs overflow-auto max-h-64">{r}</pre>
										</div>
									))}
								</div>
							)}
						</div>
					)}
				</div>
			)}
		</div>
	);
};

export default PriceTester;


