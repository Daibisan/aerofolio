import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';

interface QrCodeSvgProps {
  value?: string;
  url?: string;
  sizeClass?: string;
}

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function buildGeneratorPoly(ecLen: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < ecLen; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function computeReedSolomon(data: Uint8Array, ecLen: number): Uint8Array {
  const gen = buildGeneratorPoly(ecLen);
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecLen - 1] = 0;
    for (let j = 0; j < ecLen; j++) {
      rem[j] ^= gfMul(gen[j + 1], factor);
    }
  }
  return rem;
}

const VERSION_SPECS = [
  { version: 1, size: 21, dataCw: 19, ecCw: 7, align: null },
  { version: 2, size: 25, dataCw: 34, ecCw: 10, align: 18 },
  { version: 3, size: 29, dataCw: 55, ecCw: 15, align: 22 },
  { version: 4, size: 33, dataCw: 80, ecCw: 20, align: 26 },
  { version: 5, size: 37, dataCw: 108, ecCw: 26, align: 30 },
];

function generateQrMatrix(text: string): boolean[][] {
  const encoder = new TextEncoder();
  const rawBytes = encoder.encode(text);
  const spec =
    VERSION_SPECS.find((s) => rawBytes.length <= s.dataCw - 2) ||
    VERSION_SPECS[VERSION_SPECS.length - 1];
  const bytes = rawBytes.slice(0, spec.dataCw - 2);

  // Byte mode (0100) + 8-bit character count
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const capacityBits = spec.dataCw * 8;
  pushBits(0, Math.min(4, capacityBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (bits.length < capacityBits) {
    pushBits(padBytes[padIdx % 2], 8);
    padIdx++;
  }

  const dataCodewords = new Uint8Array(spec.dataCw);
  for (let i = 0; i < spec.dataCw; i++) {
    let val = 0;
    for (let b = 0; b < 8; b++) val = (val << 1) | bits[i * 8 + b];
    dataCodewords[i] = val;
  }

  const ecCodewords = computeReedSolomon(dataCodewords, spec.ecCw);
  const allCodewords = new Uint8Array(dataCodewords.length + ecCodewords.length);
  allCodewords.set(dataCodewords, 0);
  allCodewords.set(ecCodewords, dataCodewords.length);

  const n = spec.size;
  const grid: boolean[][] = Array.from({ length: n }, () =>
    Array(n).fill(false)
  );
  const isFunc: boolean[][] = Array.from({ length: n }, () =>
    Array(n).fill(false)
  );

  const setModule = (r: number, c: number, dark: boolean, func = true) => {
    if (r >= 0 && r < n && c >= 0 && c < n) {
      grid[r][c] = dark;
      if (func) isFunc[r][c] = true;
    }
  };

  const drawFinder = (row: number, col: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const isBorder = dr === -1 || dr === 7 || dc === -1 || dc === 7;
        const isOuter = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const isCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setModule(row + dr, col + dc, !isBorder && (isOuter || isCenter), true);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, n - 7);
  drawFinder(n - 7, 0);

  // Alignment pattern (untuk Version >= 2)
  if (spec.align !== null) {
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
        setModule(spec.align + dr, spec.align + dc, dark, true);
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < n - 8; i++) {
    const dark = i % 2 === 0;
    if (!isFunc[6][i]) setModule(6, i, dark, true);
    if (!isFunc[i][6]) setModule(i, 6, dark, true);
  }

  // Reserve format info & dark module
  for (let i = 0; i <= 8; i++) {
    if (!isFunc[8][i]) setModule(8, i, false, true);
    if (!isFunc[i][8]) setModule(i, 8, false, true);
  }
  for (let i = 0; i < 8; i++) {
    setModule(8, n - 1 - i, false, true);
    if (i < 7) setModule(n - 1 - i, 8, false, true);
  }
  setModule(n - 8, 8, true, true);

  // Zigzag data placement + Mask Pattern 0 ((r + c) % 2 === 0)
  let bitIndex = 0;
  const totalBits = allCodewords.length * 8;
  let upward = true;

  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < n; step++) {
      const r = upward ? n - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = right - dx;
        if (!isFunc[r][c]) {
          let dark = false;
          if (bitIndex < totalBits) {
            const cw = allCodewords[bitIndex >> 3];
            dark = ((cw >> (7 - (bitIndex & 7))) & 1) === 1;
            bitIndex++;
          }
          if ((r + c) % 2 === 0) dark = !dark;
          grid[r][c] = dark;
        }
      }
    }
    upward = !upward;
  }

  // Format information bits standar ISO/IEC 18004 untuk ECC-L (01) + Mask 0 (000) => 0x77C4
  const formatBits = 0x77c4;
  for (let i = 0; i < 15; i++) {
    const dark = ((formatBits >> i) & 1) === 1;
    // Copy 1 (sekitar finder kiri-atas)
    if (i < 6) grid[i][8] = dark;
    else if (i < 8) grid[i + 1][8] = dark;
    else grid[8][14 - i] = dark;

    // Copy 2 (kiri-bawah & kanan-atas)
    if (i < 8) grid[8][n - 1 - i] = dark;
    else grid[n - 15 + i][8] = dark;
  }

  return grid;
}

export function QrCodeSvg({
  value,
  url,
  sizeClass = 'w-44 h-44',
}: QrCodeSvgProps) {
  const { qrModal, studentProfile } = useApp();

  const resolvedUrl =
    value ||
    url ||
    qrModal?.url ||
    `${window.location.origin}/portfolio/${studentProfile.nim}`;

  const matrix = useMemo(() => generateQrMatrix(resolvedUrl), [resolvedUrl]);
  const n = matrix.length;

  return (
    <svg
      viewBox={`-4 -4 ${n + 8} ${n + 8}`}
      shapeRendering="crispEdges"
      className={`${sizeClass} block mx-auto`}
      role="img"
      aria-label={`QR Code ${resolvedUrl}`}
    >
      <rect x={-4} y={-4} width={n + 8} height={n + 8} fill="#FFFFFF" />
      {matrix.map((row, r) =>
        row.map((dark, c) =>
          dark ? (
            <rect
              key={`${r}-${c}`}
              x={c}
              y={r}
              width={1}
              height={1}
              fill="#0B253A"
            />
          ) : null
        )
      )}
    </svg>
  );
}