import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Station } from '../types';

interface StationNodeProps {
  station: Station;
  isSelected: boolean;
  isStart: boolean;
  isEnd: boolean;
  isVisited: boolean;
  isPath: boolean;
  onClick: (id: string) => void;
}

const LINE_COLORS: Record<string, string> = {
  TZ001: '#ef4444',
  TZ002: '#3b82f6',
  TZ003: '#10b981',
  TZ005: '#f59e0b',
  TZ007: '#a855f7',
  TZ008: '#ec4899',
  TZ009: '#8b5cf6',
  TZ010: '#14b8a6',
  TZ011: '#22c55e',
  TZ012: '#06b6d4',
  TZ013: '#f97316',
  TZ014: '#f43f5e',
  TZ015: '#0ea5e9',
  TZ016: '#84cc16',
  TZ018: '#facc15',
  TZ019: '#f472b6',
};

export const StationNode: React.FC<StationNodeProps> = ({
  station,
  isSelected,
  isStart,
  isEnd,
  isVisited,
  isPath,
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);

  const showLabel = isSelected || hovered;
  const lineColor = LINE_COLORS[station.line] ?? '#94a3b8';
  const stationColor = isStart
    ? '#10b981'
    : isEnd
    ? '#ef4444'
    : lineColor;

  // Radius in viewBox units (viewBox is 0–100)
  const baseRadius = isStart || isEnd ? 1.8 : 1.2;

  // Pulse ring color: start = green, end = red, path = emerald
  const pulseColor = isStart ? '#10b981' : isEnd ? '#ef4444' : '#10b981';

  // Label positioning — offset above the node
  const labelX = station.x;
  const labelY = station.y - 3.5;
  // Estimated label width in viewBox units (characters × ~0.55 units each + padding)
  const labelW = station.name.length * 0.55 + 2.5;
  const labelH = 2.8;

  return (
    <g
      style={{ cursor: 'pointer' }}
      onClick={() => onClick(station.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Pulse ring — only for path/start/end nodes */}
      {(isPath || isStart || isEnd) && (
        <motion.circle
          cx={station.x}
          cy={station.y}
          fill={pulseColor}
          initial={{ r: baseRadius, opacity: 0.5 }}
          animate={{
            r: [baseRadius, baseRadius + (isPath ? 3 : 2.2), baseRadius],
            opacity: [0.5, 0, 0.5],
          }}
          transition={{
            repeat: Infinity,
            duration: 2,
            ease: 'easeInOut',
          }}
        />
      )}

      {/* Visited highlight ring */}
      {isVisited && !isPath && !isStart && !isEnd && (
        <circle
          cx={station.x}
          cy={station.y}
          r={baseRadius + 0.8}
          fill="none"
          stroke="#475569"
          strokeWidth={0.3}
        />
      )}

      {/* Main node circle */}
      <motion.circle
        cx={station.x}
        cy={station.y}
        r={baseRadius}
        fill={isPath ? '#22c55e' : isVisited ? '#64748b' : stationColor}
        stroke={showLabel ? '#ffffff' : isVisited ? '#94a3b8' : 'none'}
        strokeWidth={showLabel ? 0.4 : isVisited ? 0.2 : 0}
        /*
         * SVG <circle> doesn't support CSS `transform: scale()` the same way
         * HTML elements do. Use the SVG transform attribute with scale() around
         * the circle's own centre point instead.
         */
        animate={{
          // Animate the radius directly — works natively in SVG
          r: showLabel ? baseRadius * 1.35 : baseRadius,
        }}
        transition={{ duration: 0.15 }}
      />

      {/* Tooltip label */}
      {showLabel && (
        <g pointerEvents="none">
          {/* Background pill */}
          <rect
            x={labelX - labelW / 2}
            y={labelY - labelH + 0.4}
            width={labelW}
            height={labelH}
            rx={0.8}
            fill="#0f172a"
            fillOpacity={0.92}
            stroke="#334155"
            strokeWidth={0.2}
          />
          {/* Station name */}
          <text
            x={labelX}
            y={labelY - labelH / 2 + 0.4}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={1.6}
            fill="#f8fafc"
            fontFamily="Inter, ui-sans-serif, sans-serif"
            fontWeight="600"
          >
            {station.name}
          </text>
        </g>
      )}
    </g>
  );
};
