'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Download, FileText, BarChart3, AlertCircle } from 'lucide-react';
import { UserFinancialProfile, InvestmentRecommendation } from '@/lib/aiEngine';
import { generatePDFReport, generateTextReport, type ReportData } from '@/lib/reportGenerator';

interface ReportsProps {
  profile: UserFinancialProfile | null;
  recommendations: InvestmentRecommendation | null;
}

export default function Reports({ profile, recommendations }: ReportsProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [downloadType, setDownloadType] = useState<'pdf' | 'text' | null>(null);

  if (!profile || !recommendations) {
    return null;
  }

  const handleDownloadPDF = async () => {
    try {
      setIsGenerating(true);
      setDownloadType('pdf');

      const reportData: ReportData = {
        profile,
        recommendations,
        generatedAt: new Date(),
      };

      // Generate PDF
      generatePDFReport(reportData);

      setDownloadSuccess(true);
      console.log('[v0] PDF report generated successfully');

      // Hide success message after 3 seconds
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (error) {
      console.error('[v0] Error generating PDF report:', error);
      alert('Failed to generate PDF report. Please try again.');
    } finally {
      setIsGenerating(false);
      setDownloadType(null);
    }
  };

  const handleDownloadText = async () => {
    try {
      setIsGenerating(true);
      setDownloadType('text');

      const reportData: ReportData = {
        profile,
        recommendations,
        generatedAt: new Date(),
      };

      // Generate text report
      const textContent = generateTextReport(reportData);

      // Create blob and download
      const blob = new Blob([textContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `OptraFi-Investment-Plan-${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setDownloadSuccess(true);
      console.log('[v0] Text report downloaded successfully');

      // Hide success message after 3 seconds
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (error) {
      console.error('[v0] Error downloading text report:', error);
      alert('Failed to download text report. Please try again.');
    } finally {
      setIsGenerating(false);
      setDownloadType(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Monthly Financial Report
            </CardTitle>
            <CardDescription>
              Download your comprehensive investment plan and analysis
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {downloadSuccess && (
          <Alert className="border-green-200 bg-green-50 dark:bg-green-950">
            <FileText className="h-4 w-4 text-green-600 dark:text-green-400" />
            <AlertDescription className="text-green-800 dark:text-green-200">
              {downloadType === 'pdf'
                ? 'PDF report downloaded successfully!'
                : 'Text report downloaded successfully!'}
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-3">
          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Report Contents</h3>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Financial Summary (Salary, Expenses, Income)</li>
              <li>AI Investment Recommendations</li>
              <li>Monthly Investment Plan & Allocations</li>
              <li>Current Market Insights & Trends</li>
              <li>5-Year Growth Projections</li>
            </ul>
          </div>

          <div className="border-t pt-4 space-y-3">
            <Button
              onClick={handleDownloadPDF}
              disabled={isGenerating}
              className="w-full"
              size="lg"
            >
              <Download className="h-4 w-4 mr-2" />
              {isGenerating && downloadType === 'pdf' ? 'Generating PDF...' : 'Download PDF Report'}
            </Button>

            <Button
              onClick={handleDownloadText}
              disabled={isGenerating}
              variant="outline"
              className="w-full bg-transparent"
              size="lg"
            >
              <Download className="h-4 w-4 mr-2" />
              {isGenerating && downloadType === 'text' ? 'Downloading...' : 'Download Text Report'}
            </Button>
          </div>
        </div>

        <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-950">
          <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <AlertDescription className="text-blue-800 dark:text-blue-200 text-xs">
            Reports are generated entirely in your browser. No data is sent to external servers.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
