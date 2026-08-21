import React, { useState } from "react";

interface RobotAvatarProps {
  size?: "sm" | "md" | "lg" | "xl";
  state?: "default" | "thinking" | "hover";
  className?: string;
}

export const RobotAvatar: React.FC<RobotAvatarProps> = ({
  size = "md",
  state: externalState = "default",
  className = "",
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // Effective visual state
  const effectiveState = externalState === "thinking"
    ? "thinking"
    : isHovered || externalState === "hover"
    ? "hover"
    : "default";

  const sizeClasses = {
    sm: "w-10 h-10",
    md: "w-16 h-16 sm:w-20 sm:h-20",
    lg: "w-24 h-24 sm:w-28 sm:h-28",
    xl: "w-32 h-32 sm:w-36 sm:h-36",
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative flex items-center justify-center cursor-pointer select-none transition-all duration-300 ${
        sizeClasses[size]
      } ${className} ${
        effectiveState === "hover" ? "scale-105" : "scale-100"
      }`}
    >
      {/* Background Soft Glow matching screenshot aura */}
      <div
        className={`absolute inset-0 rounded-full transition-all duration-300 blur-xl ${
          effectiveState === "thinking"
            ? "bg-gradient-to-tr from-amber-500/40 via-orange-400/40 to-purple-500/40 animate-pulse"
            : effectiveState === "hover"
            ? "bg-gradient-to-tr from-orange-400/50 via-amber-300/50 to-purple-400/40 blur-2xl"
            : "bg-gradient-to-tr from-amber-300/30 via-orange-200/30 to-purple-300/20"
        }`}
      />

      {/* Robot SVG */}
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full relative drop-shadow-md transition-transform duration-300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Orange Headband Gradient */}
          <linearGradient id="orangeHead" x1="20" y1="20" x2="180" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="50%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>

          {/* Ear Accent Gradient */}
          <linearGradient id="earAccent" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDBA74" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>

          {/* White Shell Inner Gradient */}
          <linearGradient id="shellGrad" x1="50" y1="30" x2="150" y2="170" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>

          {/* Screen Dark Gradient */}
          <linearGradient id="screenGrad" x1="40" y1="60" x2="160" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E1926" />
            <stop offset="100%" stopColor="#110E18" />
          </linearGradient>

          {/* Amber/Yellow Eye & Equalizer Bar Gradient */}
          <linearGradient id="amberGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="60%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>

          {/* Purple Outer Screen Aura */}
          <linearGradient id="screenBorderGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="50%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#818CF8" />
          </linearGradient>

          {/* Glow Filter for Hover / Thinking */}
          <filter id="eyeGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Top Antenna / Signal Dot */}
        <path d="M100 18 V36" stroke="#FB923C" strokeWidth="7" strokeLinecap="round" />
        <circle
          cx="100"
          cy="18"
          r="8"
          fill="#F97316"
          className={effectiveState === "thinking" ? "animate-ping opacity-80" : ""}
        />
        <circle cx="100" cy="18" r="8" fill="#FB923C" />

        {/* Outer White Helmet Shell */}
        <rect x="28" y="36" width="144" height="122" rx="46" fill="url(#shellGrad)" stroke="#E2E8F0" strokeWidth="2.5" />

        {/* Top Orange Curved Hood Band */}
        <path
          d="M 32 78 C 32 44, 168 44, 168 78"
          fill="none"
          stroke="url(#orangeHead)"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Left Ear Cap Handle */}
        <rect x="16" y="80" width="16" height="34" rx="8" fill="url(#earAccent)" />
        <circle cx="24" cy="97" r="4.5" fill="#FED7AA" />

        {/* Right Ear Cap Handle */}
        <rect x="168" y="80" width="16" height="34" rx="8" fill="url(#earAccent)" />
        <circle cx="176" cy="97" r="4.5" fill="#FED7AA" />

        {/* Glowing Border Aura behind Display Screen */}
        <rect
          x="44"
          y="64"
          width="112"
          height="70"
          rx="26"
          fill="none"
          stroke="url(#screenBorderGlow)"
          strokeWidth="3"
          opacity={effectiveState === "hover" ? "1" : "0.75"}
        />

        {/* Dark Display Screen */}
        <rect x="46" y="66" width="108" height="66" rx="24" fill="url(#screenGrad)" />

        {/* SCREEN CONTENT BASED ON STATE */}
        {effectiveState === "thinking" ? (
          /* "思考中" State: 5 Equalizer Soundwave Audio Bars */
          <g filter="url(#eyeGlowFilter)">
            {/* Bar 1 */}
            <rect
              x="62"
              y="90"
              width="9"
              height="20"
              rx="4.5"
              fill="url(#amberGlow)"
              className="animate-eq-1"
            />
            {/* Bar 2 */}
            <rect
              x="79"
              y="82"
              width="9"
              height="36"
              rx="4.5"
              fill="url(#amberGlow)"
              className="animate-eq-2"
            />
            {/* Bar 3 (Center) */}
            <rect
              x="96"
              y="76"
              width="9"
              height="48"
              rx="4.5"
              fill="url(#amberGlow)"
              className="animate-eq-3"
            />
            {/* Bar 4 */}
            <rect
              x="113"
              y="82"
              width="9"
              height="36"
              rx="4.5"
              fill="url(#amberGlow)"
              className="animate-eq-4"
            />
            {/* Bar 5 */}
            <rect
              x="130"
              y="90"
              width="9"
              height="20"
              rx="4.5"
              fill="url(#amberGlow)"
              className="animate-eq-5"
            />
          </g>
        ) : effectiveState === "hover" ? (
          /* "悬浮球hover" State: Glowing Amber Eye Capsules */
          <g filter="url(#eyeGlowFilter)">
            {/* Left Glowing Capsule Eye */}
            <rect x="68" y="84" width="22" height="30" rx="11" fill="url(#amberGlow)" />
            <circle cx="74" cy="90" r="3.5" fill="#FFFFFF" opacity="0.9" />

            {/* Right Glowing Capsule Eye */}
            <rect x="110" y="84" width="22" height="30" rx="11" fill="url(#amberGlow)" />
            <circle cx="116" cy="90" r="3.5" fill="#FFFFFF" opacity="0.9" />
          </g>
        ) : (
          /* "欢迎页默认" State: Classic Amber Capsule Eyes (| |) */
          <g>
            {/* Left Capsule Eye */}
            <rect x="70" y="86" width="20" height="28" rx="10" fill="url(#amberGlow)" />
            <circle cx="75" cy="91" r="3" fill="#FFFFFF" opacity="0.85" />

            {/* Right Capsule Eye */}
            <rect x="110" y="86" width="20" height="28" rx="10" fill="url(#amberGlow)" />
            <circle cx="115" cy="91" r="3" fill="#FFFFFF" opacity="0.85" />
          </g>
        )}
      </svg>
    </div>
  );
};

interface WallDockedAvatarProps {
  dockSide: "left" | "right";
  isLoading?: boolean;
  isHovered?: boolean;
  className?: string;
}

export const WallDockedAvatar: React.FC<WallDockedAvatarProps> = ({
  dockSide,
  isLoading = false,
  isHovered = false,
  className = "",
}) => {
  const isRight = dockSide === "right";

  return (
    <div
      className={`relative w-14 h-14 flex items-center justify-center select-none transition-transform duration-300 ${className} ${
        isHovered ? "scale-110" : "scale-100"
      }`}
    >
      {/* Background Soft Glow */}
      <div
        className={`absolute inset-0 rounded-full blur-md transition-all duration-300 ${
          isLoading
            ? "bg-amber-400/50 animate-pulse"
            : "bg-orange-400/30"
        }`}
      />

      <svg
        viewBox="0 0 160 160"
        className={`w-full h-full relative drop-shadow-xl transition-all duration-300 ${
          isRight ? "" : "scale-x-[-1]"
        }`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="wallOrangeHead" x1="0" y1="0" x2="160" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="50%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>

          <linearGradient id="wallShellGrad" x1="20" y1="20" x2="140" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>

          <linearGradient id="wallScreenGrad" x1="30" y1="40" x2="130" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E1926" />
            <stop offset="100%" stopColor="#0F0D15" />
          </linearGradient>

          <linearGradient id="wallEyeGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>

          <linearGradient id="wallBorderGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="50%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#818CF8" />
          </linearGradient>

          <linearGradient id="pawGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>

          <filter id="wallEyeGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer White Helmet Head */}
        <rect x="22" y="24" width="112" height="112" rx="42" fill="url(#wallShellGrad)" stroke="#CBD5E1" strokeWidth="2.5" />

        {/* Top Orange Curved Hood Band */}
        <path
          d="M 28 58 C 28 32, 126 32, 126 58"
          fill="none"
          stroke="url(#wallOrangeHead)"
          strokeWidth="11"
          strokeLinecap="round"
        />

        {/* Ear Accent Knob */}
        <rect x="10" y="66" width="14" height="28" rx="7" fill="#F97316" />
        <circle cx="17" cy="80" r="4" fill="#FED7AA" />

        {/* Glowing Screen Border */}
        <rect
          x="36"
          y="46"
          width="84"
          height="68"
          rx="22"
          fill="none"
          stroke="url(#wallBorderGlow)"
          strokeWidth="3.5"
        />

        {/* Dark Screen Display */}
        <rect x="38" y="48" width="80" height="64" rx="20" fill="url(#wallScreenGrad)" />

        {/* Screen Display Content */}
        {isLoading ? (
          <g filter="url(#wallEyeGlowFilter)">
            <rect x="52" y="72" width="6" height="16" rx="3" fill="url(#wallEyeGlow)" className="animate-eq-1" />
            <rect x="66" y="64" width="6" height="32" rx="3" fill="url(#wallEyeGlow)" className="animate-eq-2" />
            <rect x="80" y="58" width="6" height="44" rx="3" fill="url(#wallEyeGlow)" className="animate-eq-3" />
            <rect x="94" y="64" width="6" height="32" rx="3" fill="url(#wallEyeGlow)" className="animate-eq-4" />
          </g>
        ) : (
          /* Horizontal Capsule Glowing Eyes (matches uploaded image) */
          <g filter="url(#wallEyeGlowFilter)">
            <rect x="56" y="65" width="40" height="13" rx="6.5" fill="url(#wallEyeGlow)" />
            <rect x="56" y="84" width="40" height="13" rx="6.5" fill="url(#wallEyeGlow)" />
          </g>
        )}

        {/* Wall Grabbing Paws / Hands clutching the edge */}
        {/* Top Paw */}
        <g>
          <rect x="120" y="30" width="30" height="22" rx="11" fill="url(#pawGrad)" stroke="#94A3B8" strokeWidth="1.8" />
          <rect x="122" y="36" width="8" height="10" rx="4" fill="#F97316" opacity="0.85" />
        </g>

        {/* Bottom Paw */}
        <g>
          <rect x="120" y="108" width="30" height="22" rx="11" fill="url(#pawGrad)" stroke="#94A3B8" strokeWidth="1.8" />
          <rect x="122" y="114" width="8" height="10" rx="4" fill="#F97316" opacity="0.85" />
        </g>
      </svg>
    </div>
  );
};

