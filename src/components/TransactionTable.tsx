import type { Transaction } from '@/lib/api-client';

interface TransactionTableProps {
  transactions: Transaction[];
}

export function TransactionTable({ transactions }: TransactionTableProps) {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        No transactions found
      </div>
    );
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
    if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}k`;
    return `$${amount.toFixed(2)}`;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-sm text-gray-500 dark:text-gray-400">
            <th className="pb-3 font-medium">Type</th>
            <th className="pb-3 font-medium">Amount</th>
            <th className="pb-3 font-medium">Price</th>
            <th className="pb-3 font-medium text-right">Time</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx, i) => (
            <tr 
              key={tx.id || i} 
              className="border-b border-gray-100 dark:border-gray-800 text-sm"
            >
              <td className="py-3">
                <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                  tx.type === 'buy' 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}>
                  {tx.type?.toUpperCase() || 'TRADE'}
                </span>
              </td>
              <td className="py-3 text-gray-900 dark:text-white">
                {formatAmount(tx.amount || 0)}
              </td>
              <td className="py-3 text-gray-600 dark:text-gray-400">
                {((tx.price || 0) * 100).toFixed(1)}%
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
