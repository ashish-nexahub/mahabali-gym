import React from 'react';

interface QrMatrixProps {
  value: string;
  size?: number;
  className?: string;
}

export const QrMatrix: React.FC<QrMatrixProps> = ({ value, size = 112, className = '' }) => {
  const cells = 13;
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r: number, c: number) => {
    const inTopLeft = r < 4 && c < 4;
    const inTopRight = r < 4 && c >= cells - 4;
    const inBottomLeft = r >= cells - 4 && c < 4;
    return inTopLeft || inTopRight || inBottomLeft;
  };

  const finderFilled = (r: number, c: number) => {
    const lr = r < 4 ? r : r - (cells - 4);
    const lc = c < 4 ? c : c - (cells - 4);
    if (lr === 0 || lr === 3 || lc === 0 || lc === 3) return true;
    return lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2;
  };

  const rects: React.ReactNode[] = [];
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      let filled = false;
      if (isFinder(r, c)) {
        filled = finderFilled(r, c);
      } else {
        const bit = ((hash >>> ((r * cells + c) % 24)) ^ (r * 7 + c * 13)) & 1;
        filled = bit === 1;
      }
      if (filled) {
        rects.push(<rect key={`${r}-${c}`} x={c + 1} y={r + 1} width={1} height={1} rx={0.18} />);
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${cells + 2} ${cells + 2}`}
      className={`rounded-xl bg-white p-1.5 text-zinc-950 ${className}`}
      fill="currentColor"
      aria-label={`QR code for ${value}`}
    >
      {rects}
    </svg>
  );
};
