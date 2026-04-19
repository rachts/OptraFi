/**
 * OptraFi Report Generator
 * Generates PDF reports with financial analysis and investment recommendations
 */

import jsPDF from 'jspdf';
import { UserFinancialProfile, InvestmentRecommendation } from './aiEngine';

export interface ReportData {
  profile: UserFinancialProfile;
  recommendations: InvestmentRecommendation;
  generatedAt: Date;
}

/**
 * Generate market insights text based on current trends
 */
const generateMarketInsights = (): string[] => {
  const insights = [
    'Global markets showing mixed signals with tech stocks leading recovery',
    'Inflation concerns persist; fixed income remains attractive for conservative investors',
    'Cryptocurrency market volatility continues; diversification recommended',
    'Emerging markets offer growth opportunities but require higher risk tolerance',
    'Real estate investment trusts (REITs) provide dividend income with moderate risk',
  ];
  return insights;
};

/**
 * Calculate 5-year growth projection
 */
const calculateGrowthProjection = (disposableIncome: number, riskLevel: string): number[] => {
  const years = [1, 2, 3, 4, 5];
  const riskMultipliers = {
    low: 0.07,      // 7% annual return
    medium: 0.12,   // 12% annual return
    high: 0.18,     // 18% annual return
  };

  const rate = riskMultipliers[riskLevel as keyof typeof riskMultipliers] || 0.12;
  const monthlyInvestment = disposableIncome * 0.5;

  return years.map((year) => {
    // Future value of annuity formula: FV = P * [((1 + r)^n - 1) / r]
    const months = year * 12;
    const monthlyRate = rate / 12;
    const futureValue =
      monthlyInvestment * (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;
    return Math.round(futureValue);
  });
};

/**
 * Generate comprehensive PDF report
 */
export const generatePDFReport = (data: ReportData): void => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPosition = 15;
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;

  // Helper function to add text with wrapping
  const addWrappedText = (text: string, x: number, y: number, maxWidth: number, fontSize: number) => {
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text, maxWidth);
    lines.forEach((line: string) => {
      doc.text(line, x, y);
      y += fontSize / 2.5;
    });
    return y;
  };

  // Header with logo/title
  doc.setFontSize(24);
  doc.setFont(undefined, 'bold');
  doc.text('OptraFi', margin, yPosition);
  yPosition += 8;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text('AI-Powered Investment Plan Report', margin, yPosition);
  yPosition += 2;

  const formattedDate = data.generatedAt.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  doc.text(`Generated: ${formattedDate}`, margin, yPosition);
  yPosition += 8;

  // Divider
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 6;

  // Section 1: Financial Summary
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('1. Financial Summary', margin, yPosition);
  yPosition += 8;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');

  const summaryData = [
    `Monthly Salary: ₹${data.profile.salary.toLocaleString('en-IN')}`,
    `Monthly Expenses: ₹${data.profile.expenses.toLocaleString('en-IN')}`,
    `Disposable Income: ₹${data.recommendations.disposableIncome.toLocaleString('en-IN')}`,
    `Investment Risk Level: ${data.profile.riskLevel.toUpperCase()}`,
    `Investment Goal: ${(data.profile.investmentGoal || 'long_term').replace('_', ' ').toUpperCase()}`,
  ];

  summaryData.forEach((item) => {
    doc.text(item, margin + 3, yPosition);
    yPosition += 6;
  });

  yPosition += 2;

  // Section 2: Investment Recommendations
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('2. AI Investment Recommendations', margin, yPosition);
  yPosition += 8;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  yPosition = addWrappedText(
    `Risk Strategy: ${data.recommendations.riskSummary}`,
    margin + 3,
    yPosition,
    contentWidth - 6,
    10
  );

  yPosition += 6;
  doc.setFont(undefined, 'bold');
  doc.text('Recommended Allocation:', margin + 3, yPosition);
  yPosition += 4;

  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);

  data.recommendations.totalSuggestions.forEach((suggestion) => {
    const line = `• ${suggestion.category}: ${suggestion.percentage}%`;
    doc.text(line, margin + 6, yPosition);
    yPosition += 4;
    yPosition = addWrappedText(
      suggestion.description,
      margin + 9,
      yPosition,
      contentWidth - 12,
      8
    );
    yPosition += 2;
  });

  yPosition += 4;

  // Section 3: Monthly Investment Plan
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('3. Monthly Investment Plan', margin, yPosition);
  yPosition += 8;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');

  const monthlyPlanData = [
    `Monthly SIP Amount: ₹${data.recommendations.monthlyPlan.sipAmount.toLocaleString('en-IN')}`,
    `Lump Sum Allocation: ₹${data.recommendations.monthlyPlan.lumpSumAllocation.toLocaleString('en-IN')}`,
  ];

  monthlyPlanData.forEach((item) => {
    doc.text(item, margin + 3, yPosition);
    yPosition += 6;
  });

  yPosition += 4;

  // Section 4: Market Insights
  if (yPosition > pageHeight - 60) {
    doc.addPage();
    yPosition = margin;
  }

  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('4. Market Insights', margin, yPosition);
  yPosition += 8;

  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');

  generateMarketInsights().forEach((insight) => {
    doc.text(`• ${insight}`, margin + 3, yPosition);
    yPosition += 5;
  });

  yPosition += 6;

  // Section 5: Growth Projections
  if (yPosition > pageHeight - 50) {
    doc.addPage();
    yPosition = margin;
  }

  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('5. 5-Year Growth Projection', margin, yPosition);
  yPosition += 8;

  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');

  const projections = calculateGrowthProjection(
    data.recommendations.disposableIncome,
    data.profile.riskLevel
  );

  doc.text('Estimated portfolio value after consistent monthly investments:', margin + 3, yPosition);
  yPosition += 5;

  projections.forEach((value, index) => {
    const year = index + 1;
    doc.text(
      `Year ${year}: ₹${value.toLocaleString('en-IN')}`,
      margin + 6,
      yPosition
    );
    yPosition += 5;
  });

  yPosition += 6;

  // Footer with disclaimer
  if (yPosition > pageHeight - 30) {
    doc.addPage();
    yPosition = margin;
  }

  doc.setFontSize(8);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(128, 128, 128);

  const disclaimer = `Disclaimer: This report is generated based on the financial information and risk profile provided. 
Projected returns are estimates based on historical averages and are not guarantees. 
Actual results may vary. Consult with a certified financial advisor before making investment decisions. 
OptraFi provides recommendations only and does not manage investments or guarantee returns.`;

  yPosition = addWrappedText(disclaimer, margin, yPosition, contentWidth, 8);

  // Save PDF
  const fileName = `OptraFi-Investment-Plan-${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
};

/**
 * Generate simple text-based report
 */
export const generateTextReport = (data: ReportData): string => {
  const lines: string[] = [];

  lines.push('='.repeat(60));
  lines.push('OPTRAFI - INVESTMENT PLAN REPORT');
  lines.push('='.repeat(60));
  lines.push('');

  lines.push(`Generated: ${data.generatedAt.toLocaleString('en-IN')}`);
  lines.push('');

  lines.push('FINANCIAL SUMMARY');
  lines.push('-'.repeat(60));
  lines.push(`Monthly Salary: ₹${data.profile.salary.toLocaleString('en-IN')}`);
  lines.push(`Monthly Expenses: ₹${data.profile.expenses.toLocaleString('en-IN')}`);
  lines.push(`Disposable Income: ₹${data.recommendations.disposableIncome.toLocaleString('en-IN')}`);
  lines.push(`Risk Level: ${data.profile.riskLevel.toUpperCase()}`);
  lines.push(`Investment Goal: ${(data.profile.investmentGoal || 'long_term').replace('_', ' ').toUpperCase()}`);
  lines.push('');

  lines.push('INVESTMENT RECOMMENDATIONS');
  lines.push('-'.repeat(60));
  lines.push(`Strategy: ${data.recommendations.riskSummary}`);
  lines.push('');
  lines.push('Recommended Allocation:');
  data.recommendations.totalSuggestions.forEach((suggestion) => {
    lines.push(`  • ${suggestion.category}: ${suggestion.percentage}%`);
    lines.push(`    ${suggestion.description}`);
  });
  lines.push('');

  lines.push('MONTHLY INVESTMENT PLAN');
  lines.push('-'.repeat(60));
  lines.push(`Monthly SIP Amount: ₹${data.recommendations.monthlyPlan.sipAmount.toLocaleString('en-IN')}`);
  lines.push(`Lump Sum Allocation: ₹${data.recommendations.monthlyPlan.lumpSumAllocation.toLocaleString('en-IN')}`);
  lines.push('');

  lines.push('MARKET INSIGHTS');
  lines.push('-'.repeat(60));
  generateMarketInsights().forEach((insight) => {
    lines.push(`• ${insight}`);
  });
  lines.push('');

  lines.push('5-YEAR GROWTH PROJECTION');
  lines.push('-'.repeat(60));
  const projections = calculateGrowthProjection(
    data.recommendations.disposableIncome,
    data.profile.riskLevel
  );
  projections.forEach((value, index) => {
    lines.push(`Year ${index + 1}: ₹${value.toLocaleString('en-IN')}`);
  });

  lines.push('');
  lines.push('='.repeat(60));

  return lines.join('\n');
};
