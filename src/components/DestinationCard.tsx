import React from 'react';
import type { Destination } from '../data/destinations';
import { SymbolIcon } from './SymbolIcon';

interface DestinationCardProps {
  destination: Destination;
  className?: string;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  destination,
  className = '',
}) => {
  const [startColor, endColor] = destination.colors;

  return (
    <div
      role="article"
      aria-label={`${destination.name}, ${destination.country}`}
      className={`relative overflow-hidden rounded-[28px] select-none ${className}`}
      style={{
        backgroundImage: `linear-gradient(135deg, ${startColor} 0%, ${endColor} 100%)`,
      }}
    >
      {/* Top-trailing SF Symbol at 0.35 opacity */}
      <div className="pointer-events-none absolute top-6 right-6 text-white/35">
        <SymbolIcon symbol={destination.symbol} className="h-[90px] w-[90px]" />
      </div>

      {/* Bottom-leading title + country */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-1 p-5 text-white">
        <h2 className="text-[28px] leading-[1.15] font-bold tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.12)]">
          {destination.name}
        </h2>
        <p className="text-[17px] leading-[1.25] font-semibold opacity-85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.12)]">
          {destination.country}
        </p>
      </div>
    </div>
  );
};
