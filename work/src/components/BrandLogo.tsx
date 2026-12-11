export function BrandLogo({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M36.5 8H24C14.6 8 8 14.6 8 24V44.5C8 49.2 10.6 52.8 14.2 54.4C15.8 41.2 21.5 31.8 31.8 26.2C38.6 22.5 43.2 16.5 44.6 9.1C42.1 8.4 39.4 8 36.5 8Z"
        fill="currentColor"
      />
      <path
        d="M27.5 56H40C49.4 56 56 49.4 56 40V19.5C56 14.8 53.4 11.2 49.8 9.6C48.2 22.8 42.5 32.2 32.2 37.8C25.4 41.5 20.8 47.5 19.4 54.9C21.9 55.6 24.6 56 27.5 56Z"
        fill="currentColor"
      />
      <circle cx="32" cy="32" r="4.5" fill="#FF4F17" />
    </svg>
  );
}
