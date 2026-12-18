import React from 'react';
import {
  Stethoscope,
  Landmark,
  Briefcase,
  Cpu,
  GraduationCap,
  HeartHandshake,
  Scale,
  Sparkles,
  Palette,
  Compass,
  Users,
  LayoutGrid,
  Heart,
  Crown,
} from 'lucide-react';

interface DepartmentIconProps {
  department?: string;
  iconName?: string;
  className?: string;
  strokeWidth?: number;
}

export const DepartmentIcon: React.FC<DepartmentIconProps> = ({
  department,
  iconName,
  className = 'w-4 h-4',
  strokeWidth = 1.85,
}) => {
  const key = (department || iconName || 'all').toLowerCase();

  switch (key) {
    case 'medical':
    case 'stethoscope':
    case '🏥':
      return <Stethoscope className={className} strokeWidth={strokeWidth} />;
    case 'finance':
    case 'landmark':
    case '💰':
      return <Landmark className={className} strokeWidth={strokeWidth} />;
    case 'business':
    case 'briefcase':
    case '💼':
      return <Briefcase className={className} strokeWidth={strokeWidth} />;
    case 'tech':
    case 'cpu':
    case '💻':
      return <Cpu className={className} strokeWidth={strokeWidth} />;
    case 'education':
    case 'graduationcap':
    case '📚':
      return <GraduationCap className={className} strokeWidth={strokeWidth} />;
    case 'relationships':
    case 'hearthandshake':
    case '❤️':
      return <Heart className={className} strokeWidth={strokeWidth} />;
    case 'legal':
    case 'scale':
    case '⚖️':
      return <Scale className={className} strokeWidth={strokeWidth} />;
    case 'creative':
    case 'palette':
    case '🎨':
      return <Palette className={className} strokeWidth={strokeWidth} />;
    case 'lifestyle':
    case 'compass':
    case '🥳':
      return <Compass className={className} strokeWidth={strokeWidth} />;
    case 'friends':
    case 'users':
    case '🤝':
      return <Users className={className} strokeWidth={strokeWidth} />;
    case 'leadership':
    case 'crown':
      return <Crown className={className} strokeWidth={strokeWidth} />;
    case 'all':
      return <LayoutGrid className={className} strokeWidth={strokeWidth} />;
    default:
      return <Sparkles className={className} strokeWidth={strokeWidth} />;
  }
};

export default DepartmentIcon;
