interface NoahMascotProps {
  size?: "sm" | "md" | "lg";
  variant?: "idle" | "thinking";
  className?: string;
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "w-5 h-5",
  md: "w-7 h-7",
  lg: "w-14 h-14",
};

/**
 * Playful Noah AI mascot icon with idle (smiling) and thinking (headphones + laptop) states.
 */
export function NoahMascot({ size = "sm", variant = "idle", className = "" }: NoahMascotProps) {
  const sizeClass = SIZE_CLASSES[size];

  if (variant === "thinking") {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`${sizeClass} shrink-0 ${className}`.trim()}
      >
        {/* Desk shadow */}
        <ellipse cx="34" cy="54" rx="22" ry="3.5" fill="#E2E8F0" />

        {/* Ears */}
        <ellipse cx="18" cy="17" rx="5.5" ry="7" transform="rotate(-15 18 17)" fill="#7CC4FA" />
        <ellipse cx="38" cy="15" rx="5.5" ry="7" transform="rotate(15 38 15)" fill="#7CC4FA" />

        {/* Headphone band & earcups */}
        <path d="M13 30C13 18 20 12 28 12C36 12 43 18 43 30" stroke="#60A5FA" strokeWidth="3" />
        <rect x="9" y="25" width="6.5" height="12" rx="3.2" fill="#7CC4FA" />
        <rect x="40.5" y="24" width="6.5" height="12" rx="3.2" fill="#7CC4FA" />

        {/* Round plush head */}
        <rect x="13" y="15" width="30" height="30" rx="14.5" fill="#9AD6FD" />

        {/* Rosy cheeks */}
        <ellipse cx="19" cy="34" rx="3.2" ry="2" fill="#F9A8D4" fillOpacity="0.7" />
        <ellipse cx="37" cy="34" rx="3.2" ry="2" fill="#F9A8D4" fillOpacity="0.7" />

        {/* Eyes looking toward laptop */}
        <ellipse cx="24" cy="29" rx="2.1" ry="3" fill="#231F20" />
        <ellipse cx="34.5" cy="29" rx="2.1" ry="3" fill="#231F20" />

        {/* Round glasses */}
        <circle cx="24" cy="29" r="5.6" stroke="#2563EB" strokeWidth="2" />
        <circle cx="34.5" cy="29" r="5.6" stroke="#2563EB" strokeWidth="2" />
        <path d="M29.6 29H30" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />

        {/* Tiny focused smile */}
        <path
          d="M27.5 35.5C28.5 36.7 31 36.7 32 35.5"
          stroke="#1E3A8A"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Paws on desk */}
        <ellipse cx="27" cy="48" rx="4.5" ry="2.8" fill="#8DD0FC" />
        <ellipse cx="36" cy="48" rx="4.5" ry="2.8" fill="#8DD0FC" />

        {/* Blue laptop */}
        <path d="M35 50H51L56 35H43L35 50Z" fill="#7CC4FA" />
        <path d="M36 50H50L53.5 37H44L36 50Z" fill="#9AD6FD" />
        <rect x="28" y="49" width="22" height="3.2" rx="1.6" fill="#60A5FA" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${sizeClass} shrink-0 ${className}`.trim()}
    >
      {/* Ears */}
      <ellipse cx="19" cy="17" rx="7" ry="9" transform="rotate(-18 19 17)" fill="#7CC4FA" />
      <ellipse cx="45" cy="17" rx="7" ry="9" transform="rotate(18 45 17)" fill="#7CC4FA" />

      {/* Little arms */}
      <ellipse cx="10" cy="40" rx="4.5" ry="3.5" transform="rotate(-15 10 40)" fill="#8DD0FC" />
      <ellipse cx="54" cy="40" rx="4.5" ry="3.5" transform="rotate(15 54 40)" fill="#8DD0FC" />

      {/* Little feet */}
      <ellipse cx="25" cy="55" rx="5" ry="4" fill="#7CC4FA" />
      <ellipse cx="39" cy="55" rx="5" ry="4" fill="#7CC4FA" />

      {/* Plush round body */}
      <rect x="11" y="15" width="42" height="39" rx="19" fill="#9AD6FD" />

      {/* Rosy cheeks */}
      <ellipse cx="19" cy="39" rx="4" ry="2.5" fill="#F9A8D4" fillOpacity="0.65" />
      <ellipse cx="45" cy="39" rx="4" ry="2.5" fill="#F9A8D4" fillOpacity="0.65" />

      {/* Eyes */}
      <ellipse cx="24.5" cy="33" rx="2.6" ry="3.6" fill="#231F20" />
      <ellipse cx="39.5" cy="33" rx="2.6" ry="3.6" fill="#231F20" />

      {/* Round glasses */}
      <circle cx="24.5" cy="33" r="7.5" stroke="#2563EB" strokeWidth="2.4" />
      <circle cx="39.5" cy="33" r="7.5" stroke="#2563EB" strokeWidth="2.4" />
      <path d="M32 33H32.2" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />

      {/* Smile */}
      <path
        d="M28.5 41.5C29.7 43.3 34.3 43.3 35.5 41.5"
        stroke="#1E3A8A"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
