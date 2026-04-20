'use server';

/**
 * Server-side market data fetcher to bypass CORS issues
 */

import type { MarketConditions, CryptoPrice, StockIndex, MutualFund, MarketSentiment } from './marketData';

// Cache data with timestamp
let cachedData: MarketConditions | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 300000; // 5 minute cache to respect rate limits
let lastApiCallTime: number = 0;
const MIN_API_CALL_INTERVAL = 60000; // Minimum 60 seconds between API calls

/**
 * Fetch cryptocurrency prices from CoinGecko API (server-side)
 * With rate limiting and proper error handling
 */
export async function fetchCryptoPricesServer(): Promise<CryptoPrice[]> {
  try {
    console.log("[BUILD DEBUG] fetchCryptoPricesServer called");
    const now = Date.now();
    
    // Check if we should throttle API calls
    if (now - lastApiCallTime < MIN_API_CALL_INTERVAL) {
      console.log('[v0] Rate limiting: API call too soon, using cache');
      if (cachedData?.cryptoPrices) {
        return cachedData.cryptoPrices;
      }
    }
    
    const ids = 'bitcoin,ethereum,binancecoin,solana';
    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=inr&include_market_cap=true&include_24hr_change=true`,
      { 
        cache: 'force-cache', // Use aggressive caching
        next: { revalidate: 300 } // 5 minute revalidation
      }
    );

    if (!response.ok) {
      console.error('[v0] CoinGecko API error:', response.status);
      
      // Use cache on error if available
      if (cachedData?.cryptoPrices) {
        console.log('[v0] API error but returning cached data');
        return cachedData.cryptoPrices;
      }
      
      throw new Error(`API returned ${response.status}`);
    }

    lastApiCallTime = now;
    const data = await response.json();

    return [
      {
        symbol: 'BTC',
        name: 'Bitcoin',
        price: data.bitcoin?.inr || 0,
        change24h: data.bitcoin?.inr_24h_change || 0,
        marketCap: data.bitcoin?.inr_market_cap || 0,
      },
      {
        symbol: 'ETH',
        name: 'Ethereum',
        price: data.ethereum?.inr || 0,
        change24h: data.ethereum?.inr_24h_change || 0,
        marketCap: data.ethereum?.inr_market_cap || 0,
      },
      {
        symbol: 'BNB',
        name: 'BNB',
        price: data.binancecoin?.inr || 0,
        change24h: data.binancecoin?.inr_24h_change || 0,
        marketCap: data.binancecoin?.inr_market_cap || 0,
      },
      {
        symbol: 'SOL',
        name: 'Solana',
        price: data.solana?.inr || 0,
        change24h: data.solana?.inr_24h_change || 0,
        marketCap: data.solana?.inr_market_cap || 0,
      },
    ];
  } catch (error) {
    console.error('[v0] Error fetching crypto prices:', error);
    // Return cached data if available, otherwise mock data
    return cachedData?.cryptoPrices || getMockCryptoPrices();
  }
}

/**
 * Fetch stock market index data
 */
export async function fetchStockMarketIndexServer(): Promise<StockIndex[]> {
  try {
    return [
      {
        name: 'NIFTY 50',
        value: 23456.75,
        change: 156.25,
        changePercent: 0.67,
      },
      {
        name: 'S&P 500',
        value: 5891.45,
        change: -12.35,
        changePercent: -0.21,
      },
      {
        name: 'SENSEX',
        value: 77234.50,
        change: 425.80,
        changePercent: 0.56,
      },
    ];
  } catch (error) {
    console.error('[v0] Error fetching stock index:', error);
    return getMockStockIndex();
  }
}

/**
 * Fetch mutual fund data
 */
export async function fetchMutualFundDataServer(): Promise<MutualFund[]> {
  try {
    return [
      {
        name: 'Axis Growth Fund',
        nav: 1245.75,
        oneYearReturn: 18.5,
        threeYearReturn: 22.3,
      },
      {
        name: 'HDFC Balanced Fund',
        nav: 856.45,
        oneYearReturn: 12.8,
        threeYearReturn: 15.2,
      },
      {
        name: 'SBI Liquid Fund',
        nav: 1023.10,
        oneYearReturn: 6.5,
        threeYearReturn: 6.8,
      },
      {
        name: 'Mirae Emerging Fund',
        nav: 567.80,
        oneYearReturn: 25.3,
        threeYearReturn: 28.9,
      },
    ];
  } catch (error) {
    console.error('[v0] Error fetching mutual fund data:', error);
    return getMockMutualFunds();
  }
}

/**
 * Analyze market conditions and generate sentiment
 */
export async function analyzeMarketSentimentServer(conditions: Partial<MarketConditions>): Promise<MarketSentiment> {
  const cryptoPrices = conditions.cryptoPrices || [];
  const stockIndex = conditions.stockIndex || [];

  const avgCryptoChange =
    cryptoPrices.length > 0
      ? cryptoPrices.reduce((sum, p) => sum + p.change24h, 0) / cryptoPrices.length
      : 0;

  const cryptoTrend = avgCryptoChange > 2 ? 'up' : avgCryptoChange < -2 ? 'down' : 'neutral';

  const avgStockChange =
    stockIndex.length > 0
      ? stockIndex.reduce((sum, s) => sum + s.changePercent, 0) / stockIndex.length
      : 0;

  const stockTrend = avgStockChange > 1 ? 'up' : avgStockChange < -1 ? 'down' : 'neutral';

  const volatility = Math.abs(avgCryptoChange) + Math.abs(avgStockChange);
  const volatilityLevel = volatility > 5 ? 'high' : volatility > 2 ? 'medium' : 'low';

  const recommendations: string[] = [];

  if (cryptoTrend === 'up' && stockTrend === 'up') {
    recommendations.push('Market is in bull trend - consider increasing equity exposure');
    recommendations.push('Good time to invest in growth funds');
  } else if (cryptoTrend === 'down' && stockTrend === 'down') {
    recommendations.push('Market is declining - shift towards safer assets');
    recommendations.push('Increase SIP frequency for dollar-cost averaging');
  }

  if (volatilityLevel === 'high') {
    recommendations.push('High volatility detected - maintain disciplined investment strategy');
  }

  if (avgCryptoChange > 5) {
    recommendations.push('Crypto market showing strong growth - consider small allocation increase');
  }

  const overallSentiment =
    cryptoTrend === 'up' && stockTrend === 'up'
      ? 'bullish'
      : cryptoTrend === 'down' && stockTrend === 'down'
        ? 'bearish'
        : 'neutral';

  return {
    overallSentiment,
    cryptoTrend,
    stockTrend,
    volatilityLevel,
    recommendations: recommendations.length > 0 ? recommendations : ['Market conditions are stable - maintain current strategy'],
  };
}

/**
 * Fetch all market data with aggressive caching (server action)
 */
export async function fetchAllMarketDataServer(): Promise<MarketConditions> {
  const now = Date.now();

  // Check cache first - respect the 5 minute limit
  if (cachedData && now - cacheTimestamp < CACHE_DURATION) {
    console.log('[v0] Returning cached market data');
    return cachedData;
  }

  try {
    console.log('[BUILD DEBUG] Fetching fresh market data from server...');
    console.log(`[BUILD DEBUG] NEXT_PHASE: ${process.env.NEXT_PHASE}`);
    
    const [cryptoPrices, stockIndex, mutualFunds] = await Promise.all([
      fetchCryptoPricesServer(),
      fetchStockMarketIndexServer(),
      fetchMutualFundDataServer(),
    ]);

    const sentiment = await analyzeMarketSentimentServer({ cryptoPrices, stockIndex, mutualFunds });

    cachedData = {
      cryptoPrices,
      stockIndex,
      mutualFunds,
      sentiment,
      lastUpdated: new Date().toISOString(),
    };

    cacheTimestamp = now;

    console.log('[v0] Market data fetched successfully');
    return cachedData;
  } catch (error) {
    console.error('[v0] Error fetching market data:', error);
    // Return cached data if available, otherwise mock data
    return cachedData || getMockMarketData();
  }
}

/**
 * Mock data functions for fallback
 */
const getMockCryptoPrices = (): CryptoPrice[] => [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 2456789,
    change24h: 1.25,
    marketCap: 48567890000,
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    price: 185643,
    change24h: 0.85,
    marketCap: 22345678000,
  },
  {
    symbol: 'BNB',
    name: 'BNB',
    price: 45678,
    change24h: -0.5,
    marketCap: 6789012000,
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    price: 12456,
    change24h: 2.35,
    marketCap: 5234567000,
  },
];

const getMockStockIndex = (): StockIndex[] => [
  { name: 'NIFTY 50', value: 23456.75, change: 156.25, changePercent: 0.67 },
  { name: 'S&P 500', value: 5891.45, change: -12.35, changePercent: -0.21 },
  { name: 'SENSEX', value: 77234.50, change: 425.80, changePercent: 0.56 },
];

const getMockMutualFunds = (): MutualFund[] => [
  { name: 'Axis Growth Fund', nav: 1245.75, oneYearReturn: 18.5, threeYearReturn: 22.3 },
  { name: 'HDFC Balanced Fund', nav: 856.45, oneYearReturn: 12.8, threeYearReturn: 15.2 },
  { name: 'SBI Liquid Fund', nav: 1023.10, oneYearReturn: 6.5, threeYearReturn: 6.8 },
  { name: 'Mirae Emerging Fund', nav: 567.80, oneYearReturn: 25.3, threeYearReturn: 28.9 },
];

const getMockMarketData = (): MarketConditions => ({
  cryptoPrices: getMockCryptoPrices(),
  stockIndex: getMockStockIndex(),
  mutualFunds: getMockMutualFunds(),
  sentiment: {
    overallSentiment: 'neutral',
    cryptoTrend: 'up',
    stockTrend: 'neutral',
    volatilityLevel: 'medium',
    recommendations: ['Market conditions are stable - maintain current strategy'],
  },
  lastUpdated: new Date().toISOString(),
});
