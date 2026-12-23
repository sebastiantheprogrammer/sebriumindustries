export default function BackgroundPaths() {
  return (
    <svg aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.075]"
      viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" strokeWidth=".8">
      {Array.from({ length: 22 }, (_, i) => (
        <path key={i} d={`M-90 ${110+i*13} C420 ${-160+i*12} 900 ${1220-i*8} 1610 ${590-i*14}`} />
      ))}
    </svg>
  );
}
