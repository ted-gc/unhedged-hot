// Unhedged API Client
const BASE_URL = 'https://api.unhedged.gg';

// NOTE: Unhedged API shapes (observed):
// - GET /markets -> { data: MarketRaw[] }
// - GET /markets/{id} -> { market: MarketRaw }
// - GET /markets/{id}/stats -> { stats: [{ outcomeIndex, _sum: { amount }, _count: { transactionId } }], ... }
// - GET /markets/{id}/transactions -> { transactions: TransactionRaw[] }
// - GET /markets/{id}/chart-data -> { chartData: { points: Array<{ timestamp, date, <outcomeName>: number }> } }

export interface Market {
  id: string; // marketId
  question: string;
  description?: string;
  status: string;
  endTime: string;
  feeRate: number;
  pools: Pool[];
  createdAt: string;
  updatedAt: string;
}

export interface Pool {
  id: string; // outcome index as string
  name: string;
  probability: number; // 0..1
  totalLiquidity?: number; // pool size
}

export interface MarketStats {
  marketId: string;
  // totals (across outcomes)
  totalVolume: number;
  totalTrades: number;
  // per outcome, useful for debugging
  byOutcome?: Array<{ outcomeIndex: number; volume: number; trades: number }>;
}

export interface ChartDataPoint {
  timestamp: string; // ISO
  probability: number; // 0..1
}

export interface Transaction {
  id: string;
  marketId: string;
  type: string; // e.g. BET
  betAmount: number;
  timeWeight?: number;
  outcomeIndex?: number;
  outcomeName?: string;
  timestamp: string;
  bettor?: {
    partyId?: string;
    username?: string;
    avatarUrl?: string | null;
  };
}

type MarketRaw = {
  marketId: string;
  question: string;
  description?: string;
  status: string;
  endTime: string;
  feeRate: string | number;
  outcomes?: Array<{ name: string; pool: string; betCount?: number; percentage?: string | number }>;
  createdAt: string;
  updatedAt: string;
};

type MarketsListRaw = { data: MarketRaw[] };

type MarketDetailRaw = { market: MarketRaw };

type MarketStatsRaw = {
  stats: Array<{
    outcomeIndex: number;
    _sum: { amount: string | number };
    _count: { transactionId: number };
  }>;
  marketId?: string;
};

type TransactionRaw = {
  transactionId: string;
  marketId: string;
  bettor?: { partyId?: string; username?: string; avatarUrl?: string | null };
  betAmount?: string | number;
  timeWeight?: number;
  outcomeIndex?: number;
  outcomeName?: string;
  timestamp: string;
  type?: string; // observed: "BET"
};

type TransactionsRaw = { transactions: TransactionRaw[] };

type ChartDataRaw = {
  chartData: {
    points: Array<Record<string, unknown> & { timestamp: number; date: string }>;
  };
};

function toNumber(x: unknown, fallback = 0): number {
  const n = typeof x === 'number' ? x : typeof x === 'string' ? Number(x) : NaN;
  return Number.isFinite(n) ? n : fallback;
}

function normalizeMarket(m: MarketRaw): Market {
  const outcomes = m.outcomes ?? [];
  const pools: Pool[] = outcomes.map((o, idx) => {
    const pct = toNumber(o.percentage, NaN);
    const probability = Number.isFinite(pct) ? pct / 100 : 0;
    return {
      id: String(idx),
      name: o.name,
      probability,
      totalLiquidity: toNumber(o.pool, 0),
    };
  });

  return {
    id: m.marketId,
    question: m.question,
    description: m.description,
    status: m.status,
    endTime: m.endTime,
    feeRate: toNumber(m.feeRate, 0),
    pools,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
  };
}

class UnhedgedApiClient {
  private async fetchJson<T>(endpoint: string): Promise<T> {
    const url = `${BASE_URL}${endpoint}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      next: { revalidate: 0 },
    });
    if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText} for ${endpoint}`);
    return res.json();
  }

  async getMarkets(limit = 50): Promise<Market[]> {
    try {
      const raw = await this.fetchJson<MarketsListRaw>('/markets');
      const markets = (raw?.data ?? []).map(normalizeMarket);

      // Filter active markets (API seems to use 'Active')
      const active = markets.filter((m) => String(m.status).toLowerCase() === 'active');
      return active.slice(0, limit);
    } catch (error) {
      console.error('Error fetching markets:', error);
      return [];
    }
  }

  async getMarket(id: string): Promise<Market | null> {
    try {
      const raw = await this.fetchJson<MarketDetailRaw>(`/markets/${encodeURIComponent(id)}`);
      return raw?.market ? normalizeMarket(raw.market) : null;
    } catch (error) {
      console.error(`Error fetching market ${id}:`, error);
      return null;
    }
  }

  async getMarketStats(id: string): Promise<MarketStats | null> {
    try {
      const raw = await this.fetchJson<MarketStatsRaw>(`/markets/${encodeURIComponent(id)}/stats`);
      const byOutcome = (raw.stats ?? []).map((s) => ({
        outcomeIndex: s.outcomeIndex,
        volume: toNumber(s._sum?.amount, 0),
        trades: toNumber(s._count?.transactionId, 0),
      }));
      return {
        marketId: raw.marketId ?? id,
        totalVolume: byOutcome.reduce((a, b) => a + b.volume, 0),
        totalTrades: byOutcome.reduce((a, b) => a + b.trades, 0),
        byOutcome,
      };
    } catch (error) {
      console.error(`Error fetching stats for market ${id}:`, error);
      return null;
    }
  }

  async getChartData(id: string): Promise<ChartDataPoint[]> {
    try {
      const raw = await this.fetchJson<ChartDataRaw>(`/markets/${encodeURIComponent(id)}/chart-data`);
      const points = raw?.chartData?.points ?? [];
      if (points.length === 0) return [];

      // Choose the first outcome series key (excluding timestamp/date)
      const sample = points[0];
      const keys = Object.keys(sample).filter((k) => !['timestamp', 'date'].includes(k));
      const seriesKey = keys[0];
      if (!seriesKey) return [];

      return points
        .map((p) => {
          const date = String(p.date);
          const v = toNumber(p[seriesKey], NaN);
          // API seems to return % (0..100)
          const probability = Number.isFinite(v) ? v / 100 : 0;
          return { timestamp: date, probability };
        })
        .filter((p) => !!p.timestamp);
    } catch (error) {
      console.error(`Error fetching chart data for market ${id}:`, error);
      return [];
    }
  }

  async getTransactions(id: string, limit = 50): Promise<Transaction[]> {
    try {
      const raw = await this.fetchJson<TransactionsRaw>(`/markets/${encodeURIComponent(id)}/transactions`);
      const txs = (raw?.transactions ?? []).slice(0, limit);
      return txs.map((t) => ({
        id: t.transactionId,
        marketId: t.marketId,
        type: String(t.type ?? 'BET').toUpperCase(),
        betAmount: toNumber(t.betAmount, 0),
        timeWeight: typeof t.timeWeight === 'number' ? t.timeWeight : undefined,
        outcomeIndex: t.outcomeIndex,
        outcomeName: t.outcomeName,
        timestamp: t.timestamp,
        bettor: t.bettor,
      }));
    } catch (error) {
      console.error(`Error fetching transactions for market ${id}:`, error);
      return [];
    }
  }
}

export const apiClient = new UnhedgedApiClient();
