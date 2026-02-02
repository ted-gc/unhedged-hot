'use client';

import { useMemo } from 'react';

interface SparklineProps {
  data: { probability: number; timestamp: string }[];
  width?: number;
  height?: number;
  color?: string;
  className?: string;
}

export function Sparkline({ 
  data, 
  width = 120, 
  height = 40, 
  color = '#22c55e',
  className = '' 
}: SparklineProps) {
  const path = useMemo(() => {
    if (!data || data.length < 2) return null;

    const probs = data.map(d => d.probability);
    const min = Math.min(...probs);
    const max = Math.max(...probs);
    const range = max - min || 0.01; // Avoid division by zero

    const padding = 2;
    const innerWidth = width - padding * 2;
    const innerHeight = height - padding * 2;

    const points = data.map((d, i) => {
      const x = padding + (i / (data.length - 1)) * innerWidth;
      const y = padding + innerHeight - ((d.probability - min) / range) * innerHeight;
      return `${x},${y}`;
    });

    return `M ${points.join(' L ')}`;
  }, [data, width, height]);

  // Determine color based on trend
  const trendColor = useMemo(() => {
    if (!data || data.length < 2) return color;
    const first = data[0].probability;
    const last = data[data.length - 1].probability;
    if (last > first + 0.01) return '#22c55e'; // Green for up
    if (last < first - 0.01) return '#ef4444'; // Red for down
    return '#6b7280'; // Gray for flat
  }, [data, color]);

  if (!path) {
    return (
      <div 
        className={`flex items-center justify-center text-gray-500 text-xs ${className}`}
        style={{ width, height }}
      >
        No data
      </div>
    );
  }

  return (
    <svg 
      width={width} 
      height={height} 
      className={className}
      viewBox={`0 0 ${width} ${height}`}
    >
      <path
        d={path}
        fill="none"
        stroke={trendColor}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
