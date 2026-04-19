import { NextResponse } from 'next/server';
import type { UserFinancialProfile } from '@/lib/aiEngine';
import { generateInvestmentRecommendations } from '@/lib/aiEngine';
import { fetchAllMarketDataServer } from '@/lib/marketDataServer';

export const runtime = 'nodejs';

/**
 * POST /api/recommendations
 * Generate investment recommendations based on financial profile
 * Optionally uses current market data for market-aware recommendations
 */
export async function POST(request: Request) {
  try {
    const profile: UserFinancialProfile = await request.json();

    // Validate profile
    if (!profile.salary || !profile.expenses || !profile.riskLevel) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: salary, expenses, riskLevel' },
        { status: 400 }
      );
    }

    // Fetch market data for market-aware recommendations
    const marketData = await fetchAllMarketDataServer();

    // Generate recommendations with market awareness
    const recommendations = generateInvestmentRecommendations(profile, marketData);

    return NextResponse.json({
      success: true,
      data: recommendations,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[v0] Recommendations API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to generate recommendations',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
