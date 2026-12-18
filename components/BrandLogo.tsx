import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 34, className = '' }) => (
  <img
    src="/logo-tile.png"
    alt="Raoprime Talk"
    width={size}
    height={size}
    style={{ width: size, height: size }}
    className={`shrink-0 object-contain select-none drop-shadow-[0_2px_10px_rgba(37,99,235,0.28)] ${className}`}
    draggable={false}
  />
);

export default BrandLogo;
