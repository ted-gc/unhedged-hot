// Unhedged API Client
const BASE_URL = 'https://api.unhedged.gg';

export interface Market {
  id: string;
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
  id: string;
  name: string;
  probability: number;
  totalLiquidity?: number;
}

export interface MarketStats {
  marketId: string;
  totalVolume: number;
  totalTrades: number;
  uniqueTraders: number;
  volume24h?: number;
  trades24h?: number;
}

export interface ChartDataPoint {
  timestamp: string;
  probability: number;
  poolId?: string;
}

export interface Transaction {
  id: string;
  marketId: string;
  poolId: string;
  type: string;
  amount: number;
  price: number;
  timestamp: string;
  trader?: string;
}

export interface MarketsResponse {
  markets: Market[];
  total?: number;
  page?: number;
  limit?: number;
}

class UnhedgedApiClient {
  private async fetch<T>(endpoint: string): Promise<T> {
    const url = `${BASE_URL}${endpoint}`;
    const res = await fetch(url, {
      headers: {
        'Accept': 'application/json',
      },
      next: { revalidate: 0 }, // Don't use Next.js cache, we have our own
    });
    
    if (!res.ok) {
      throw new Error(`API error: ${res.status} ${res.statusText} for ${endpoint}`);
    }
    
    return res.json();
  }

  async getMarkets(limit = 50, status = 'active'): Promise<Market[]> {
    try {
      // Try different possible response shapes
      const data = await this.fetch<MarketsResponse | Market[]>(`/markets?limit=${limit}&status=${status}`);
      
      if (Array.isArray(data)) {
        return data;
      }
      
      if (data && 'markets' in data) {
        return data.markets;
      }
      
      // If it's a single object with market properties, wrap it
      if (data && 'id' in data) {
        return [data as unknown as Market];
      }
      
      return [];
    } catch (error) {
      console.error('Error fetching markets:', error);
      return [];
    }
  }

  async getMarket(id: string): Promise<Market | null> {
    try {
      return await this.fetch<Market>(`/markets/${id}`);
    } catch (error) {
      console.error(`Error fetching market ${id}:`, error);
      return null;
    }
  }

  async getMarketStats(id: string): Promise<MarketStats | null> {
    try {
      return await this.fetch<MarketStats>(`/markets/${id}/stats`);
    } catch (error) {
      console.error(`Error fetching stats for market ${id}:`, error);
      return null;
    }
  }

  async getChartData(id: string): Promise<ChartDataPoint[]> {
    try {
      const data = await this.fetch<ChartDataPoint[] | { data: ChartDataPoint[] }>(`/markets/${id}/chart-data`);
      return Array.isArray(data) ? data : (data?.data || []);
    } catch (error) {
      console.error(`Error fetching chart data for market ${id}:`, error);
      return [];
    }
  }

  async getTransactions(id: string, limit = 50): Promise<Transaction[]> {
    try {
      const data = await this.fetch<Transaction[] | { transactions: Transaction[] }>(`/markets/${id}/transactions?limit=${limit}`);
      return Array.isArray(data) ? data : (data?.transactions || []);
    } catch (error) {
      console.error(`Error fetching transactions for market ${id}:`, error);
      return [];
    }
  }
}

export const apiClient = new UnhedgedApiClient();
