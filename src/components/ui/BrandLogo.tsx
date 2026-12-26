import React from "react";
import { cn } from "@/lib/utils";

export interface BrandLogoProps {
  /** Use "dark" on dark backgrounds (e.g. sidebar #172221), "light" on light backgrounds */
  variant?: "light" | "dark";
  /** Render only the geometric prism mark (for collapsed sidebar or mobile header) */
  iconOnly?: boolean;
  /** Optional subtitle override */
  subtitle?: string;
  /** Additional wrapper classes */
  className?: string;
  /** Size preset for the geometric mark */
  size?: "sm" | "md" | "lg";
}

const SIZE_MAP: Record<NonNullable<BrandLogoProps["size"]>, { icon: number; title: string; sub: string }> = {
  sm: { icon: 28, title: "text-base", sub: "text-[9px]" },
  md: { icon: 34, title: "text-lg", sub: "text-[10px]" },
  lg: { icon: 42, title: "text-xl", sub: "text-[11px]" },
};

/**
 * AuraP2P geometric architectural brand mark.
 * Interlocking prism flow in Modern Muted Tosca (#2C7A7B) and Amber Wood (#B47B48)
 * representing the seamless Procurement-to-Pay cycle (REQ -> PO -> RCV -> INV).
 */
export function BrandLogo({
  variant = "light",
  iconOnly = false,
  subtitle = "P2P Mini ERP",
  className,
  size = "md",
}: BrandLogoProps) {
  const { icon, title, sub } = SIZE_MAP[size];
  const isDark = variant === "dark";

  return (
    <div
      className={cn("inline-flex items-center gap-3 select-none", className)}
      aria-label="AuraP2P — P2P Mini ERP"
    >
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        role="img"
        aria-hidden="true"
      >
        {/* Subtle architectural container frame */}
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="10"
          fill={isDark ? "#1F2E2C" : "#EFECE6"}
          stroke={isDark ? "#2C7A7B" : "#E2DED5"}
          strokeWidth="1"
          strokeOpacity={isDark ? "0.45" : "1"}
        />

        {/* Upper-left interlocking prism wing — Modern Muted Tosca */}
        <path
          d="M20 8L30 14V21.5L20 15.5L10 21.5V14L20 8Z"
          fill="#2C7A7B"
        />

        {/* Lower-right interlocking flow wing — Amber Wood */}
        <path
          d="M20 32L10 26V18.5L20 24.5L30 18.5V26L20 32Z"
          fill="#B47B48"
        />

        {/* Precision inner diamond core — represents matched 3-way reconciliation */}
        <path
          d="M20 16.5L24.5 20L20 23.5L15.5 20L20 16.5Z"
          fill={isDark ? "#F7F6F2" : "#172221"}
        />
      </svg>

      {!iconOnly && (
        <div className="flex flex-col leading-none">
          <div className={cn("font-semibold tracking-tight flex items-baseline gap-0.5", title)}>
            <span className={isDark ? "text-[#F7F6F2]" : "text-[#172221]"}>Aura</span>
            <span className="font-mono font-medium text-[#2C7A7B] tracking-tighter">P2P</span>
          </div>
          {subtitle && (
            <span
              className={cn(
                "mt-1 font-medium uppercase tracking-[0.16em]",
                sub,
                isDark ? "text-[#9BA8A6]" : "text-[#5C6362]"
              )}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
