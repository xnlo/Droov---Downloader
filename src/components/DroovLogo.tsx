import React from 'react';

interface DroovLogoProps {
  className?: string;
  iconOnly?: boolean;
}

/**
 * Logotipo vectorial de Droov:
 * - "D" y "r" geométricas minimalistas
 * - "oo": dos ojitos expresivos con pupilas mirando hacia la descarga
 * - "v": flecha/chevron de descarga apuntando hacia la bandeja inferior
 */
export const DroovLogo: React.FC<DroovLogoProps> = ({
  className = 'h-7 w-auto',
  iconOnly = false,
}) => {
  if (iconOnly) {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Droov"
      >
        {/* Ojito izquierdo (o) */}
        <rect x="6" y="18" width="15" height="22" rx="7.5" stroke="currentColor" strokeWidth="3.5" />
        <circle cx="15" cy="29" r="3.2" fill="#06B6D4" />
        {/* Ojito derecho (o) */}
        <rect x="25" y="18" width="15" height="22" rx="7.5" stroke="currentColor" strokeWidth="3.5" />
        <circle cx="34" cy="29" r="3.2" fill="#06B6D4" />
        {/* Letra V simulando icono de descarga */}
        <path
          d="M45 21L51.5 34L58 21"
          stroke="#06B6D4"
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M45 40H58"
          stroke="#06B6D4"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 184 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Droov"
    >
      {/* Letra D */}
      <path
        d="M6 8H16.5C24.2 8 29.5 13.1 29.5 21C29.5 28.9 24.2 34 16.5 34H6V8Z"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinejoin="round"
      />

      {/* Letra r */}
      <path
        d="M38 34V21.5C38 17.4 41.2 14.5 45.5 14.5H48"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Primera 'o' (Ojito izquierdo) */}
      <rect
        x="54"
        y="13.5"
        width="18"
        height="21.5"
        rx="9"
        fill="#090D16"
        stroke="currentColor"
        strokeWidth="3.8"
      />
      {/* Pupila izquierda mirando hacia la V de descarga */}
      <circle cx="65.2" cy="24.5" r="3.6" fill="#06B6D4" />
      <circle cx="66.3" cy="23.2" r="1.2" fill="#FFFFFF" />

      {/* Segunda 'o' (Ojito derecho) */}
      <rect
        x="77.5"
        y="13.5"
        width="18"
        height="21.5"
        rx="9"
        fill="#090D16"
        stroke="currentColor"
        strokeWidth="3.8"
      />
      {/* Pupila derecha mirando hacia la V de descarga */}
      <circle cx="88.7" cy="24.5" r="3.6" fill="#06B6D4" />
      <circle cx="89.8" cy="23.2" r="1.2" fill="#FFFFFF" />

      {/* Letra 'v' simulando un icono de descarga (flecha V + bandeja inferior) */}
      <path
        d="M113.5 11V27.5"
        stroke="#06B6D4"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M104 18.5L113.5 29.5L123 18.5"
        stroke="#06B6D4"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bandeja de descarga bajo la V */}
      <path
        d="M103.5 34.5V36C103.5 37.1 104.4 38 105.5 38H121.5C122.6 38 123.5 37.1 123.5 36V34.5"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
