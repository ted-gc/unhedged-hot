interface HotBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

export function HotBadge({ score, size = 'md' }: HotBadgeProps) {
  // Determine heat level
  const getHeatLevel = (s: number) => {
    if (s >= 70) return { label: '🔥🔥🔥', bg: 'bg-red-500', text: 'text-white' };
    if (s >= 50) return { label: '🔥🔥', bg: 'bg-orange-500', text: 'text-white' };
    if (s >= 30) return { label: '🔥', bg: 'bg-yellow-500', text: 'text-black' };
    return { label: '○', bg: 'bg-gray-200', text: 'text-gray-700' };
  };

  const heat = getHeatLevel(score);
  
  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-sm px-2 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  return (
    <span 
      className={`inline-flex items-center gap-1 rounded-full font-medium ${heat.bg} ${heat.text} ${sizeClasses[size]}`}
    >
      <span>{heat.label}</span>
      <span>{score.toFixed(1)}</span>
    </span>
  );
}
