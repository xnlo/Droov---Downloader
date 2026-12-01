import React, { useId } from 'react';
import { PlatformId } from '../utils/platforms';

interface PlatformLogoProps {
  platformId: PlatformId;
  className?: string;
}

export const PlatformLogo: React.FC<PlatformLogoProps> = ({
  platformId,
  className = 'w-6 h-6',
}) => {
  const uid = useId().replace(/:/g, '');
  const igGradId = `ig-grad-${uid}`;

  switch (platformId) {
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
            fill="#25F4EE"
            transform="translate(-0.6 -0.6)"
          />
          <path
            d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
            fill="#FE2C55"
            transform="translate(0.6 0.6)"
          />
          <path
            d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={igGradId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FEDA75" />
              <stop offset="25%" stopColor="#FA7E1E" />
              <stop offset="50%" stopColor="#D62976" />
              <stop offset="75%" stopColor="#962FBF" />
              <stop offset="100%" stopColor="#4F5BD5" />
            </linearGradient>
          </defs>
          <rect x="1" y="1" width="22" height="22" rx="6" fill={`url(#${igGradId})`} />
          <rect x="5" y="5" width="14" height="14" rx="4" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="3.3" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="16.4" cy="7.6" r="1.1" fill="#FFFFFF" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"
            fill="#FF0000"
          />
          <path d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="#FFFFFF" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="1" y="1" width="22" height="22" rx="5.5" fill="#141418" stroke="#2E2E36" strokeWidth="1" />
          <g transform="translate(12 12) scale(0.6) translate(-12 -12)">
            <path
              d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
              fill="#FFFFFF"
            />
          </g>
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11.5" fill="#1877F2" />
          <path
            d="M16.4 15.1l.5-3.3h-3.1V9.6c0-.9.4-1.8 1.9-1.8h1.4V5s-1.3-.2-2.5-.2c-2.6 0-4.3 1.6-4.3 4.4v2.6H7.4v3.3h2.9v8c.6.1 1.1.1 1.7.1s1.1 0 1.7-.1v-8h2.7z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'reddit':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11.5" fill="#FF4500" />
          <path
            d="M19.2 12a1.7 1.7 0 0 0-2.9-1.2 8.2 8.2 0 0 0-3.9-1.3l.7-3.2 2.2.5a1.2 1.2 0 1 0 .2-.9l-2.6-.6a.4.4 0 0 0-.5.3l-.8 3.8a8.3 8.3 0 0 0-4 1.3 1.7 1.7 0 0 0-2.9 1.2 1.7 1.7 0 0 0 .9 1.5c0 .2 0 .4 0 .6 0 2.6 3 4.7 6.7 4.7s6.7-2.1 6.7-4.7c0-.2 0-.4 0-.5a1.7 1.7 0 0 0 .2-1.6zM9.2 13.3a1.2 1.2 0 1 1 2.4 0 1.2 1.2 0 0 1-2.4 0zm5.8 3.2c-.8.8-2.3.9-3 .9s-2.2-.1-3-.9a.3.3 0 0 1 .4-.4c.5.5 1.7.7 2.6.7s2.1-.2 2.6-.7a.3.3 0 0 1 .4.4zm-.2-2a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'pinterest':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11.5" fill="#E60023" />
          <path
            d="M12.2 5.2c-3.9 0-6.2 2.6-6.2 5.4 0 1.3.7 2.9 1.9 3.4.2.1.3 0 .4-.2l.3-1.1c0-.1 0-.2-.1-.3-.4-.5-.7-1.3-.7-2.1 0-2.1 1.6-4.1 4.3-4.1 2.3 0 3.9 1.5 3.9 3.7 0 2.5-1.3 4.3-2.9 4.3-.9 0-1.6-.7-1.4-1.6.3-1.1.8-2.3.8-3.1 0-.7-.4-1.3-1.2-1.3-.9 0-1.7 1-1.7 2.3 0 .8.3 1.4.3 1.4l-1.1 4.7c-.3 1.2-.1 2.7 0 2.9.1.1.1.1.2 0 .1-.1 1-1.3 1.3-2.4l.6-2.2c.3.6 1.2 1.1 2.1 1.1 2.8 0 4.8-2.6 4.8-5.9 0-3-2.5-5.1-5.6-5.1z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'threads':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="1" y="1" width="22" height="22" rx="6" fill="#18181D" stroke="#2E2E36" strokeWidth="1" />
          <path
            d="M14.3 11.6l-.2-.1c-.1-2.3-1.4-3.6-3.5-3.6-1.3 0-2.3.5-2.9 1.5l1.1.8c.4-.6 1-.9 1.8-.9 1.2 0 2 .7 2.1 2-.6-.1-1.2-.2-1.9-.2-2 .1-3.3 1.1-3.2 2.6.1.8.5 1.5 1.2 2 .6.4 1.4.6 2.3.5 1.1-.1 2-.5 2.6-1.3.4-.6.7-1.4.8-2.3.5.3.8.7 1 1.2.3.8.4 2.1-.7 3.1-.9.9-2 1.3-3.6 1.3-1.8 0-3.2-.6-4.1-1.8-.9-1.1-1.3-2.7-1.3-4.7 0-2 .5-3.6 1.3-4.7.9-1.2 2.3-1.8 4.1-1.8 1.9 0 3.3.6 4.2 1.8.5.6.8 1.3 1 2.1l1.3-.4c-.3-1-.7-1.9-1.3-2.6-1.2-1.5-2.9-2.2-5.2-2.2-2.3 0-4 .8-5.2 2.3-1.1 1.4-1.6 3.2-1.7 5.6 0 2.5.5 4.4 1.7 5.9 1.2 1.5 2.9 2.2 5.2 2.3 2 0 3.5-.6 4.6-1.7 1.5-1.5 1.4-3.4 1-4.5-.4-.9-1.1-1.5-2-2zm-3.2 3.7c-.9.1-1.7-.3-1.7-1 0-.6.4-1.2 1.8-1.2.5 0 1.1 0 1.6.1-.1 1.4-.8 2-1.7 2.1z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'bluesky':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.815 2.736 3.713 3.66 6.383 3.364.136-.02.275-.039.415-.056-.138.022-.276.04-.415.056-3.912.58-7.387 2.005-2.83 7.078 5.013 5.19 6.87-1.113 7.823-4.308.953 3.195 2.05 9.271 7.733 4.308 4.267-4.308 1.172-6.498-2.74-7.078a8.741 8.741 0 0 1-.415-.056c.14.017.279.036.415.056 2.67.297 5.568-.628 6.383-3.364.246-.828.624-5.79.624-6.478 0-.69-.139-1.861-.902-2.206-.659-.298-1.664-.62-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8z"
            fill="#1185FE"
          />
        </svg>
      );
    case 'twitch':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4.3 2L2 5.4V20h5.4v2.3h2.9L12.6 20h3.4L21 15V2H4.3zm14.9 12.1l-2.9 2.9h-4.5l-2.5 2.5V17H5.4V3.7h13.8v10.4z" fill="#9146FF" />
          <path d="M16 7.4h-1.8v5.1H16V7.4zm-4.8 0H9.4v5.1h1.8V7.4z" fill="#FFFFFF" />
        </svg>
      );
    case 'vimeo':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11.5" fill="#1AB7EA" />
          <path
            d="M17.9 9.2c-.1 1.6-1.2 3.8-3.3 6.5-2.2 2.8-4 4.2-5.5 4.2-.9 0-1.7-.9-2.3-2.6l-1.3-4.6c-.5-1.7-1-2.6-1.5-2.6-.1 0-.5.3-1.2.8l-.7-.9c.8-.7 1.6-1.4 2.4-2.1 1.1-.9 1.9-1.4 2.5-1.5 1.3-.1 2.1.8 2.4 2.6.3 2 .5 3.2.7 3.7.4 1.7.8 2.5 1.3 2.5.4 0 .9-.6 1.7-1.8.8-1.2 1.2-2.1 1.3-2.7.1-1-.3-1.6-1.3-1.6-.4 0-.9.1-1.4.3.9-3 2.7-4.5 5.3-4.4 1.9.1 2.8 1.3 2.6 3.6z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'soundcloud':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11.5" fill="#FF5500" />
          <path
            d="M16.8 11.1c-.3 0-.5.1-.8.2-.2-1.8-1.7-3.2-3.6-3.2-.5 0-1 .1-1.4.3-.2.1-.2.2-.2.4v6.7c0 .2.2.4.4.4h5.6c1.3 0 2.4-1.1 2.4-2.4s-1.1-2.4-2.4-2.4zM9.2 9.4c-.2 0-.4.2-.4.4v5.7c0 .2.2.4.4.4s.4-.2.4-.4V9.8c0-.2-.2-.4-.4-.4zm-1.6 1.1c-.2 0-.4.2-.4.4v4.6c0 .2.2.4.4.4s.4-.2.4-.4v-4.6c0-.2-.2-.4-.4-.4zm-1.6 1.3c-.2 0-.4.2-.4.4v3.3c0 .2.2.4.4.4s.4-.2.4-.4v-3.3c0-.2-.2-.4-.4-.4z"
            fill="#FFFFFF"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <polygon points="10 8 16 12 10 16 10 8" fill="#06B6D4" stroke="none" />
        </svg>
      );
  }
};
