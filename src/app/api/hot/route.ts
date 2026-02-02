import { NextResponse } from 'next/server';
import { apiClient } from '@/lib/api-client';
import { cache, CACHE_TTL } from '@/lib/cache';
import { calculateHotScore, type HotMarket } from '@/lib/hot-score';

const CACHE_KEY = 'hot-markets';
const MAX_MARKETS = 25;

export async function GET() {
  try {
    // Check cache first
    const cached = cache.get<HotMarket[]>(CACHE_KEY);
    if (cached) {
      return NextResponse.json({ 
        markets: cached, 
        cached: true,
        timestamp: new Date().toISOString() 
      });
    }

    // Fetch markets (client filters active)
    const markets = await apiClient.getMarkets(50);
    
    if (!markets || markets.length === 0) {
      return NextResponse.json({ 
        markets: [], 
        cached: false,
        timestamp: new Date().toISOString(),
        message: 'No active markets found'
      });
    }

    // Limit to top N markets for processing
    const marketsToProcess = markets.slice(0, MAX_MARKETS);

    // Fetch additional data for each market in parallel
    const hotMarkets: HotMarket[] = await Promise.all(
      marketsToProcess.map(async (market) => {
        const [stats, chartData, transactions] = await Promise.all([
          apiClient.getMarketStats(market.id),
          apiClient.getChartData(market.id),
          apiClient.getTransactions(market.id, 100), // Get last 100 for scoring
        ]);

        const { hotScore, metrics } = calculateHotScore(
          market,
          stats,
          chartData,
          transactions
        );

        return {
          market,
          stats,
          chartData: chartData.slice(-50), // Keep last 50 for sparkline
          recentTransactions: transactions.slice(0, 20), // Include 20 most recent
          hotScore,
          metrics,
        };
      })
    );

    // Sort by hot score (descending)
    hotMarkets.sort((a, b) => b.hotScore - a.hotScore);

    // Cache the result
    cache.set(CACHE_KEY, hotMarkets, CACHE_TTL.HOT_LIST);

    return NextResponse.json({ 
      markets: hotMarkets, 
      cached: false,
      timestamp: new Date().toISOString() 
    });
  } catch (error) {
    console.error('Error in /api/hot:', error);
    return NextResponse.json(
      { error: 'Failed to fetch hot markets', message: String(error) },
      { status: 500 }
    );
  }
}
