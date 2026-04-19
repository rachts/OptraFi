/**
 * OptraFi AI Investment Engine
 * Rule-based engine for generating personalized investment suggestions
 * Now with market-aware recommendations
 */

import type { MarketConditions } from './marketData';

export interface UserFinancialProfile {
  salary: number;
  expenses: number;
  riskLevel: 'low' | 'medium' | 'high';
  investmentGoal?: 'short_term' | 'long_term';
}

export interface InvestmentSuggestion {
  category: string;
  percentage: number;
  description: string;
}

export interface InvestmentRecommendation {
  disposableIncome: number;
  totalSuggestions: InvestmentSuggestion[];
  breakdown: {
    [key: string]: number;
  };
  riskSummary: string;
  monthlyPlan: {
    sipAmount: number;
    lumpSumAllocation: number;
  };
  isMarketAware?: boolean;
  marketAdjustments?: string;
}

/**
 * Calculate disposable income
 */
export const calculateDisposableIncome = (salary: number, expenses: number): number => {
  return Math.max(0, salary - expenses);
};

/**
 * Generate investment recommendations based on financial profile
 * Rule-based engine with different strategies for each risk level
 * Can incorporate market conditions for dynamic adjustments
 */
export const generateInvestmentRecommendations = (
  profile: UserFinancialProfile,
  marketConditions?: MarketConditions
): InvestmentRecommendation => {
  const disposableIncome = calculateDisposableIncome(profile.salary, profile.expenses);
  
  if (disposableIncome <= 0) {
    return {
      disposableIncome: 0,
      totalSuggestions: [
        {
          category: 'Emergency Fund',
          percentage: 100,
          description: 'Build a 6-month emergency fund first',
        },
      ],
      breakdown: { 'Emergency Fund': 100 },
      riskSummary: 'No disposable income available for investments',
      monthlyPlan: { sipAmount: 0, lumpSumAllocation: 0 },
      isMarketAware: false,
    };
  }

  let suggestions: InvestmentSuggestion[] = [];
  let breakdown: { [key: string]: number } = {};
  let marketAdjustments = '';
  let isMarketAware = false;

  // Apply market-aware adjustments if market conditions provided
  let adjustedRiskLevel = profile.riskLevel;
  if (marketConditions) {
    isMarketAware = true;
    const sentiment = marketConditions.sentiment;
    
    // Market-aware logic: adjust allocations based on sentiment
    if (sentiment.overallSentiment === 'bearish' && profile.riskLevel !== 'low') {
      // In bear market, shift toward more conservative allocation
      adjustedRiskLevel = profile.riskLevel === 'high' ? 'medium' : 'low';
      marketAdjustments = 'Market is bearish - shifted to more conservative allocation for capital preservation.';
    } else if (sentiment.overallSentiment === 'bullish' && profile.riskLevel === 'low') {
      // In bull market, can take slightly more risk
      adjustedRiskLevel = 'medium';
      marketAdjustments = 'Market is bullish - slightly increased equity exposure for growth potential.';
    }

    if (sentiment.volatilityLevel === 'high') {
      marketAdjustments += ' High volatility detected - maintaining disciplined SIP approach.';
    }
  }

  // Low Risk Profile
  if (adjustedRiskLevel === 'low') {
    suggestions = [
      {
        category: 'SIP (Mutual Funds)',
        percentage: 50,
        description: 'Systematic Investment Plan in diversified mutual funds',
      },
      {
        category: 'Fixed Deposits',
        percentage: 30,
        description: 'High-yield fixed deposits for capital preservation',
      },
      {
        category: 'Gold ETF',
        percentage: 15,
        description: 'Gold ETFs for inflation protection',
      },
      {
        category: 'Bonds',
        percentage: 5,
        description: 'Government or corporate bonds for steady returns',
      },
    ];
  }
  // Medium Risk Profile
  else if (adjustedRiskLevel === 'medium') {
    suggestions = [
      {
        category: 'Balanced Mutual Funds',
        percentage: 35,
        description: 'Mix of equity and debt mutual funds',
      },
      {
        category: 'Index Funds',
        percentage: 30,
        description: 'Low-cost index funds tracking market indices',
      },
      {
        category: 'Stocks',
        percentage: 20,
        description: 'Diversified portfolio of quality stocks',
      },
      {
        category: 'SIP',
        percentage: 10,
        description: 'Consistent SIP investments',
      },
      {
        category: 'Crypto (Alt)',
        percentage: 5,
        description: 'Small allocation to cryptocurrencies (Bitcoin/Ethereum)',
      },
    ];
  }
  // High Risk Profile
  else if (adjustedRiskLevel === 'high') {
    suggestions = [
      {
        category: 'Stocks',
        percentage: 40,
        description: 'Growth stocks and individual company stocks',
      },
      {
        category: 'Cryptocurrencies',
        percentage: 25,
        description: 'Bitcoin, Ethereum, and altcoins',
      },
      {
        category: 'Growth Funds',
        percentage: 20,
        description: 'Aggressive growth mutual funds',
      },
      {
        category: 'Options Trading',
        percentage: 10,
        description: 'Covered calls and income strategies (advanced)',
      },
      {
        category: 'Emerging Markets',
        percentage: 5,
        description: 'Exposure to high-growth emerging market stocks',
      },
    ];
  }

  // Calculate breakdown in absolute amounts
  suggestions.forEach((suggestion) => {
    breakdown[suggestion.category] = suggestion.percentage;
  });

  // Calculate monthly plan
  const sipAmount = Math.floor(disposableIncome * 0.5); // 50% in SIP
  const lumpSumAllocation = Math.floor(disposableIncome * 0.5); // 50% for lump sum

  const riskSummaries: { [key: string]: string } = {
    low: 'Conservative approach focusing on capital preservation and steady growth through fixed income and mutual funds.',
    medium: 'Balanced strategy combining growth potential with stability across stocks, funds, and alternative investments.',
    high: 'Aggressive growth strategy with significant exposure to high-volatility assets like stocks and cryptocurrencies.',
  };

  return {
    disposableIncome,
    totalSuggestions: suggestions,
    breakdown,
    riskSummary: riskSummaries[adjustedRiskLevel],
    monthlyPlan: {
      sipAmount,
      lumpSumAllocation,
    },
    isMarketAware,
    marketAdjustments: marketAdjustments || undefined,
  };
};

/**
 * Get allocation for a specific category
 */
export const getAllocationForCategory = (
  recommendations: InvestmentRecommendation,
  category: string
): number => {
  return (recommendations.breakdown[category] || 0);
};

/**
 * Calculate monthly investment amounts for each category
 */
export const calculateMonthlyAllocations = (
  recommendations: InvestmentRecommendation
): { [key: string]: number } => {
  const allocations: { [key: string]: number } = {};
  const { disposableIncome, breakdown } = recommendations;

  Object.entries(breakdown).forEach(([category, percentage]) => {
    allocations[category] = Math.floor((disposableIncome * percentage) / 100);
  });

  return allocations;
};
