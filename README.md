# 🔥 Hot Unhedged Markets

A Next.js application that displays the hottest prediction markets from [Unhedged](https://unhedged.gg), ranked by recent activity, trading volume, and price movement.

## Features

- **Hot Markets List**: See the top 25 active markets ranked by "hotness"
- **Hot Score Algorithm**: Combines recent transaction count, volume, and probability movement
- **Market Details**: View individual market stats, price history sparkline, and recent transactions
- **Auto-refresh**: Home page refreshes every 30 seconds
- **In-memory Caching**: Prevents API hammering with configurable TTLs
- **Dark Mode**: Automatic dark mode support based on system preference

## Tech Stack

- **Next.js 15** with App Router
- **TypeScript**
- **Tailwind CSS**
- **Unhedged API** (https://api.unhedged.gg)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm

### Installation

```bash
cd unhedged-hot
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── hot/route.ts        # GET /api/hot - Returns ranked hot markets
│   │   └── markets/[id]/route.ts # GET /api/markets/:id - Market details
│   ├── m/[id]/page.tsx         # Market detail page
│   ├── page.tsx                # Home page with hot markets list
│   ├── layout.tsx              # Root layout
│   └── globals.css             # Global styles
├── components/
│   ├── HotBadge.tsx            # Hot score indicator badge
│   ├── MarketCard.tsx          # Market list item card
│   ├── Sparkline.tsx           # SVG sparkline chart
│   └── TransactionTable.tsx    # Recent transactions table
└── lib/
    ├── api-client.ts           # Unhedged API client
    ├── cache.ts                # In-memory cache with TTL
    └── hot-score.ts            # Hot score calculation
```

## API Endpoints

### `GET /api/hot`

Returns the top 25 active markets ranked by hot score.

**Response:**
```json
{
  "markets": [...],
  "cached": true|false,
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

### `GET /api/markets/:id`

Returns detailed data for a specific market.

**Response:**
```json
{
  "market": {...},
  "stats": {...},
  "chartData": [...],
  "transactions": [...],
  "cached": true|false,
  "timestamp": "..."
}
```

## Hot Score Algorithm

The hot score (0-100) is calculated using:

- **Volume Score (35%)**: Logarithmic scale based on recent trading volume
- **Activity Score (40%)**: Based on transaction count, weighted by recency
- **Movement Score (25%)**: Based on probability volatility

Markets are ranked by their combined hot score in descending order.

## Caching

The app uses in-memory caching to avoid excessive API calls:

| Data | TTL |
|------|-----|
| Hot markets list | 30 seconds |
| Market details | 60 seconds |
| Chart data | 60 seconds |
| Transactions | 30 seconds |

## Environment Variables

None required - the app connects directly to the public Unhedged API.

## License

MIT
