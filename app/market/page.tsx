'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, TrendingDown, AlertTriangle, ArrowLeft, RefreshCw } from 'lucide-react';
import { fetchAllMarketData, type MarketConditions } from '@/lib/marketData';

export default function MarketInsights() {
  const [marketData, setMarketData] = useState<MarketConditions | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const loadMarketData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchAllMarketData();
      setMarketData(data);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('[v0] Error loading market data:', err);
      setError('Failed to load market data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarketData();

    // Auto-refresh every 5 minutes to respect API rate limits
    const interval = setInterval(loadMarketData, 300000);
    return () => clearInterval(interval);
  }, []);

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(price);
  };

  const formatMarketCap = (value: number): string => {
    if (value >= 1e9) return `₹${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `₹${(value / 1e6).toFixed(2)}M`;
    return `₹${value.toLocaleString()}`;
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish':
        return 'border-green-200 bg-green-50 dark:bg-green-950';
      case 'bearish':
        return 'border-red-200 bg-red-50 dark:bg-red-950';
      default:
        return 'border-yellow-200 bg-yellow-50 dark:bg-yellow-950';
    }
  };

  const getSentimentTextColor = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish':
        return 'text-green-900 dark:text-green-100';
      case 'bearish':
        return 'text-red-900 dark:text-red-100';
      default:
        return 'text-yellow-900 dark:text-yellow-100';
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-background to-secondary/20 py-8 px-4 sm:px-6 lg:px-8 xl:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10 space-y-4">
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>

          <div className="space-y-2">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-balance">Market Insights</h1>
            <p className="text-base sm:text-lg lg:text-xl text-muted-foreground">Real-time market data and investment sentiment analysis</p>
          </div>
        </div>

        {/* Refresh Button and Last Updated */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div className="text-sm text-muted-foreground">
            {lastRefresh && (
              <>
                <span className="hidden sm:inline">Last updated: </span>
                <span className="font-semibold">{lastRefresh.toLocaleTimeString()}</span>
              </>
            )}
          </div>
          <Button onClick={loadMarketData} disabled={loading} variant="outline" size="sm">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Refreshing...' : 'Refresh Now'}
          </Button>
        </div>

        {error && (
          <Alert className="mb-8 border-destructive/50 bg-destructive/5">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <AlertDescription className="text-destructive/80">{error}</AlertDescription>
          </Alert>
        )}

        {/* Market Sentiment Overview - Enhanced */}
        {loading ? (
          <Skeleton className="h-32 mb-10 rounded-xl" />
        ) : marketData ? (
          <Card className={`mb-10 border-2 ${
            marketData.sentiment.overallSentiment === 'bullish'
              ? 'border-accent/50 bg-accent/5'
              : marketData.sentiment.overallSentiment === 'bearish'
                ? 'border-destructive/50 bg-destructive/5'
                : 'border-primary/50 bg-primary/5'
          }`}>
            <CardHeader className="pb-4">
              <CardTitle className="text-2xl">
                Market Sentiment: 
                <span className={`ml-3 inline-flex items-center gap-2 ${
                  marketData.sentiment.overallSentiment === 'bullish'
                    ? 'text-accent'
                    : marketData.sentiment.overallSentiment === 'bearish'
                      ? 'text-destructive'
                      : 'text-primary'
                }`}>
                  {marketData.sentiment.overallSentiment.toUpperCase()}
                  {marketData.sentiment.overallSentiment === 'bullish' ? (
                    <TrendingUp className="h-5 w-5" />
                  ) : (
                    <TrendingDown className="h-5 w-5" />
                  )}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Volatility Level</p>
                  <p className="text-lg font-semibold capitalize">{marketData.sentiment.volatilityLevel}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Crypto Trend</p>
                  <p className="text-lg font-semibold capitalize">{marketData.sentiment.cryptoTrend}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Stock Trend</p>
                  <p className="text-lg font-semibold capitalize">{marketData.sentiment.stockTrend}</p>
                </div>
              </div>
              <div className="border-t border-border/50 pt-4">
                <p className="text-sm font-semibold mb-3">Key Insights</p>
                <ul className="space-y-2">
                  {marketData.sentiment.recommendations.slice(0, 3).map((rec, idx) => (
                    <li key={idx} className="flex gap-2 text-sm">
                      <span className="text-primary/60">•</span>
                      <span className="text-muted-foreground">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {/* Main Content Grid - Enhanced for Desktop */}
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Cryptocurrency Section */}
          <div className="lg:col-span-1 space-y-4">
            <h2 className="text-2xl font-bold px-1">Cryptocurrencies</h2>
            {loading ? (
              <>
                <Skeleton className="h-32 rounded-lg" />
                <Skeleton className="h-32 rounded-lg" />
              </>
            ) : marketData ? (
              marketData.cryptoPrices.map((crypto) => (
                <Card key={crypto.symbol} className="hover:border-primary/50 transition-colors">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">
                      {crypto.name} ({crypto.symbol})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Current Price</p>
                        <p className="text-2xl font-bold">{formatPrice(crypto.price)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">24h Change</p>
                        <p
                          className={`text-2xl font-bold flex items-center gap-2 ${
                            crypto.change24h > 0 ? 'text-accent' : 'text-destructive'
                          }`}
                        >
                          {crypto.change24h > 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                          {crypto.change24h > 0 ? '+' : ''}
                          {crypto.change24h.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-border/50">
                      <p className="text-sm text-muted-foreground mb-1">Market Cap</p>
                      <p className="font-semibold">{formatMarketCap(crypto.marketCap)}</p>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : null}
          </div>

          {/* Stock Market Indices */}
          <div className="lg:col-span-1 space-y-4">
            <h2 className="text-2xl font-bold px-1">Stock Indices</h2>
            {loading ? (
              <>
                <Skeleton className="h-32 rounded-lg" />
                <Skeleton className="h-32 rounded-lg" />
              </>
            ) : marketData ? (
              marketData.stockIndex.map((index) => (
                <Card key={index.name} className="hover:border-primary/50 transition-colors">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{index.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Index Value</p>
                        <p className="text-2xl font-bold">{index.value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Daily Change</p>
                        <p
                          className={`text-2xl font-bold flex items-center gap-2 ${
                            index.changePercent > 0 ? 'text-accent' : 'text-destructive'
                          }`}
                        >
                          {index.changePercent > 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                          {index.changePercent > 0 ? '+' : ''}
                          {index.changePercent.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-border/50">
                      <p className="text-sm text-muted-foreground mb-1">Point Change</p>
                      <p className={`font-semibold ${index.change > 0 ? 'text-accent' : 'text-destructive'}`}>
                        {index.change > 0 ? '+' : ''}
                        {index.change.toLocaleString('en-IN', { maximumFractionDigits: 2 })} points
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : null}
          </div>

          {/* Mutual Funds */}
          <div className="lg:col-span-1 space-y-4">
            <h2 className="text-2xl font-bold px-1">Mutual Funds</h2>
            {loading ? (
              <>
                <Skeleton className="h-40 rounded-lg" />
                <Skeleton className="h-40 rounded-lg" />
              </>
            ) : marketData ? (
              marketData.mutualFunds.map((fund) => (
                <Card key={fund.name} className="hover:border-primary/50 transition-colors">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">{fund.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div className="p-2 rounded-lg bg-muted/40">
                        <p className="text-muted-foreground text-xs mb-1">NAV</p>
                        <p className="font-semibold text-base">₹{fund.nav.toFixed(2)}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-accent/10">
                        <p className="text-muted-foreground text-xs mb-1">1Y Return</p>
                        <p className="font-semibold text-accent text-base">{fund.oneYearReturn.toFixed(2)}%</p>
                      </div>
                      <div className="p-2 rounded-lg bg-accent/10">
                        <p className="text-muted-foreground text-xs mb-1">3Y Return</p>
                        <p className="font-semibold text-accent text-base">{fund.threeYearReturn.toFixed(2)}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : null}
          </div>
        </div>

        {/* Risk Advisory */}
        <Card className="mt-8 border-amber-200 bg-amber-50 dark:bg-amber-950">
          <CardHeader>
            <CardTitle className="text-amber-900 dark:text-amber-100">Risk Advisory</CardTitle>
          </CardHeader>
          <CardContent className="text-amber-800 dark:text-amber-200 space-y-2">
            <p>• Past performance does not guarantee future results.</p>
            <p>• Cryptocurrency markets are highly volatile and risky. Only invest what you can afford to lose.</p>
            <p>• Always maintain a diversified portfolio aligned with your risk tolerance and financial goals.</p>
            <p>• Consult a financial advisor before making significant investment decisions.</p>
            <p>• Market data is for informational purposes and auto-refreshes every 60 seconds.</p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
