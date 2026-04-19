import { NextResponse } from 'next/server';
import { fetchCryptoPricesServer } from '@/lib/marketDataServer';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const cryptoPrices = await fetchCryptoPricesServer();
    return NextResponse.json({
      success: true,
      data: cryptoPrices,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[v0] Crypto API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch crypto prices',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
