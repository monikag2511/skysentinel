import { useId } from "react";

export function Logo({ size = 30 }: { size?: number }) {
  const gradId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D63D6" />
          <stop offset="100%" stopColor="#12A594" />
        </linearGradient>
      </defs>
      <path
        d="M18 3L30 8V17.5C30 25.1 24.9 31.4 18 33.2C11.1 31.4 6 25.1 6 17.5V8L18 3Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M12.5 14.5C15.5 11.8 20.5 11.8 23.5 14.5"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M14.8 17C16.6 15.4 19.4 15.4 21.2 17"
        stroke="#FFFFFF"
        strokeOpacity="0.8"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M18 16L22.5 23.5L18 21.8L13.5 23.5L18 16Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}
