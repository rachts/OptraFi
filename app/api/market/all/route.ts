import { NextResponse } from 'next/server';
import { fetchAllMarketDataServer } from '@/lib/marketDataServer';

export const runtime = 'nodejs';

/**
 * GET /api/market/all
 * Fetch all market data: crypto, stocks, mutual funds, sentiment
 */
export async function GET() {
  try {
    const marketData = await fetchAllMarketDataServer();
    return NextResponse.json({
      success: true,
      data: marketData,
      timestamp: new Date().toISOString(),
      cached: false,
    });
  } catch (error) {
    console.error('[v0] Market API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch market data',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
