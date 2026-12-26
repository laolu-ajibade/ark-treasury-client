interface NoahMascotProps {
  size?: "sm" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<"sm" | "lg", string> = {
  sm: "w-5 h-5",
  lg: "w-14 h-14",
};

/**
 * Playful Noah AI mascot icon inspired by a friendly sky-blue character with round glasses.
 */
export function NoahMascot({ size = "sm", className = "" }: NoahMascotProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${SIZE_CLASSES[size]} shrink-0 ${className}`.trim()}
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
