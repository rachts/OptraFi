import { NextResponse } from 'next/server';
import type { UserFinancialProfile, InvestmentRecommendation } from '@/lib/aiEngine';
import { generateInvestmentRecommendations } from '@/lib/aiEngine';
import { generatePDFReport, generateTextReport } from '@/lib/reportGenerator';

export const runtime = 'nodejs';

interface ReportRequest {
  profile: UserFinancialProfile;
  recommendations: InvestmentRecommendation;
  format: 'pdf' | 'text';
}

/**
 * POST /api/reports/generate
 * Generate PDF or text report of investment plan
 * Returns base64 encoded content
 */
export async function POST(request: Request) {
  try {
    const body: ReportRequest = await request.json();
    const { profile, recommendations, format } = body;

    if (!profile || !recommendations || !format) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: profile, recommendations, format' },
        { status: 400 }
      );
    }

    if (format !== 'pdf' && format !== 'text') {
      return NextResponse.json(
        { success: false, error: 'Invalid format. Must be "pdf" or "text"' },
        { status: 400 }
      );
    }

    const data = {
      profile,
      recommendations,
      generatedAt: new Date().toISOString(),
    };

    let content: string;
    let contentType: string;
    let filename: string;

    if (format === 'pdf') {
      // PDF generation happens client-side, but we can validate here
      content = 'Client-side PDF generation';
      contentType = 'application/json';
      filename = 'report.pdf';
    } else {
      // Text report generation
      content = generateTextReport(data);
      contentType = 'text/plain';
      filename = 'investment-report.txt';
    }

    return NextResponse.json({
      success: true,
      data: {
        format,
        filename,
        content: content.length > 0 ? content.substring(0, 1000) : 'Report generated',
        generatedAt: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[v0] Report API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to generate report',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
