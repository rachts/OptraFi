## Market Data Integration for OptraFi

### Overview

OptraFi now includes real-time market data integration with automatic sentiment analysis and market-aware investment recommendations. The system fetches live data from public APIs and adjusts investment strategies based on current market conditions.

### New Features

#### 1. Real-Time Market Data Module (`/lib/marketData.ts`)

**Integrated APIs:**
- **CoinGecko API** - Free cryptocurrency price data
  - Bitcoin, Ethereum, BNB, Solana
  - 24-hour price changes
  - Market capitalization
  - No API key required

- **Stock Market Indices** - Mock data (ready for Alpha Vantage integration)
  - NIFTY 50, S&P 500, SENSEX
  - Daily percentage changes
  - Index point changes

- **Mutual Funds** - Sample NAV data
  - 1-year and 3-year returns
  - Pre-loaded popular fund data

**Key Functions:**
- `fetchCryptoPrices()` - Get real-time crypto prices
- `fetchStockMarketIndex()` - Get stock index data
- `fetchMutualFundData()` - Get mutual fund information
- `analyzeMarketSentiment()` - Generate market sentiment
- `fetchAllMarketData()` - Unified data fetching with caching

**Data Caching:**
- 1-minute cache duration to reduce API calls
- Auto-refresh every 60 seconds on dashboard and market page
- Fallback to mock data on API failures

#### 2. Market-Aware AI Engine Updates (`/lib/aiEngine.ts`)

**Dynamic Recommendation Adjustments:**

The AI engine now accepts optional `marketConditions` parameter and adjusts recommendations based on market sentiment:

**Bearish Market Logic:**
- If market sentiment is bearish and user risk level is not low
- Shift allocation toward more conservative profile
- High risk → Medium risk allocation
- Medium risk → Low risk allocation
- Message: "Market is bearish - shifted to more conservative allocation for capital preservation"

**Bullish Market Logic:**
- If market sentiment is bullish and user risk level is low
- Increase to medium risk allocation for growth opportunity
- Message: "Market is bullish - slightly increased equity exposure for growth potential"

**Volatility Handling:**
- High volatility warning added to recommendations
- SIP approach emphasized for disciplined investing

**New Return Fields:**
- `isMarketAware: boolean` - Indicates if market conditions influenced recommendations
- `marketAdjustments: string` - Explanation of market-based adjustments

#### 3. Market Insights Page (`/app/market/page.tsx`)

**Features:**
- Live cryptocurrency price cards with 24h trends
- Stock market indices with daily changes
- Mutual fund performance data (NAV, 1Y, 3Y returns)
- Market sentiment overview with recommendations
- Volatility level indicators
- Auto-refresh every 60 seconds
- Responsive design (mobile-optimized)
- Loading states and error handling
- Risk advisory disclaimer

**Visual Elements:**
- Trending up/down icons for price movements
- Color-coded sentiment (green for bullish, red for bearish, yellow for neutral)
- Formatted currency display for prices and market caps
- Real-time market status banner

#### 4. Dashboard Integration Updates (`/app/page.tsx`)

**New Sidebar Widget:**
- Market Status Card showing:
  - Current market sentiment
  - BTC and ETH 24h changes
  - Color-coded background (bullish/bearish/neutral)
  - Updates automatically with market data

**Market-Aware Recommendation Card:**
- Displays when recommendations are adjusted based on market conditions
- Shows specific adjustments made to allocation strategy
- Blue highlight for visibility

**Navigation:**
- "View Market Insights" button links to `/app/market` page
- Quick access to detailed market analysis

**Market Data Loading:**
- Automatic fetch on dashboard mount
- 60-second refresh interval
- Non-blocking (loads in background)
- Graceful error handling with fallback data

### Architecture

```
OptraFi Market Data System
├── Frontend API Integration
│   ├── CoinGecko (no auth required)
│   ├── Mock Stock Data
│   └── Mock Mutual Funds
│
├── Data Processing
│   ├── Sentiment Analysis
│   ├── Volatility Detection
│   └── Trend Calculation
│
├── AI Integration
│   ├── Market-Aware Recommendations
│   ├── Risk Adjustment Logic
│   └── Dynamic Allocation
│
└── UI Presentation
    ├── Market Insights Page
    ├── Dashboard Widgets
    └── Real-time Status Indicators
```

### Data Flow

```
1. User visits dashboard
   ↓
2. Market data fetching starts in background
   ↓
3. CoinGecko API called for crypto prices
   ↓
4. Market sentiment analyzed
   ↓
5. Dashboard shows market status widget
   ↓
6. User enters financial profile
   ↓
7. AI engine receives market conditions
   ↓
8. Recommendations generated with market awareness
   ↓
9. Market adjustments displayed to user
```

### Market Sentiment Logic

**Sentiment Calculation:**

1. **Crypto Trend:** Average 24h change of all crypto prices
   - Up: +2% or higher
   - Down: -2% or lower
   - Neutral: Between -2% and +2%

2. **Stock Trend:** Average percentage change of stock indices
   - Up: +1% or higher
   - Down: -1% or lower
   - Neutral: Between -1% and +1%

3. **Volatility Level:** Sum of absolute changes
   - High: >5% combined volatility
   - Medium: 2-5% volatility
   - Low: <2% volatility

4. **Overall Sentiment:**
   - Bullish: Both crypto and stocks trending up
   - Bearish: Both crypto and stocks trending down
   - Neutral: Mixed or single trending

**Recommendation Generation:**
- Risk advisory messages based on volatility
- Actionable suggestions for current market conditions
- Emphasis on disciplined investing during high volatility

### Usage Examples

**Example 1: Bearish Market Scenario**
```
Market Status: Bearish
- BTC 24h: -3.5%
- ETH 24h: -2.8%
- NIFTY 50: -1.2%

User Profile: High Risk
Original Allocation: 40% Stocks, 25% Crypto, 20% Growth Funds, 10% Options, 5% Emerging

Market-Aware Adjustment:
"Market is bearish - shifted to more conservative allocation for capital preservation."

Adjusted Allocation: Medium Risk Profile
- 35% Balanced Funds, 30% Index Funds, 20% Stocks, 10% SIP, 5% Crypto

Result: Reduced risk exposure while maintaining growth potential
```

**Example 2: High Volatility Alert**
```
Market Status: Neutral with High Volatility
- Total volatility: 6.5%

Recommendation: "High volatility detected - maintaining disciplined SIP approach."

Action: Encourage consistent monthly investments regardless of market swings
```

**Example 3: Bullish Market Opportunity**
```
Market Status: Bullish
- BTC 24h: +5.2%
- ETH 24h: +3.8%
- NIFTY 50: +2.1%

User Profile: Low Risk
Original Allocation: 50% SIP, 30% FDs, 15% Gold, 5% Bonds

Market-Aware Adjustment:
"Market is bullish - slightly increased equity exposure for growth potential."

Adjusted Allocation: Medium Risk Profile
- Increased equity/growth fund allocation by 5-10%

Result: Balanced opportunity to capture growth while maintaining safety
```

### API Reference

#### Fetch Crypto Prices
```typescript
const prices = await fetchCryptoPrices();
// Returns: CryptoPrice[]
// Sample:
// {
//   symbol: 'BTC',
//   name: 'Bitcoin',
//   price: 2456789,
//   change24h: 1.25,
//   marketCap: 48567890000
// }
```

#### Analyze Sentiment
```typescript
const sentiment = analyzeMarketSentiment(conditions);
// Returns: MarketSentiment
// {
//   overallSentiment: 'bullish' | 'bearish' | 'neutral',
//   cryptoTrend: 'up' | 'down' | 'neutral',
//   stockTrend: 'up' | 'down' | 'neutral',
//   volatilityLevel: 'low' | 'medium' | 'high',
//   recommendations: string[]
// }
```

#### Generate Market-Aware Recommendations
```typescript
const recommendations = generateInvestmentRecommendations(
  profile,
  marketConditions  // Optional parameter for market awareness
);
// Returns: InvestmentRecommendation with:
// - isMarketAware: boolean
// - marketAdjustments: string (optional explanation)
```

### Performance Considerations

**API Calls:**
- CoinGecko: ~2KB response, rate limit: 10-50 calls/minute free tier
- No stock market API calls (uses mock data)
- Caching: 1 minute per request
- Total refresh: ~500ms with network

**Browser Storage:**
- Wallet profiles: ~500 bytes each
- Market cache: ~2KB
- Total overhead: <5MB per user

**Network:**
- Mobile-friendly (minimal data)
- Automatic fallback on API failure
- Graceful degradation with mock data

### Future Enhancements

1. **Advanced APIs:**
   - Alpha Vantage integration for real stock data
   - Polygon.io for crypto market depth
   - Yahoo Finance for additional indices

2. **Machine Learning:**
   - Sentiment prediction model
   - Pattern recognition for market trends
   - Personalized market alerts

3. **Blockchain Storage:**
   - Market data on-chain for transparency
   - Historical data archive
   - Decentralized sentiment oracle

4. **Premium Features:**
   - Custom market alerts
   - Portfolio correlation analysis
   - Advanced risk metrics
   - Expert commentary

### Troubleshooting

**Market data not loading?**
- Check browser console for API errors
- Verify internet connection
- Clear browser cache and reload
- Data falls back to mock values automatically

**Recommendations not market-aware?**
- Ensure market data has loaded (check sidebar widget)
- Verify sentiment calculation is working
- Try refreshing the page

**Auto-refresh not working?**
- Browser tab might be in background (browser throttles)
- Manually click "Refresh Now" button on market page
- Check browser console for errors

### Privacy & Security

- All market data is public information
- No personal data mixed with market data
- API calls use CORS-enabled endpoints
- No authentication required (public APIs)
- No server involvement (client-side only)
- Caching respects API rate limits

### Integration Checklist

- ✅ Market data module created
- ✅ CoinGecko API integrated
- ✅ Sentiment analysis implemented
- ✅ AI engine market-aware logic added
- ✅ Market Insights page built
- ✅ Dashboard widgets updated
- ✅ Auto-refresh implemented
- ✅ Error handling added
- ✅ Mock data fallback enabled
- ✅ Responsive design complete

---

**Last Updated:** January 2026  
**Status:** Production Ready  
**API Dependencies:** CoinGecko (Free Tier)
