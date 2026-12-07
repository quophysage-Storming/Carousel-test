import React from 'react';
import {
  Car,
  Footprints,
  Landmark,
  MoonStar,
  Mountain,
  Snowflake,
  Sun,
  Trees,
  Wind,
} from 'lucide-react';
import type { DestinationSymbol } from '../data/destinations';

interface SymbolIconProps {
  symbol: DestinationSymbol;
  className?: string;
}

export const SymbolIcon: React.FC<SymbolIconProps> = ({ symbol, className }) => {
  switch (symbol) {
    case 'mountain.2.fill':
      return <Mountain className={className} fill="currentColor" strokeWidth={1.6} />;
    case 'building.columns.fill':
      return <Landmark className={className} fill="currentColor" strokeWidth={1.6} />;
    case 'tree.fill':
      return <Trees className={className} fill="currentColor" strokeWidth={1.6} />;
    case 'sun.max.fill':
      return <Sun className={className} fill="currentColor" strokeWidth={1.8} />;
    case 'moon.stars.fill':
      return <MoonStar className={className} fill="currentColor" strokeWidth={1.6} />;
    case 'snowflake':
      return <Snowflake className={className} strokeWidth={2} />;
    case 'wind':
      return <Wind className={className} strokeWidth={2} />;
    case 'balloon.2.fill':
      return (
        <svg viewBox="0 0 96 96" fill="currentColor" className={className} aria-hidden="true">
          <ellipse cx="38" cy="36" rx="22" ry="26" />
          <path d="M31 64h14l-2 9H33l-2-9z" />
          <rect x="33" y="76" width="10" height="8" rx="2" />
          <ellipse cx="68" cy="48" rx="14" ry="17" opacity="0.88" />
          <path d="M63 67h10l-1.5 6h-7L63 67z" opacity="0.88" />
          <rect x="65" y="75" width="6" height="5" rx="1.5" opacity="0.88" />
        </svg>
      );
    case 'figure.hiking':
      return <Footprints className={className} fill="currentColor" strokeWidth={1.6} />;
    case 'car.fill':
      return <Car className={className} fill="currentColor" strokeWidth={1.6} />;
  }
};

export const RectangleStackIcon: React.FC<{ active?: boolean; className?: string }> = ({
  active,
  className,
}) => (
  <svg
    viewBox="0 0 28 28"
    className={className}
    fill={active ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M7 5.5h14" fill="none" />
    <path d="M5.5 9h17" fill="none" />
    <rect x="4" y="12" width="20" height="11.5" rx="3" />
  </svg>
);

export const Rotate3DIcon: React.FC<{ active?: boolean; className?: string }> = ({
  active,
  className,
}) => (
  <svg
    viewBox="0 0 28 28"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth={active ? 2.1 : 1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect
      x="9"
      y="6.5"
      width="10"
      height="15"
      rx="2"
      fill={active ? 'currentColor' : 'none'}
      fillOpacity={active ? 0.2 : 0}
    />
    <path d="M5.5 11.5C3.5 13.5 4 17.5 10 19.2" />
    <path d="M18 19.2c6-1.7 6.5-5.7 4.5-7.7" />
    <path d="M10.5 19.2l-2.2-1.8m2.2 1.8l-2 2" />
  </svg>
);
