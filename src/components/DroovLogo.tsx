import React from 'react';

interface DroovLogoProps {
  className?: string;
  iconOnly?: boolean;
}

/**
 * Logotipo oficial de Droov basado en /public/Drov-logo.jpeg.
 */
export const DroovLogo: React.FC<DroovLogoProps> = ({
  className = 'h-7 w-auto',
  iconOnly = false,
}) => {
  if (iconOnly) {
    return (
      <img
        src="/Drov-logo.jpeg"
        alt="Droov"
        className={`${className} rounded-lg object-cover`}
      />
    );
  }

  return (
    <img
      src="/droov-wordmark.png"
      alt="Droov"
      className={`${className} object-contain select-none`}
    />
  );
};
