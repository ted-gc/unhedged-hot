'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Sparkline } from '@/components/Sparkline';
import { TransactionTable } from '@/components/TransactionTable';
import type { Market, MarketStats, ChartDataPoint, Transaction } from '@/lib/api-client';

interface MarketDetailData {
  market: Market;
  stats: MarketStats | null;
  chartData: ChartDataPoint[];
  transactions: Transaction[];
  cached: boolean;
  timestamp: string;
}

export default function MarketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<MarketDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMarket = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const res = await fetch(`/api/markets/${id}`);
        const result = await res.json();
        
        if (!res.ok) {
          throw new Error(result.error || 'Failed to fetch market');
        }
        
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchMarket();
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4" />
            <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-6" />
            <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded mb-6" />
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-4xl mx-auto">
          <Link 
            href="/" 
            className="text-blue-600 dark:text-blue-400 hover:underline mb-4 inline-block"
          >
            ← Back to Hot Markets
          </Link>
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg">
            {error || 'Market not found'}
          </div>
        </div>
      </main>
    );
  }

  const { market, stats, chartData, transactions } = data;

  // Format end time
  const endTime = new Date(market.endTime);
  const now = new Date();
  const timeLeft = endTime.getTime() - now.getTime();
  const isEnded = timeLeft <= 0;

  const formatTimeLeft = () => {
    if (isEnded) return 'Ended';
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Link 
            href="/" 
            className="text-blue-600 dark:text-blue-400 hover:underline text-sm mb-4 inline-block"
          >
            ← Back to Hot Markets
          </Link>
          
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {market.question}
          </h1>
          
          {market.description && (
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {market.description}
            </p>
          )}
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Status */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-sm text-gray-500 dark:text-gray-400">Status</div>
            <div className={`text-lg font-semibold ${
              market.status === 'active' 
                ? 'text-green-600 dark:text-green-400' 
                : 'text-gray-600 dark:text-gray-400'
            }`}>
              {market.status?.charAt(0).toUpperCase() + market.status?.slice(1) || 'Unknown'}
            </div>
          </div>

          {/* Time Left */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-sm text-gray-500 dark:text-gray-400">Time Left</div>
            <div className={`text-lg font-semibold ${
              isEnded 
                ? 'text-gray-500' 
                : timeLeft < 24 * 60 * 60 * 1000 
                  ? 'text-orange-600 dark:text-orange-400' 
                  : 'text-gray-900 dark:text-white'
            }`}>
              {formatTimeLeft()}
            </div>
          </div>

          {/* Fee Rate */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-sm text-gray-500 dark:text-gray-400">Fee Rate</div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {((market.feeRate || 0) * 100).toFixed(1)}%
            </div>
          </div>

          {/* Total Volume */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-sm text-gray-500 dark:text-gray-400">Total Volume</div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {stats?.totalVolume?.toLocaleString() || '0'} CC
            </div>
          </div>
        </div>

        {/* Pools */}
        {market.pools && market.pools.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Outcomes
            </h2>
            <div className="space-y-3">
              {market.pools.map((pool, i) => (
                <div key={pool.id || i} className="flex items-center justify-between">
                  <span className="text-gray-700 dark:text-gray-300">
                    {pool.name}
                  </span>
                  <div className="flex items-center gap-4">
                    <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${(pool.probability || 0) * 100}%` }}
                      />
                    </div>
                    <span className="text-lg font-semibold text-blue-600 dark:text-blue-400 w-16 text-right">
                      {((pool.probability || 0) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Price History
          </h2>
          {chartData && chartData.length > 0 ? (
            <div className="flex justify-center">
              <Sparkline 
                data={chartData} 
                width={600} 
                height={150} 
              />
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              No chart data available
            </div>
          )}
        </div>

        {/* Transactions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Recent Transactions
          </h2>
          <TransactionTable transactions={transactions} />
        </div>

        {/* Additional Stats */}
        {stats && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Statistics
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.totalTrades?.toLocaleString() || '0'}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Total Trades</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {'–'}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Unique Traders</div>
                <div className="text-xs text-gray-400 dark:text-gray-500">(not exposed)</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {'–'}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">24h Volume</div>
                <div className="text-xs text-gray-400 dark:text-gray-500">(not exposed)</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {'–'}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">24h Trades</div>
                <div className="text-xs text-gray-400 dark:text-gray-500">(not exposed)</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-700 py-6 mt-8">
        <div className="max-w-4xl mx-auto px-4 text-center text-sm text-gray-500 dark:text-gray-400">
          <a 
            href={`https://unhedged.gg/markets/${market.id}`}
            target="_blank" 
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            View on Unhedged →
          </a>
        </div>
      </footer>
    </main>
  );
}
