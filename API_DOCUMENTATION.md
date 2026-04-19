# OptraFi Backend API Documentation

## Overview

OptraFi provides a complete RESTful API backend for investment recommendations, market data, wallet management, and financial profile storage. All endpoints support JSON requests and responses.

## Base URL

```
http://localhost:3000/api
```

## Health Check

### GET /api/health

Check if the server and all services are operational.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-01-26T10:30:00Z",
  "services": {
    "api": true,
    "marketData": true,
    "wallet": true,
    "recommendations": true
  },
  "version": "1.0.0"
}
```

---

## Market Data Endpoints

### GET /api/market/crypto

Fetch real-time cryptocurrency prices and 24-hour changes.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "symbol": "BTC",
      "name": "Bitcoin",
      "price": 2456789,
      "change24h": 1.25,
      "marketCap": 48567890000
    },
    {
      "symbol": "ETH",
      "name": "Ethereum",
      "price": 185643,
      "change24h": 0.85,
      "marketCap": 22345678000
    }
  ],
  "timestamp": "2026-01-26T10:30:00Z"
}
```

### GET /api/market/all

Fetch all market data including crypto, stocks, mutual funds, and market sentiment.

**Response:**
```json
{
  "success": true,
  "data": {
    "cryptoPrices": [...],
    "stockIndex": [
      {
        "name": "NIFTY 50",
        "value": 23456.75,
        "change": 156.25,
        "changePercent": 0.67
      }
    ],
    "mutualFunds": [...],
    "sentiment": {
      "overallSentiment": "bullish",
      "cryptoTrend": "up",
      "stockTrend": "neutral",
      "volatilityLevel": "medium",
      "recommendations": [...]
    },
    "lastUpdated": "2026-01-26T10:30:00Z"
  },
  "timestamp": "2026-01-26T10:30:00Z"
}
```

---

## Recommendations Endpoint

### POST /api/recommendations

Generate AI-powered investment recommendations based on financial profile with market awareness.

**Request:**
```json
{
  "salary": 100000,
  "expenses": 60000,
  "riskLevel": "medium",
  "investmentGoal": "long_term"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "disposableIncome": 40000,
    "totalSuggestions": [
      {
        "category": "Balanced Mutual Funds",
        "percentage": 35,
        "description": "Mix of equity and debt mutual funds"
      }
    ],
    "breakdown": {
      "Balanced Mutual Funds": 14000,
      "Index Funds": 12000
    },
    "riskSummary": "Balanced approach with moderate growth potential",
    "monthlyPlan": {
      "sipAmount": 20000,
      "lumpSumAllocation": 10000
    },
    "isMarketAware": true,
    "marketAdjustments": "Market is bullish - slightly increased equity exposure"
  },
  "timestamp": "2026-01-26T10:30:00Z"
}
```

---

## Reports Endpoint

### POST /api/reports/generate

Generate investment plan report in PDF or text format.

**Request:**
```json
{
  "profile": {
    "salary": 100000,
    "expenses": 60000,
    "riskLevel": "medium",
    "investmentGoal": "long_term"
  },
  "recommendations": {
    "disposableIncome": 40000,
    "totalSuggestions": [...],
    "breakdown": {...},
    "riskSummary": "...",
    "monthlyPlan": {...}
  },
  "format": "pdf"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "format": "pdf",
    "filename": "report.pdf",
    "content": "Report generated...",
    "generatedAt": "2026-01-26T10:30:00Z"
  },
  "timestamp": "2026-01-26T10:30:00Z"
}
```

**Note:** PDF generation happens client-side using jsPDF. The API validates the request structure.

---

## Wallet & Profile Endpoints

### GET /api/wallet/profile?address=0x...

Retrieve financial profile for a wallet address.

**Query Parameters:**
- `address` (required): Ethereum wallet address

**Response (Profile Found):**
```json
{
  "success": true,
  "data": {
    "walletAddress": "0x1234567890123456789012345678901234567890",
    "salary": 100000,
    "expenses": 60000,
    "riskLevel": "medium",
    "investmentGoal": "long_term",
    "createdAt": "2026-01-20T10:30:00Z",
    "updatedAt": "2026-01-26T10:30:00Z"
  },
  "timestamp": "2026-01-26T10:30:00Z"
}
```

**Response (No Profile):**
```json
{
  "success": true,
  "data": null,
  "message": "No profile found for this wallet",
  "timestamp": "2026-01-26T10:30:00Z"
}
```

### POST /api/wallet/profile

Create or update a financial profile for a wallet.

**Request:**
```json
{
  "walletAddress": "0x1234567890123456789012345678901234567890",
  "salary": 100000,
  "expenses": 60000,
  "riskLevel": "medium",
  "investmentGoal": "long_term"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "walletAddress": "0x1234567890123456789012345678901234567890",
    "salary": 100000,
    "expenses": 60000,
    "riskLevel": "medium",
    "investmentGoal": "long_term",
    "createdAt": "2026-01-26T10:30:00Z",
    "updatedAt": "2026-01-26T10:30:00Z"
  },
  "message": "Profile saved successfully",
  "timestamp": "2026-01-26T10:30:00Z"
}
```

### DELETE /api/wallet/profile?address=0x...

Delete a financial profile for a wallet address.

**Query Parameters:**
- `address` (required): Ethereum wallet address

**Response:**
```json
{
  "success": true,
  "data": {
    "deleted": true
  },
  "message": "Profile deleted successfully",
  "timestamp": "2026-01-26T10:30:00Z"
}
```

---

## Authentication Endpoints

### GET /api/auth/verify

Generate a nonce for wallet sign-in authentication.

**Response:**
```json
{
  "success": true,
  "data": {
    "nonce": "abc123def456",
    "message": "Sign this message to authenticate with OptraFi:\n\nNonce: abc123def456\nTimestamp: 2026-01-26T10:30:00Z",
    "expiresIn": 600
  },
  "timestamp": "2026-01-26T10:30:00Z"
}
```

### POST /api/auth/verify

Verify wallet signature and obtain session token.

**Request:**
```json
{
  "message": "Sign this message to authenticate...",
  "signature": "0xabc123...",
  "address": "0x1234567890123456789012345678901234567890"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "sessionToken": "eyJhZGRyZXNzIjoiMHgxMjM0NTY3ODkwIiwiaWF0IjoxNjM4MzYwMDAwLCJleHAiOjE2MzgzNjAwMDB9",
    "address": "0x1234567890123456789012345678901234567890",
    "expiresIn": 86400
  },
  "timestamp": "2026-01-26T10:30:00Z"
}
```

---

## Error Responses

All endpoints return errors in this format:

```json
{
  "success": false,
  "error": "Error message",
  "details": "Detailed error information",
  "timestamp": "2026-01-26T10:30:00Z"
}
```

**Common HTTP Status Codes:**
- `200`: Success
- `400`: Bad Request (missing/invalid parameters)
- `401`: Unauthorized (invalid signature)
- `404`: Not Found
- `500`: Server Error
- `503`: Service Unavailable

---

## Rate Limiting

Currently no rate limiting is implemented. For production deployment, implement:

```
- 100 requests per minute per IP for market data
- 50 requests per minute per wallet address for recommendations
- 10 requests per minute for authentication
```

---

## Caching Strategy

- **Market Data**: Cached for 60 seconds
- **Recommendations**: Not cached (computed on-demand)
- **Wallet Profiles**: In-memory storage (replace with database for production)
- **Health Check**: No caching

---

## Backend Architecture

### Technology Stack
- **Framework**: Next.js 16 with API Routes
- **Runtime**: Node.js
- **Language**: TypeScript
- **External APIs**: CoinGecko for cryptocurrency data

### Data Flow

```
Client Request
    ↓
API Route Handler
    ↓
Server-side Processing
    ↓
External API Calls (if needed)
    ↓
Response Formatting
    ↓
Client Response
```

### Key Features

1. **Server-side Processing**: All external API calls happen on the server to avoid CORS issues
2. **Market Awareness**: AI recommendations adapt based on real market conditions
3. **Signature Verification**: Secure wallet authentication using ethers.js
4. **Session Management**: Stateless JWT-like tokens for authenticated requests
5. **Error Handling**: Comprehensive error handling with graceful degradation

---

## Example Workflows

### Workflow 1: Get Investment Recommendations

```bash
# 1. Get market data
curl http://localhost:3000/api/market/all

# 2. Request recommendations based on profile
curl -X POST http://localhost:3000/api/recommendations \
  -H "Content-Type: application/json" \
  -d '{
    "salary": 100000,
    "expenses": 60000,
    "riskLevel": "medium"
  }'

# 3. Generate and download report
curl -X POST http://localhost:3000/api/reports/generate \
  -H "Content-Type: application/json" \
  -d '{
    "profile": {...},
    "recommendations": {...},
    "format": "text"
  }'
```

### Workflow 2: Wallet Authentication & Profile Management

```bash
# 1. Get nonce for signing
curl http://localhost:3000/api/auth/verify

# 2. User signs message in wallet, then verify
curl -X POST http://localhost:3000/api/auth/verify \
  -H "Content-Type: application/json" \
  -d '{
    "message": "...",
    "signature": "0x...",
    "address": "0x..."
  }'

# 3. Save financial profile
curl -X POST http://localhost:3000/api/wallet/profile \
  -H "Content-Type: application/json" \
  -d '{
    "walletAddress": "0x...",
    "salary": 100000,
    "expenses": 60000,
    "riskLevel": "medium"
  }'

# 4. Retrieve profile later
curl "http://localhost:3000/api/wallet/profile?address=0x..."

# 5. Delete profile if needed
curl -X DELETE "http://localhost:3000/api/wallet/profile?address=0x..."
```

---

## Production Deployment Considerations

1. **Database**: Replace in-memory profile storage with PostgreSQL or MongoDB
2. **Authentication**: Implement proper JWT tokens and refresh mechanisms
3. **Rate Limiting**: Add Redis-based rate limiting
4. **Caching**: Implement Redis for distributed caching
5. **Logging**: Add structured logging with Datadog or similar
6. **Monitoring**: Set up error tracking with Sentry
7. **Security**: Add CORS properly, implement HTTPS-only, add security headers
8. **API Keys**: Implement API key management for external services

---

## Version History

- **v1.0.0** (2026-01-26): Initial release with market data, recommendations, wallet profiles, and authentication
