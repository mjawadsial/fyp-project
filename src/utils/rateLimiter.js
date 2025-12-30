
class RateLimiter {
  constructor(maxRequests = 10, timeWindow = 60000) { // 10 requests per minute
    this.maxRequests = maxRequests;
    this.timeWindow = timeWindow;
    this.requests = [];
  }

  canMakeRequest() {
    const now = Date.now();

    this.requests = this.requests.filter(time => now - time < this.timeWindow);

    if (this.requests.length < this.maxRequests) {
      this.requests.push(now);
      return true;
    }
    
    return false;
  }

  getTimeUntilNextRequest() {
    if (this.requests.length === 0) return 0;
    
    const oldestRequest = Math.min(...this.requests);
    const timeUntilOldestExpires = (oldestRequest + this.timeWindow) - Date.now();
    
    return Math.max(0, timeUntilOldestExpires);
  }
}

export const apiRateLimiter = new RateLimiter(10, 60000); // 10 requests per minute

export const rateLimitedFetch = async (url, options = {}) => {
  if (!apiRateLimiter.canMakeRequest()) {
    const waitTime = apiRateLimiter.getTimeUntilNextRequest();
    throw new Error(`Rate limit exceeded. Please wait ${Math.ceil(waitTime / 1000)} seconds before making another request.`);
  }

  return fetch(url, options);
};
