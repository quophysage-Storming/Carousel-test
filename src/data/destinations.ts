export type DestinationSymbol =
  | 'mountain.2.fill'
  | 'building.columns.fill'
  | 'tree.fill'
  | 'sun.max.fill'
  | 'moon.stars.fill'
  | 'snowflake'
  | 'wind'
  | 'balloon.2.fill'
  | 'figure.hiking'
  | 'car.fill';

export interface Destination {
  id: string;
  name: string;
  country: string;
  symbol: DestinationSymbol;
  colors: [string, string];
}

// Colors match iOS SwiftUI standard semantic system colors (.indigo, .cyan, .pink, etc.)
export const DESTINATIONS: Destination[] = [
  {
    id: 'lofoten',
    name: 'Lofoten',
    country: 'Norway',
    symbol: 'mountain.2.fill',
    colors: ['#5856D6', '#32ADE6'],
  },
  {
    id: 'kyoto',
    name: 'Kyoto',
    country: 'Japan',
    symbol: 'building.columns.fill',
    colors: ['#FF2D55', '#FF9500'],
  },
  {
    id: 'banff',
    name: 'Banff',
    country: 'Canada',
    symbol: 'tree.fill',
    colors: ['#34C759', '#30B0C7'],
  },
  {
    id: 'santorini',
    name: 'Santorini',
    country: 'Greece',
    symbol: 'sun.max.fill',
    colors: ['#007AFF', '#FFFFFF'],
  },
  {
    id: 'marrakesh',
    name: 'Marrakesh',
    country: 'Morocco',
    symbol: 'moon.stars.fill',
    colors: ['#FF9500', '#FF3B30'],
  },
  {
    id: 'reykjavik',
    name: 'Reykjavík',
    country: 'Iceland',
    symbol: 'snowflake',
    colors: ['#00C7BE', '#5856D6'],
  },
  {
    id: 'patagonia',
    name: 'Patagonia',
    country: 'Chile',
    symbol: 'wind',
    colors: ['#30B0C7', '#007AFF'],
  },
  {
    id: 'cappadocia',
    name: 'Cappadocia',
    country: 'Türkiye',
    symbol: 'balloon.2.fill',
    colors: ['#FFCC00', '#FF2D55'],
  },
  {
    id: 'queenstown',
    name: 'Queenstown',
    country: 'New Zealand',
    symbol: 'figure.hiking',
    colors: ['#32ADE6', '#34C759'],
  },
  {
    id: 'havana',
    name: 'Havana',
    country: 'Cuba',
    symbol: 'car.fill',
    colors: ['#FF3B30', '#FFCC00'],
  },
];
