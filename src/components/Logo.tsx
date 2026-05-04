import React from "react";

export const Logo = ({ className = "w-10 h-10", showText = false, textColor = "text-white" }: { className?: string, showText?: boolean, textColor?: string }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full drop-shadow-xl"
    >
      <defs>
        <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      
      {/* Container: Rounded Square - Modern App Icon Shape */}
      <rect width="100" height="100" rx="30" fill="url(#logo-gradient)" />
      
      {/* Stylized 'F' - Bold, Monolinear, Modern */}
      <path 
        d="M32 75V25H68" 
        stroke="white" 
        strokeWidth="16" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
      
      <path 
        d="M32 50H58" 
        stroke="white" 
        strokeWidth="16" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />

      {/* The Arrow Tip (pointing to growth) */}
      <path 
        d="M62 16L78 25L62 34" 
        fill="white" 
      />

      {/* Subtle Security Check Accent (Minimal) */}
      <circle cx="78" cy="78" r="10" fill="white" fillOpacity="0.2" />
      <path 
        d="M74 78L77 81L82 75" 
        stroke="white" 
        strokeWidth="3.5" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
    </svg>
    {showText && (
      <span className={`font-black tracking-tighter text-2xl ${textColor}`}>
        forsdigpay
      </span>
    )}
  </div>
);
