const QR_MODULES = [
  1,1,1,1,1,0,1,0,1,1,1,1,1,
  1,0,0,0,1,0,0,1,1,0,0,0,1,
  1,0,1,0,1,0,1,0,1,0,1,0,1,
  1,0,0,0,1,0,1,1,1,0,0,0,1,
  1,1,1,1,1,0,0,1,1,1,1,1,1,
  0,0,1,0,1,1,0,1,0,1,0,0,0,
  1,1,0,1,0,1,1,0,1,0,1,1,1,
  0,1,1,0,1,0,0,1,0,1,1,0,0,
  1,1,1,1,1,0,1,0,1,1,0,1,1,
  1,0,0,0,1,0,1,1,0,0,1,0,1,
  1,0,1,0,1,0,0,1,1,1,0,1,0,
  1,0,0,0,1,0,1,0,0,1,1,0,1,
  1,1,1,1,1,0,1,1,1,0,1,1,1,
];

export function QrCodeSvg({ sizeClass = 'w-44 h-44' }: { sizeClass?: string }) {
  return (
    <svg
      viewBox="0 0 154 154"
      className={sizeClass}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="154" height="154" rx="12" fill="#FFFFFF" />
      {QR_MODULES.map((bit, i) => {
        if (!bit) return null;
        const col = i % 13;
        const row = Math.floor(i / 13);
        return (
          <rect
            key={i}
            x={12 + col * 10}
            y={12 + row * 10}
            width="8.5"
            height="8.5"
            rx="2"
            fill="#0B253A"
          />
        );
      })}
    </svg>
  );
}