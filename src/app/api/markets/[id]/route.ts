import { NextResponse } from 'next/server';
import { apiClient } from '@/lib/api-client';
import { cache, CACHE_TTL } from '@/lib/cache';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  try {
    const cacheKey = `market-detail-${id}`;
    
    // Check cache first
    const cached = cache.get<{
      market: Awaited<ReturnType<typeof apiClient.getMarket>>;
      stats: Awaited<ReturnType<typeof apiClient.getMarketStats>>;
      chartData: Awaited<ReturnType<typeof apiClient.getChartData>>;
      transactions: Awaited<ReturnType<typeof apiClient.getTransactions>>;
    }>(cacheKey);
    
    if (cached) {
      return NextResponse.json({
        ...cached,
        cached: true,
        timestamp: new Date().toISOString(),
      });
    }

    // Fetch all data in parallel
    const [market, stats, chartData, transactions] = await Promise.all([
      apiClient.getMarket(id),
      apiClient.getMarketStats(id),
      apiClient.getChartData(id),
      apiClient.getTransactions(id, 50),
    ]);

    if (!market) {
      return NextResponse.json(
        { error: 'Market not found' },
        { status: 404 }
      );
    }

    const result = {
      market,
      stats,
      chartData,
      transactions,
    };

    // Cache the result
    cache.set(cacheKey, result, CACHE_TTL.MARKET_DETAIL);

    return NextResponse.json({
      ...result,
      cached: false,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error(`Error fetching market ${id}:`, error);
    return NextResponse.json(
      { error: 'Failed to fetch market details', message: String(error) },
      { status: 500 }
    );
  }
}
