import React from 'react';
import { Rocket, TrendingUp, Laptop, Star, Compass, Brain } from 'lucide-react';
import { AvatarId } from '../hooks/useAppState';

export const AVATAR_OPTIONS: { id: AvatarId; label: string }[] = [
  { id: 'rocket', label: 'Roket' },
  { id: 'chart', label: 'Grafik' },
  { id: 'laptop', label: 'Laptop' },
  { id: 'star', label: 'Bintang' },
  { id: 'compass', label: 'Kompas' },
  { id: 'brain', label: 'Otak' },
];

export default function AvatarIcon({ id, className = 'w-5 h-5' }: { id: AvatarId; className?: string }) {
  switch (id) {
    case 'chart':
      return <TrendingUp className={className} />;
    case 'laptop':
      return <Laptop className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'brain':
      return <Brain className={className} />;
    case 'rocket':
    default:
      return <Rocket className={className} />;
  }
}
