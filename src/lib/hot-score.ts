// Hot Score calculation
import type { Market, MarketStats, ChartDataPoint, Transaction } from './api-client';

export interface HotMarket {
  market: Market;
  stats: MarketStats | null;
  chartData: ChartDataPoint[];
  recentTransactions: Transaction[];
  hotScore: number;
  metrics: {
    recentTxCount: number;
    recentVolume: number;
    probMovement: number;
    volumeScore: number;
    activityScore: number;
    movementScore: number;
  };
}

export function calculateHotScore(
  market: Market,
  stats: MarketStats | null,
  chartData: ChartDataPoint[],
  transactions: Transaction[]
): { hotScore: number; metrics: HotMarket['metrics'] } {
  // Time windows
  const now = Date.now();
  const oneHourAgo = now - 60 * 60 * 1000;
  const sixHoursAgo = now - 6 * 60 * 60 * 1000;

  // Recent transactions (last 6 hours)
  const recentTxs = transactions.filter(tx => {
    const txTime = new Date(tx.timestamp).getTime();
    return txTime > sixHoursAgo;
  });

  const veryRecentTxs = transactions.filter(tx => {
    const txTime = new Date(tx.timestamp).getTime();
    return txTime > oneHourAgo;
  });

  // Calculate metrics
  const recentTxCount = recentTxs.length;
  const recentVolume = recentTxs.reduce((sum, tx) => sum + (tx.betAmount || 0), 0);
  
  // Probability movement (volatility indicator)
  let probMovement = 0;
  if (chartData.length >= 2) {
    // Get recent chart points (last 6 hours worth)
    const recentPoints = chartData.filter(p => {
      const pointTime = new Date(p.timestamp).getTime();
      return pointTime > sixHoursAgo;
    });
    
    if (recentPoints.length >= 2) {
      // Calculate total absolute movement
      for (let i = 1; i < recentPoints.length; i++) {
        probMovement += Math.abs(recentPoints[i].probability - recentPoints[i-1].probability);
      }
    } else if (chartData.length >= 2) {
      // Fallback: use last few points
      const lastPoints = chartData.slice(-10);
      for (let i = 1; i < lastPoints.length; i++) {
        probMovement += Math.abs(lastPoints[i].probability - lastPoints[i-1].probability);
      }
    }
  }

  // Scoring components (normalized to 0-100 range)
  
  // Volume score: logarithmic scale, max around $100k
  const volumeScore = Math.min(100, Math.log10(recentVolume + 1) * 20);
  
  // Activity score: based on transaction count, weighted by recency
  const activityScore = Math.min(100, (recentTxCount * 3) + (veryRecentTxs.length * 10));
  
  // Movement score: probability volatility, scaled
  const movementScore = Math.min(100, probMovement * 200);

  // Weighted combination
  const hotScore = (
    volumeScore * 0.35 +      // 35% weight on volume
    activityScore * 0.40 +    // 40% weight on activity
    movementScore * 0.25      // 25% weight on price movement
  );

  return {
    hotScore: Math.round(hotScore * 10) / 10,
    metrics: {
      recentTxCount,
      recentVolume,
      probMovement: Math.round(probMovement * 1000) / 1000,
      volumeScore: Math.round(volumeScore * 10) / 10,
      activityScore: Math.round(activityScore * 10) / 10,
      movementScore: Math.round(movementScore * 10) / 10,
    },
  };
}
