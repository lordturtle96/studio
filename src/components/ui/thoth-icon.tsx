
"use client";

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

const IbisSVG = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("ibis-icon", className)}
  >
    <path d="M16 7.5c0 4.42-3.58 8-8 8" />
    <path d="M20 7.5c0 4.42-3.58 8-8 8" />
    <path d="M12 15.5V22" />
    <path d="M12 15.5C6.48 15.5 2 11.02 2 5.5S6.48 2 12 2s10 4.48 10 10.5c0 .35-.03.7-.08 1.04" />
  </svg>
);

const BaboonSVG = ({ className }: { className?: string }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("baboon-icon", className)}
    >
      <path d="M12 15c-2.8 0-5-2.2-5-5s2.2-5 5-5 5 2.2 5 5-2.2 5-5 5z" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="M5 10H3" />
      <path d="M21 10h-2" />
      <path d="M17.8 15.6l-1.4-1.4" />
      <path d="M7.6 15.6l-1.4 1.4" />
      <path d="M17.8 8.4l1.4-1.4" />
      <path d="M7.6 8.4l-1.4-1.4" />
      <path d="M15 15.5c-1.25 1.25-2.5 2-4 2s-2.75-.75-4-2" />
    </svg>
  );

export const ThothIcon = ({ className }: { className?: string }) => {
  const [showIbis, setShowIbis] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowIbis((prev) => !prev);
    }, 3000); // Morph every 3 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={cn("relative", className)}>
      <IbisSVG
        className={cn(
          "absolute transition-opacity duration-1000",
          showIbis ? "opacity-100" : "opacity-0"
        )}
      />
      <BaboonSVG
        className={cn(
          "transition-opacity duration-1000",
          !showIbis ? "opacity-100" : "opacity-0"
        )}
      />
    </div>
  );
};
