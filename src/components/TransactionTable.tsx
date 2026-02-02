import type { Transaction } from '@/lib/api-client';

interface TransactionTableProps {
  transactions: Transaction[];
}

export function TransactionTable({ transactions }: TransactionTableProps) {
  if (!transactions || transactions.length === 0) {
    return <div className="text-center text-gray-500 py-8">No transactions found</div>;
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60 * 1000) return 'Just now';
    if (diff < 60 * 60 * 1000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  const formatAmount = (amount: number) => {
    if (amount >= 1000) return `${(amount / 1000).toFixed(1)}k`;
    return amount.toFixed(2);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-sm text-gray-500 dark:text-gray-400">
            <th className="pb-3 font-medium">Bettor</th>
            <th className="pb-3 font-medium">Outcome</th>
            <th className="pb-3 font-medium">Bet</th>
            <th className="pb-3 font-medium">TW</th>
            <th className="pb-3 font-medium text-right">Time</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx, i) => (
            <tr key={tx.id || i} className="border-b border-gray-100 dark:border-gray-800 text-sm">
              <td className="py-3">
                <div className="flex items-center gap-2">
                  {tx.bettor?.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={tx.bettor.avatarUrl}
                      alt=""
                      className="w-6 h-6 rounded-full"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700" />
                  )}
                  <div className="min-w-0">
                    <div className="text-gray-900 dark:text-white truncate max-w-[140px]">
                      {tx.bettor?.username ?? 'Unknown'}
                    </div>
                    <div className="text-xs text-gray-500 truncate max-w-[140px]">
                      {tx.bettor?.partyId ? tx.bettor.partyId.slice(0, 14) + '…' : ''}
                    </div>
                  </div>
                </div>
              </td>
              <td className="py-3 text-gray-700 dark:text-gray-300">
                {tx.outcomeName ?? (typeof tx.outcomeIndex === 'number' ? `Outcome ${tx.outcomeIndex}` : '—')}
              </td>
              <td className="py-3 text-gray-900 dark:text-white">
                {formatAmount(tx.betAmount)} CC
              </td>
              <td className="py-3 text-gray-600 dark:text-gray-400">
                {typeof tx.timeWeight === 'number' ? tx.timeWeight.toFixed(4) : '—'}
              </td>
              <td className="py-3 text-right text-gray-500 dark:text-gray-400">
                {formatTime(tx.timestamp)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
