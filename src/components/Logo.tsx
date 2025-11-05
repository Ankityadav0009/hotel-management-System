export function Logo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <div className={`${className} relative`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Background gradient circle */}
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#1e40af" />
          </linearGradient>
        </defs>
        
        {/* Outer circle */}
        <circle cx="50" cy="50" r="48" fill="url(#logoGradient)" />
        
        {/* House icon */}
        <path
          d="M 30 55 L 50 35 L 70 55 L 70 75 L 30 75 Z"
          fill="white"
          opacity="0.9"
        />
        
        {/* Door */}
        <rect x="43" y="60" width="14" height="15" fill="#2563eb" rx="1" />
        
        {/* Window */}
        <rect x="35" y="50" width="10" height="8" fill="#2563eb" rx="1" />
        <rect x="55" y="50" width="10" height="8" fill="#2563eb" rx="1" />
        
        {/* Roof detail */}
        <path
          d="M 28 55 L 50 33 L 72 55"
          stroke="white"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        
        {/* Letters A V */}
        <text
          x="50"
          y="28"
          fontSize="20"
          fontWeight="bold"
          fill="white"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
        >
          AV
        </text>
      </svg>
    </div>
  );
}
