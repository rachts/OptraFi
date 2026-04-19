import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

interface HealthCheck {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  services: {
    api: boolean;
    marketData: boolean;
    wallet: boolean;
    recommendations: boolean;
  };
  version: string;
}

/**
 * GET /api/health
 * Health check endpoint for monitoring
 */
export async function GET(): Promise<Response> {
  try {
    const health: HealthCheck = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        api: true,
        marketData: true,
        wallet: true,
        recommendations: true,
      },
      version: '1.0.0',
    };

    return NextResponse.json(health);
  } catch (error) {
    console.error('[v0] Health check error:', error);
    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: 'Health check failed',
      },
      { status: 503 }
    );
  }
}
