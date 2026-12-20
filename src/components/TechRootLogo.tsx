import React from "react";

interface TechRootLogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  showTagline?: boolean;
  animated?: boolean;
  variant?: "light" | "dark";
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 32, title: "text-lg", tagline: "text-xs" },
  md: { icon: 44, title: "text-2xl", tagline: "text-xs" },
  lg: { icon: 72, title: "text-4xl", tagline: "text-sm" },
} as const;

export function TechRootLogo({
  size = "md",
  showText = true,
  showTagline = false,
  animated = false,
  variant = "light",
  className = "",
}: TechRootLogoProps) {
  const dimensions = SIZE_MAP[size];
  const isDark = variant === "dark";

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        width={dimensions.icon}
        height={dimensions.icon}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="TechRoot Logo"
        className={animated ? "animate-logo-reveal" : undefined}
      >
        {/* Rounded container */}
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          fill={isDark ? "#0077B6" : "#03045E"}
        />
        {/* Subtle inner border */}
        <rect
          x="4.5"
          y="4.5"
          width="55"
          height="55"
          rx="13.5"
          stroke="#90E0EF"
          strokeOpacity="0.25"
          strokeWidth="1.2"
        />

        {/* Central trunk / stem */}
        <path
          d="M32 48V22"
          stroke="#CAF0F8"
          strokeWidth="3.5"
          strokeLinecap="round"
          className={animated ? "animate-root-draw" : undefined}
          strokeDasharray={animated ? "120" : undefined}
        />

        {/* Left & right root circuit branches */}
        <path
          d="M32 42L21 49H15"
          stroke="#00B4D8"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M32 42L43 49H49"
          stroke="#00B4D8"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Upward growth / knowledge branches */}
        <path
          d="M32 28L20 19"
          stroke="#90E0EF"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M32 28L44 19"
          stroke="#90E0EF"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Circuit / learning nodes */}
        <circle cx="32" cy="15" r="4" fill="#00B4D8" />
        <circle cx="19" cy="18" r="3" fill="#CAF0F8" />
        <circle cx="45" cy="18" r="3" fill="#CAF0F8" />
        <circle cx="14" cy="49" r="2.5" fill="#90E0EF" />
        <circle cx="50" cy="49" r="2.5" fill="#90E0EF" />
      </svg>

      {showText && (
        <div className="flex flex-col leading-tight">
          <span
            className={`font-display font-bold tracking-tight ${dimensions.title} ${
              isDark ? "text-white" : "text-techroot-navy"
            }`}
          >
            Tech<span className="text-techroot-cyan">Root</span>
          </span>
          {showTagline && (
            <span
              className={`font-medium ${dimensions.tagline} ${
                isDark ? "text-techroot-pale-blue" : "text-slate-600"
              }`}
            >
              Start from the Root. Grow with Technology.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
