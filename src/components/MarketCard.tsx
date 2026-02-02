import Link from 'next/link';
import { HotBadge } from './HotBadge';
import { Sparkline } from './Sparkline';
import type { HotMarket } from '@/lib/hot-score';

interface MarketCardProps {
  data: HotMarket;
  rank: number;
}

export function MarketCard({ data, rank }: MarketCardProps) {
  const { market, stats, chartData, hotScore, metrics } = data;

  // Format end time
  const endTime = new Date(market.endTime);
  const now = new Date();
  const timeLeft = endTime.getTime() - now.getTime();
  const daysLeft = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
  const hoursLeft = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  const timeLeftStr = timeLeft > 0 
    ? daysLeft > 0 
      ? `${daysLeft}d ${hoursLeft}h left`
      : `${hoursLeft}h left`
    : 'Ended';

  // Get primary pool probability
  const primaryPool = market.pools?.[0];
  const probability = primaryPool?.probability ?? 0;

  return (
    <Link href={`/m/${market.id}`} className="block">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600 transition-all">
        <div className="flex items-start gap-3">
          {/* Rank */}
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-sm font-bold text-gray-600 dark:text-gray-300">
            {rank}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Question */}
            <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 mb-2">
              {market.question}
            </h3>

            {/* Metrics row */}
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-400 mb-3">
              {/* Probability */}
              <span className="font-medium text-blue-600 dark:text-blue-400">
                {(probability * 100).toFixed(1)}%
              </span>

              {/* Volume */}
              {stats && (
                <span>
                  Vol: {stats.totalVolume?.toLocaleString() ?? '0'} CC
                </span>
              )}

              {/* Recent activity */}
              <span>
                {metrics.recentTxCount} txs (6h)
              </span>

              {/* Time left */}
              <span className={timeLeft < 24 * 60 * 60 * 1000 ? 'text-orange-500' : ''}>
                {timeLeftStr}
              </span>
            </div>

            {/* Bottom row: sparkline + hot badge */}
            <div className="flex items-center justify-between">
              <Sparkline 
                data={chartData} 
                width={100} 
                height={30} 
              />
              <HotBadge score={hotScore} />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
