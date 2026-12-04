export function BrandMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Rounded archival badge */}
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8"
        fill="var(--bg-elevated)"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
      />
      {/* Left open page */}
      <path
        d="M7.5 10.25C7.5 9.56 8.06 9 8.75 9H13.25C14.77 9 16 10.23 16 11.75V22.5C15.1 21.72 13.95 21.25 12.7 21.25H8.75C8.06 21.25 7.5 20.69 7.5 20V10.25Z"
        stroke="var(--fg)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Right open page */}
      <path
        d="M24.5 10.25C24.5 9.56 23.94 9 23.25 9H18.75C17.23 9 16 10.23 16 11.75V22.5C16.9 21.72 18.05 21.25 19.3 21.25H23.25C23.94 21.25 24.5 20.69 24.5 20V10.25Z"
        stroke="var(--fg)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Cobalt prompt chevron & cursor bar on right page */}
      <path
        d="M18.75 13.5L20.5 15L18.75 16.5"
        stroke="var(--accent)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.25 13.75H13.25M10.25 16.75H12.5"
        stroke="var(--fg-muted)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
