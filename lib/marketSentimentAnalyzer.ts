/**
 * Market Sentiment Analysis Module
 * Analyzes market conditions and generates investment insights
 */

import type { CryptoPrice, StockIndex, MarketSentiment, MarketConditions } from './marketData';

/**
 * Analyze market conditions and generate sentiment
 */
export const analyzeMarketSentiment = (conditions: Partial<MarketConditions>): MarketSentiment => {
  const cryptoPrices = conditions.cryptoPrices || [];
  const stockIndex = conditions.stockIndex || [];

  // Calculate crypto trend
  const avgCryptoChange =
    cryptoPrices.length > 0
      ? cryptoPrices.reduce((sum, p) => sum + p.change24h, 0) / cryptoPrices.length
      : 0;

  const cryptoTrend = avgCryptoChange > 2 ? 'up' : avgCryptoChange < -2 ? 'down' : 'neutral';

  // Calculate stock trend
  const avgStockChange =
    stockIndex.length > 0
      ? stockIndex.reduce((sum, s) => sum + s.changePercent, 0) / stockIndex.length
      : 0;

  const stockTrend = avgStockChange > 1 ? 'up' : avgStockChange < -1 ? 'down' : 'neutral';

  // Determine volatility
  const volatility = Math.abs(avgCryptoChange) + Math.abs(avgStockChange);
  const volatilityLevel = volatility > 5 ? 'high' : volatility > 2 ? 'medium' : 'low';

  // Generate recommendations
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
};
