/**
 * OptraFi Market Data Module - Client-side wrapper
 * Uses server actions to bypass CORS issues
 */

import { fetchAllMarketDataServer } from './marketDataServer';
import { analyzeMarketSentiment } from './marketSentimentAnalyzer'; // Import analyzeMarketSentiment

export interface CryptoPrice {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  marketCap: number;
}

export interface StockIndex {
  name: string;
  value: number;
  change: number;
  changePercent: number;
}

export interface MutualFund {
  name: string;
  nav: number;
  oneYearReturn: number;
  threeYearReturn: number;
}

export interface MarketSentiment {
  overallSentiment: 'bullish' | 'bearish' | 'neutral';
  cryptoTrend: 'up' | 'down' | 'neutral';
  stockTrend: 'up' | 'down' | 'neutral';
  volatilityLevel: 'low' | 'medium' | 'high';
  recommendations: string[];
}

export interface MarketConditions {
  cryptoPrices: CryptoPrice[];
  stockIndex: StockIndex[];
  mutualFunds: MutualFund[];
  sentiment: MarketSentiment;
  lastUpdated: string;
}

/**
 * Fetch cryptocurrency prices from CoinGecko API
 * Now uses server action to avoid CORS issues
 */
export const fetchCryptoPrices = async (): Promise<CryptoPrice[]> => {
  try {
    const data = await fetchAllMarketDataServer();
    return data.cryptoPrices;
  } catch (error) {
    console.error('[v0] Error fetching crypto prices:', error);
    return getMockCryptoPrices();
  }
};

/**
 * Fetch stock market index data
 */
export const fetchStockMarketIndex = async (): Promise<StockIndex[]> => {
  try {
    const data = await fetchAllMarketDataServer();
    return data.stockIndex;
  } catch (error) {
    console.error('[v0] Error fetching stock index:', error);
    return getMockStockIndex();
  }
};

/**
 * Fetch mutual fund data
 */
export const fetchMutualFundData = async (): Promise<MutualFund[]> => {
  try {
    const data = await fetchAllMarketDataServer();
    return data.mutualFunds;
  } catch (error) {
    console.error('[v0] Error fetching mutual fund data:', error);
    return getMockMutualFunds();
  }
};

/**
 * Fetch all market data with caching
 */
export const fetchAllMarketData = async (): Promise<MarketConditions> => {
  try {
    console.log('[v0] Fetching market data via server action...');
    const data = await fetchAllMarketDataServer();
    console.log('[v0] Market data fetched successfully');
    return data;
  } catch (error) {
    console.error('[v0] Error fetching market data:', error);
    return getMockMarketData();
  }
};

let cachedData: MarketConditions | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION: number = 60000; // 1 minute

/**
 * Fetch all market data with caching
 */
export const fetchAllMarketDataCached = async (): Promise<MarketConditions> => {
  const now = Date.now();

  // Return cached data if still valid
  if (cachedData && now - cacheTimestamp < CACHE_DURATION) {
    return cachedData;
  }

  try {
    const [cryptoPrices, stockIndex, mutualFunds] = await Promise.all([
      fetchCryptoPrices(),
      fetchStockMarketIndex(),
      fetchMutualFundData(),
    ]);

    const sentiment = analyzeMarketSentiment({ cryptoPrices, stockIndex, mutualFunds });

    cachedData = {
      cryptoPrices,
      stockIndex,
      mutualFunds,
      sentiment,
      lastUpdated: new Date().toISOString(),
    };

    cacheTimestamp = now;

    return cachedData;
  } catch (error) {
    console.error('Error fetching market data:', error);
    return getMockMarketData();
  }
};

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
