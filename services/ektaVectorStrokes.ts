/**
 * True vector pen-stroke paths for real-time handwriting & crisp illustrations.
 * Normalized per-character coordinate space:
 * x: 0..advance, y: 0..1 (cap top ~0.12, x-height ~0.42, baseline ~0.78, descender ~0.96).
 */

export interface GlyphDef {
  advance: number;
  strokes: Array<Array<[number, number]>>;
}

// Proportional cursive-print hybrid single-stroke glyph table
export const HANDWRITING_GLYPHS: Record<string, GlyphDef> = {
  ' ': { advance: 0.34, strokes: [] },
  '0': {
    advance: 0.56,
    strokes: [[[0.30, 0.14], [0.14, 0.24], [0.09, 0.50], [0.16, 0.74], [0.34, 0.78], [0.47, 0.62], [0.47, 0.32], [0.30, 0.14]]],
  },
  '1': {
    advance: 0.40,
    strokes: [
      [[0.12, 0.28], [0.24, 0.14], [0.24, 0.78]],
      [[0.10, 0.78], [0.36, 0.78]],
    ],
  },
  '2': {
    advance: 0.54,
    strokes: [[[0.10, 0.26], [0.24, 0.13], [0.42, 0.18], [0.45, 0.34], [0.32, 0.52], [0.09, 0.78], [0.48, 0.77]]],
  },
  '3': {
    advance: 0.52,
    strokes: [[[0.11, 0.20], [0.32, 0.13], [0.44, 0.25], [0.36, 0.40], [0.21, 0.44], [0.39, 0.49], [0.46, 0.65], [0.31, 0.78], [0.10, 0.72]]],
  },
  '4': {
    advance: 0.56,
    strokes: [
      [[0.36, 0.78], [0.36, 0.14], [0.08, 0.56], [0.48, 0.55]],
    ],
  },
  '5': {
    advance: 0.54,
    strokes: [
      [[0.44, 0.15], [0.16, 0.15], [0.14, 0.44], [0.32, 0.41], [0.46, 0.52], [0.43, 0.70], [0.25, 0.78], [0.10, 0.72]],
    ],
  },
  '6': {
    advance: 0.54,
    strokes: [[[0.41, 0.16], [0.23, 0.16], [0.11, 0.40], [0.11, 0.68], [0.27, 0.78], [0.44, 0.68], [0.43, 0.50], [0.26, 0.45], [0.12, 0.54]]],
  },
  '7': {
    advance: 0.52,
    strokes: [[[0.09, 0.15], [0.45, 0.15], [0.28, 0.46], [0.18, 0.78]]],
  },
  '8': {
    advance: 0.54,
    strokes: [[[0.28, 0.44], [0.14, 0.34], [0.16, 0.17], [0.34, 0.14], [0.43, 0.27], [0.28, 0.44], [0.11, 0.58], [0.14, 0.75], [0.33, 0.78], [0.45, 0.63], [0.28, 0.44]]],
  },
  '9': {
    advance: 0.54,
    strokes: [[[0.43, 0.32], [0.34, 0.15], [0.16, 0.18], [0.12, 0.36], [0.27, 0.45], [0.43, 0.35], [0.41, 0.62], [0.28, 0.78], [0.13, 0.74]]],
  },
  '+': {
    advance: 0.52,
    strokes: [
      [[0.26, 0.26], [0.26, 0.68]],
      [[0.07, 0.47], [0.45, 0.47]],
    ],
  },
  '-': {
    advance: 0.44,
    strokes: [[[0.08, 0.48], [0.36, 0.48]]],
  },
  '=': {
    advance: 0.52,
    strokes: [
      [[0.08, 0.39], [0.44, 0.39]],
      [[0.08, 0.56], [0.44, 0.56]],
    ],
  },
  '*': {
    advance: 0.46,
    strokes: [
      [[0.23, 0.22], [0.23, 0.52]],
      [[0.10, 0.30], [0.36, 0.44]],
      [[0.36, 0.30], [0.10, 0.44]],
    ],
  },
  '/': {
    advance: 0.42,
    strokes: [[[0.35, 0.14], [0.09, 0.80]]],
  },
  '(': {
    advance: 0.34,
    strokes: [[[0.26, 0.12], [0.12, 0.36], [0.12, 0.62], [0.26, 0.86]]],
  },
  ')': {
    advance: 0.34,
    strokes: [[[0.09, 0.12], [0.23, 0.36], [0.23, 0.62], [0.09, 0.86]]],
  },
  '.': {
    advance: 0.22,
    strokes: [[[0.10, 0.75], [0.13, 0.78]]],
  },
  ',': {
    advance: 0.24,
    strokes: [[[0.13, 0.74], [0.08, 0.88]]],
  },
  ':': {
    advance: 0.24,
    strokes: [
      [[0.12, 0.42], [0.12, 0.45]],
      [[0.12, 0.74], [0.12, 0.77]],
    ],
  },
  '?': {
    advance: 0.48,
    strokes: [
      [[0.10, 0.25], [0.22, 0.14], [0.38, 0.19], [0.37, 0.36], [0.24, 0.48], [0.24, 0.60]],
      [[0.24, 0.74], [0.24, 0.78]],
    ],
  },
  '!': {
    advance: 0.24,
    strokes: [
      [[0.12, 0.14], [0.12, 0.60]],
      [[0.12, 0.74], [0.12, 0.78]],
    ],
  },
  "'": {
    advance: 0.22,
    strokes: [[[0.12, 0.14], [0.09, 0.32]]],
  },
  '"': {
    advance: 0.34,
    strokes: [
      [[0.10, 0.14], [0.08, 0.31]],
      [[0.24, 0.14], [0.22, 0.31]],
    ],
  },
  '’': { advance: 0.22, strokes: [[[0.12, 0.14], [0.09, 0.32]]] },
  '‘': { advance: 0.22, strokes: [[[0.12, 0.14], [0.09, 0.32]]] },
  '“': { advance: 0.34, strokes: [[[0.10, 0.14], [0.08, 0.31]], [[0.24, 0.14], [0.22, 0.31]]] },
  '”': { advance: 0.34, strokes: [[[0.10, 0.14], [0.08, 0.31]], [[0.24, 0.14], [0.22, 0.31]]] },
  '_': { advance: 0.52, strokes: [[[0.04, 0.80], [0.48, 0.80]]] },
  '→': {
    advance: 0.68,
    strokes: [
      [[0.06, 0.48], [0.60, 0.48]],
      [[0.46, 0.34], [0.60, 0.48], [0.46, 0.62]],
    ],
  },
  'A': {
    advance: 0.60,
    strokes: [
      [[0.08, 0.78], [0.30, 0.14], [0.52, 0.78]],
      [[0.16, 0.54], [0.44, 0.54]],
    ],
  },
  'B': {
    advance: 0.56,
    strokes: [
      [[0.12, 0.78], [0.12, 0.14], [0.36, 0.15], [0.44, 0.28], [0.35, 0.43], [0.12, 0.44], [0.39, 0.46], [0.48, 0.61], [0.36, 0.77], [0.12, 0.78]],
    ],
  },
  'C': {
    advance: 0.54,
    strokes: [[[0.45, 0.23], [0.32, 0.14], [0.16, 0.20], [0.09, 0.46], [0.16, 0.71], [0.32, 0.78], [0.46, 0.69]]],
  },
  'D': {
    advance: 0.58,
    strokes: [[[0.12, 0.78], [0.12, 0.14], [0.34, 0.16], [0.49, 0.32], [0.49, 0.60], [0.34, 0.76], [0.12, 0.78]]],
  },
  'E': {
    advance: 0.50,
    strokes: [
      [[0.42, 0.15], [0.12, 0.15], [0.12, 0.77], [0.44, 0.77]],
      [[0.12, 0.45], [0.37, 0.45]],
    ],
  },
  'F': {
    advance: 0.48,
    strokes: [
      [[0.42, 0.15], [0.12, 0.15], [0.12, 0.78]],
      [[0.12, 0.45], [0.37, 0.45]],
    ],
  },
  'G': {
    advance: 0.58,
    strokes: [[[0.46, 0.23], [0.32, 0.14], [0.15, 0.22], [0.09, 0.47], [0.16, 0.72], [0.34, 0.78], [0.48, 0.67], [0.48, 0.49], [0.31, 0.49]]],
  },
  'H': {
    advance: 0.56,
    strokes: [
      [[0.12, 0.14], [0.12, 0.78]],
      [[0.44, 0.14], [0.44, 0.78]],
      [[0.12, 0.45], [0.44, 0.45]],
    ],
  },
  'I': {
    advance: 0.34,
    strokes: [
      [[0.17, 0.15], [0.17, 0.77]],
      [[0.08, 0.15], [0.26, 0.15]],
      [[0.08, 0.77], [0.26, 0.77]],
    ],
  },
  'J': {
    advance: 0.44,
    strokes: [[[0.34, 0.15], [0.34, 0.62], [0.24, 0.77], [0.11, 0.73], [0.08, 0.62]]],
  },
  'K': {
    advance: 0.54,
    strokes: [
      [[0.12, 0.14], [0.12, 0.78]],
      [[0.44, 0.15], [0.13, 0.48], [0.46, 0.78]],
    ],
  },
  'L': {
    advance: 0.46,
    strokes: [[[0.12, 0.14], [0.12, 0.77], [0.41, 0.77]]],
  },
  'M': {
    advance: 0.68,
    strokes: [[[0.10, 0.78], [0.14, 0.15], [0.34, 0.55], [0.54, 0.15], [0.58, 0.78]]],
  },
  'N': {
    advance: 0.58,
    strokes: [[[0.12, 0.78], [0.12, 0.15], [0.46, 0.77], [0.46, 0.15]]],
  },
  'O': {
    advance: 0.60,
    strokes: [[[0.30, 0.14], [0.13, 0.25], [0.09, 0.50], [0.17, 0.73], [0.35, 0.78], [0.50, 0.62], [0.49, 0.30], [0.30, 0.14]]],
  },
  'P': {
    advance: 0.52,
    strokes: [[[0.12, 0.78], [0.12, 0.15], [0.35, 0.15], [0.45, 0.27], [0.39, 0.43], [0.12, 0.45]]],
  },
  'Q': {
    advance: 0.60,
    strokes: [
      [[0.30, 0.14], [0.13, 0.25], [0.09, 0.50], [0.17, 0.73], [0.35, 0.78], [0.50, 0.62], [0.49, 0.30], [0.30, 0.14]],
      [[0.34, 0.60], [0.52, 0.84]],
    ],
  },
  'R': {
    advance: 0.54,
    strokes: [
      [[0.12, 0.78], [0.12, 0.15], [0.35, 0.15], [0.45, 0.27], [0.38, 0.43], [0.12, 0.45]],
      [[0.26, 0.45], [0.47, 0.78]],
    ],
  },
  'S': {
    advance: 0.52,
    strokes: [[[0.43, 0.21], [0.27, 0.14], [0.13, 0.22], [0.14, 0.37], [0.39, 0.49], [0.44, 0.66], [0.29, 0.78], [0.10, 0.71]]],
  },
  'T': {
    advance: 0.52,
    strokes: [
      [[0.06, 0.15], [0.46, 0.15]],
      [[0.26, 0.15], [0.26, 0.78]],
    ],
  },
  'U': {
    advance: 0.56,
    strokes: [[[0.12, 0.15], [0.12, 0.62], [0.24, 0.77], [0.38, 0.74], [0.45, 0.58], [0.45, 0.15]]],
  },
  'V': {
    advance: 0.54,
    strokes: [[[0.09, 0.15], [0.27, 0.78], [0.45, 0.15]]],
  },
  'W': {
    advance: 0.72,
    strokes: [[[0.08, 0.15], [0.21, 0.78], [0.36, 0.38], [0.51, 0.78], [0.64, 0.15]]],
  },
  'X': {
    advance: 0.52,
    strokes: [
      [[0.10, 0.15], [0.43, 0.78]],
      [[0.43, 0.15], [0.10, 0.78]],
    ],
  },
  'Y': {
    advance: 0.52,
    strokes: [
      [[0.09, 0.15], [0.26, 0.48], [0.43, 0.15]],
      [[0.26, 0.48], [0.26, 0.78]],
    ],
  },
  'Z': {
    advance: 0.52,
    strokes: [[[0.09, 0.16], [0.43, 0.16], [0.09, 0.77], [0.44, 0.77]]],
  },
  'a': {
    advance: 0.48,
    strokes: [[[0.38, 0.46], [0.25, 0.39], [0.11, 0.46], [0.09, 0.66], [0.21, 0.77], [0.36, 0.67], [0.38, 0.44], [0.40, 0.77]]],
  },
  'b': {
    advance: 0.48,
    strokes: [[[0.12, 0.14], [0.12, 0.77], [0.30, 0.76], [0.40, 0.62], [0.37, 0.44], [0.22, 0.41], [0.12, 0.52]]],
  },
  'c': {
    advance: 0.42,
    strokes: [[[0.36, 0.46], [0.24, 0.39], [0.11, 0.46], [0.09, 0.66], [0.21, 0.77], [0.36, 0.72]]],
  },
  'd': {
    advance: 0.48,
    strokes: [[[0.37, 0.47], [0.24, 0.39], [0.10, 0.48], [0.10, 0.69], [0.24, 0.77], [0.38, 0.64], [0.38, 0.14], [0.39, 0.77]]],
  },
  'e': {
    advance: 0.46,
    strokes: [[[0.11, 0.58], [0.37, 0.55], [0.34, 0.42], [0.20, 0.39], [0.10, 0.52], [0.14, 0.71], [0.30, 0.77], [0.40, 0.70]]],
  },
  'f': {
    advance: 0.36,
    strokes: [
      [[0.31, 0.17], [0.20, 0.13], [0.15, 0.27], [0.15, 0.78]],
      [[0.07, 0.42], [0.29, 0.42]],
    ],
  },
  'g': {
    advance: 0.48,
    strokes: [[[0.38, 0.45], [0.24, 0.39], [0.11, 0.47], [0.11, 0.67], [0.25, 0.75], [0.38, 0.63], [0.38, 0.42], [0.38, 0.87], [0.26, 0.96], [0.12, 0.91]]],
  },
  'h': {
    advance: 0.48,
    strokes: [[[0.12, 0.14], [0.12, 0.77], [0.18, 0.49], [0.31, 0.41], [0.39, 0.50], [0.39, 0.77]]],
  },
  'i': {
    advance: 0.24,
    strokes: [
      [[0.12, 0.41], [0.12, 0.77]],
      [[0.12, 0.22], [0.13, 0.25]],
    ],
  },
  'j': {
    advance: 0.28,
    strokes: [
      [[0.19, 0.41], [0.19, 0.86], [0.10, 0.95], [0.04, 0.90]],
      [[0.19, 0.22], [0.20, 0.25]],
    ],
  },
  'k': {
    advance: 0.46,
    strokes: [
      [[0.12, 0.14], [0.12, 0.78]],
      [[0.36, 0.41], [0.14, 0.58], [0.38, 0.78]],
    ],
  },
  'l': {
    advance: 0.24,
    strokes: [[[0.12, 0.14], [0.12, 0.73], [0.18, 0.78]]],
  },
  'm': {
    advance: 0.64,
    strokes: [[[0.10, 0.41], [0.10, 0.77], [0.16, 0.46], [0.28, 0.41], [0.34, 0.51], [0.34, 0.77], [0.41, 0.46], [0.51, 0.41], [0.56, 0.52], [0.56, 0.77]]],
  },
  'n': {
    advance: 0.48,
    strokes: [[[0.11, 0.41], [0.11, 0.77], [0.18, 0.46], [0.31, 0.41], [0.39, 0.51], [0.39, 0.77]]],
  },
  'o': {
    advance: 0.48,
    strokes: [[[0.24, 0.40], [0.11, 0.48], [0.10, 0.68], [0.24, 0.77], [0.38, 0.67], [0.37, 0.46], [0.24, 0.40]]],
  },
  'p': {
    advance: 0.48,
    strokes: [[[0.12, 0.41], [0.12, 0.95], [0.12, 0.51], [0.26, 0.40], [0.39, 0.49], [0.37, 0.69], [0.23, 0.77], [0.12, 0.70]]],
  },
  'q': {
    advance: 0.48,
    strokes: [[[0.38, 0.46], [0.24, 0.40], [0.11, 0.49], [0.12, 0.69], [0.26, 0.76], [0.38, 0.63], [0.38, 0.41], [0.38, 0.95], [0.45, 0.87]]],
  },
  'r': {
    advance: 0.36,
    strokes: [[[0.11, 0.41], [0.11, 0.77], [0.15, 0.51], [0.27, 0.41], [0.33, 0.44]]],
  },
  's': {
    advance: 0.42,
    strokes: [[[0.34, 0.44], [0.22, 0.39], [0.11, 0.45], [0.15, 0.54], [0.33, 0.61], [0.34, 0.73], [0.21, 0.78], [0.09, 0.73]]],
  },
  't': {
    advance: 0.34,
    strokes: [
      [[0.16, 0.19], [0.16, 0.71], [0.25, 0.77], [0.30, 0.73]],
      [[0.06, 0.41], [0.28, 0.41]],
    ],
  },
  'u': {
    advance: 0.48,
    strokes: [[[0.11, 0.41], [0.11, 0.68], [0.22, 0.77], [0.35, 0.67], [0.38, 0.41], [0.39, 0.77]]],
  },
  'v': {
    advance: 0.44,
    strokes: [[[0.09, 0.41], [0.22, 0.77], [0.36, 0.41]]],
  },
  'w': {
    advance: 0.60,
    strokes: [[[0.08, 0.41], [0.18, 0.77], [0.30, 0.47], [0.42, 0.77], [0.53, 0.41]]],
  },
  'x': {
    advance: 0.44,
    strokes: [
      [[0.10, 0.42], [0.36, 0.76]],
      [[0.36, 0.42], [0.10, 0.76]],
    ],
  },
  'y': {
    advance: 0.46,
    strokes: [[[0.10, 0.41], [0.23, 0.74], [0.37, 0.41], [0.22, 0.89], [0.10, 0.96]]],
  },
  'z': {
    advance: 0.44,
    strokes: [[[0.09, 0.42], [0.36, 0.42], [0.09, 0.76], [0.37, 0.76]]],
  },
};

export interface CompiledVectorPath {
  id: string;
  d: string;
  color: 'ink' | 'indigo' | 'coral' | 'emerald' | 'amber';
  strokeWidth: number;
  length: number;
  points: Array<{ x: number; y: number }>;
  textFallback?: { x: number; y: number; text: string; size: number };
}

function polylineLength(pts: Array<{ x: number; y: number }>): number {
  let len = 0;
  for (let i = 1; i < pts.length; i += 1) {
    const dx = pts[i].x - pts[i - 1].x;
    const dy = pts[i].y - pts[i - 1].y;
    len += Math.hypot(dx, dy);
  }
  return Math.max(1, len);
}

function smoothQuadraticPath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} l 1 1`;
  if (pts.length === 2) {
    return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`;
  }
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

export function samplePointAlongPoints(
  pts: Array<{ x: number; y: number }>,
  progress: number
): { x: number; y: number } {
  if (pts.length === 0) return { x: 100, y: 120 };
  if (pts.length === 1) return pts[0];
  const t = Math.max(0, Math.min(1, progress));
  const total = polylineLength(pts);
  let target = total * t;
  for (let i = 1; i < pts.length; i += 1) {
    const segLen = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (target <= segLen || i === pts.length - 1) {
      const localT = segLen > 0 ? Math.max(0, Math.min(1, target / segLen)) : 1;
      return {
        x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * localT,
        y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * localT,
      };
    }
    target -= segLen;
  }
  return pts[pts.length - 1];
}

export function hasNonAsciiDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

/**
 * Compiles a string into word-wrapped, organic handwritten Bezier stroke paths
 * using proportional glyphs (A-Z, a-z, 0-9, math/punctuation). Falls back cleanly
 * for Devanagari scripts so ligature clusters stay intact.
 */
export function measureHandwritingWidth(text: string, scalePx = 56): number {
  if (!text) return 0;
  if (hasNonAsciiDevanagari(text)) {
    return Math.max(32, text.length * scalePx * 0.45);
  }
  return Array.from(text).reduce((acc, ch) => {
    const def = HANDWRITING_GLYPHS[ch] ?? HANDWRITING_GLYPHS[ch.toUpperCase()] ?? { advance: 0.44, strokes: [] };
    return acc + def.advance * scalePx;
  }, 0);
}

export interface WrappedTokenBox {
  word: string;
  x: number;
  y: number;
  width: number;
}

export function layoutSentenceTokens(
  words: string[],
  startX: number,
  startY: number,
  scalePx = 54,
  maxX = 910
): { boxes: WrappedTokenBox[]; endY: number } {
  const spaceW = (HANDWRITING_GLYPHS[' ']?.advance ?? 0.34) * scalePx;
  let curX = startX;
  let curY = startY;
  const boxes: WrappedTokenBox[] = [];

  words.forEach((word, idx) => {
    const width = Math.max(24, measureHandwritingWidth(word, scalePx));
    if (curX > startX && curX + width > maxX) {
      curX = startX;
      curY += scalePx * 1.18;
    }
    boxes.push({ word, x: curX, y: curY, width });
    curX += width + (idx < words.length - 1 ? spaceW : 0);
  });

  return { boxes, endY: curY };
}

export function compileHandwritingString(params: {
  idPrefix: string;
  text: string;
  x: number;
  y: number;
  scalePx?: number;
  maxX?: number;
  color: 'ink' | 'indigo' | 'coral' | 'emerald' | 'amber';
  strokeWidth?: number;
}): { paths: CompiledVectorPath[]; endX: number; endY: number } {
  const scale = params.scalePx ?? 52;
  const maxX = params.maxX ?? 940;
  const sw = params.strokeWidth ?? Math.max(2.6, scale * 0.068);
  const paths: CompiledVectorPath[] = [];

  if (hasNonAsciiDevanagari(params.text)) {
    const approxW = Math.min(maxX - params.x, params.text.length * scale * 0.45);
    const pts = [
      { x: params.x, y: params.y + scale * 0.55 },
      { x: params.x + approxW, y: params.y + scale * 0.55 },
    ];
    paths.push({
      id: `${params.idPrefix}_dev`,
      d: smoothQuadraticPath(pts),
      color: params.color,
      strokeWidth: 0,
      length: Math.max(40, approxW),
      points: pts,
      textFallback: {
        x: params.x,
        y: params.y + scale * 0.72,
        text: params.text,
        size: scale * 0.62,
      },
    });
    return { paths, endX: params.x + approxW, endY: params.y };
  }

  const words = params.text.split(' ');
  let curX = params.x;
  let curY = params.y;
  const topY = curY - scale * 0.72; // convert baseline-ish input y to top box

  let lineTop = topY;

  const measureWord = (w: string) =>
    Array.from(w).reduce((acc, ch) => {
      const def = HANDWRITING_GLYPHS[ch] ?? HANDWRITING_GLYPHS[ch.toUpperCase()] ?? { advance: 0.44, strokes: [] };
      return acc + def.advance * scale;
    }, 0);

  words.forEach((word, wIdx) => {
    const ww = measureWord(word);
    if (curX > params.x && curX + ww > maxX) {
      curX = params.x;
      lineTop += scale * 1.18;
      curY += scale * 1.18;
    }

    Array.from(word).forEach((ch, cIdx) => {
      const def = HANDWRITING_GLYPHS[ch] ?? HANDWRITING_GLYPHS[ch.toUpperCase()];
      if (!def) {
        curX += 0.36 * scale;
        return;
      }
      def.strokes.forEach((rawStroke, sIdx) => {
        const pts = rawStroke.map(([gx, gy]) => ({
          // Slight natural slant (~4 deg) for organic handwriting
          x: curX + gx * scale + (0.78 - gy) * scale * 0.06,
          y: lineTop + gy * scale,
        }));
        paths.push({
          id: `${params.idPrefix}_w${wIdx}_c${cIdx}_s${sIdx}`,
          d: smoothQuadraticPath(pts),
          color: params.color,
          strokeWidth: sw,
          length: polylineLength(pts),
          points: pts,
        });
      });
      curX += def.advance * scale;
    });

    if (wIdx < words.length - 1) {
      curX += HANDWRITING_GLYPHS[' '].advance * scale;
    }
  });

  return { paths, endX: curX, endY: lineTop + scale * 0.72 };
}

/**
 * Hand-drawn oval circle with slight authentic start/end overlap like real marker ink.
 */
export function buildHandCirclePath(
  id: string,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: 'ink' | 'indigo' | 'coral' | 'emerald' | 'amber',
  strokeWidth = 4.6
): CompiledVectorPath {
  const pts: Array<{ x: number; y: number }> = [];
  const steps = 26;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const ang = -Math.PI * 0.42 + t * Math.PI * 2.10;
    const wobble = 1 + Math.sin(t * Math.PI * 4) * 0.02;
    pts.push({
      x: cx + rx * wobble * Math.cos(ang),
      y: cy + ry * wobble * Math.sin(ang),
    });
  }
  return {
    id,
    d: smoothQuadraticPath(pts),
    color,
    strokeWidth,
    length: polylineLength(pts),
    points: pts,
  };
}

/**
 * Gentle organic hand-drawn underline / strike / arrow / freehand diagram generator.
 */
export function buildHandLineOrArrow(
  id: string,
  kind: 'underline' | 'strike' | 'arrow',
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: 'ink' | 'indigo' | 'coral' | 'emerald' | 'amber',
  strokeWidth = 4.6
): CompiledVectorPath[] {
  const midX = (x1 + x2) / 2;
  const arcOffset = kind === 'arrow' ? -32 : kind === 'underline' ? 5 : -3;
  const midY = (y1 + y2) / 2 + arcOffset;
  const mainPts = [
    { x: x1, y: y1 },
    { x: (x1 + midX) / 2, y: (y1 + midY) / 2 },
    { x: midX, y: midY },
    { x: (midX + x2) / 2, y: (midY + y2) / 2 },
    { x: x2, y: y2 },
  ];
  const out: CompiledVectorPath[] = [
    {
      id,
      d: smoothQuadraticPath(mainPts),
      color,
      strokeWidth,
      length: polylineLength(mainPts),
      points: mainPts,
    },
  ];
  if (kind === 'arrow') {
    const angle = Math.atan2(y2 - midY, x2 - midX);
    const headLen = 18;
    const h1 = { x: x2 - headLen * Math.cos(angle - 0.45), y: y2 - headLen * Math.sin(angle - 0.45) };
    const h2 = { x: x2 - headLen * Math.cos(angle + 0.45), y: y2 - headLen * Math.sin(angle + 0.45) };
    const headPts = [h1, { x: x2, y: y2 }, h2];
    out.push({
      id: `${id}_head`,
      d: smoothQuadraticPath(headPts),
      color,
      strokeWidth,
      length: polylineLength(headPts),
      points: headPts,
    });
  }
  return out;
}

/**
 * Built-in crisp multi-stroke vector illustrations drawn live by the marker pen.
 */
export function buildDiagramStrokes(
  idPrefix: string,
  diagramKey: string,
  cx: number,
  cy: number,
  size = 110
): CompiledVectorPath[] {
  const s = size;
  const half = s / 2;
  const make = (
    suffix: string,
    normPts: Array<[number, number]>,
    color: 'ink' | 'indigo' | 'coral' | 'emerald' | 'amber',
    sw = 4.2
  ): CompiledVectorPath => {
    const pts = normPts.map(([nx, ny]) => ({
      x: cx - half + nx * s,
      y: cy - half + ny * s,
    }));
    return {
      id: `${idPrefix}_${suffix}`,
      d: smoothQuadraticPath(pts),
      color,
      strokeWidth: sw,
      length: polylineLength(pts),
      points: pts,
    };
  };

  const normalizedKey = diagramKey.toLowerCase().trim().replace(/[\s-]+/g, '_');
  const aliasMap: Record<string, string> = {
    water: 'water_cycle',
    hydrologic_cycle: 'water_cycle',
    rain_cycle: 'water_cycle',
    rain: 'cloud',
    home: 'house',
    ghar: 'house',
    plant: 'tree',
    ped: 'tree',
    globe: 'earth',
    world: 'earth',
    planet: 'earth',
    time: 'clock',
    tense_timeline: 'timeline',
    tense: 'timeline',
    tenses: 'timeline',
    science: 'atom',
    physics: 'atom',
    chemistry: 'atom',
    math: 'triangle',
    geometry: 'triangle',
    chart: 'bar_chart',
    graph: 'bar_chart',
    envelope: 'message',
    mail: 'message',
    idea: 'lightbulb',
    bulb: 'lightbulb',
    mind: 'brain',
    love: 'heart',
    dil: 'heart',
    rose: 'flower',
    kitab: 'book',
  };
  const resolvedKey = aliasMap[normalizedKey] || normalizedKey;

  switch (resolvedKey) {
    case 'teacher':
      return [
        make('head', [[0.5, 0.14], [0.34, 0.22], [0.35, 0.40], [0.5, 0.46], [0.65, 0.40], [0.66, 0.22], [0.5, 0.14]], 'ink'),
        make('glasses', [[0.38, 0.28], [0.48, 0.28], [0.52, 0.28], [0.62, 0.28]], 'indigo', 3.4),
        make('shoulders', [[0.18, 0.86], [0.24, 0.58], [0.50, 0.52], [0.76, 0.58], [0.82, 0.86]], 'amber'),
        make('book', [[0.30, 0.72], [0.50, 0.68], [0.70, 0.72], [0.70, 0.90], [0.50, 0.86], [0.30, 0.90], [0.30, 0.72]], 'emerald', 3.8),
      ];
    case 'student':
      return [
        make('head', [[0.5, 0.16], [0.35, 0.24], [0.36, 0.41], [0.5, 0.47], [0.64, 0.41], [0.65, 0.24], [0.5, 0.16]], 'ink'),
        make('body', [[0.22, 0.86], [0.28, 0.58], [0.50, 0.53], [0.72, 0.58], [0.78, 0.86]], 'indigo'),
        make('bag1', [[0.34, 0.56], [0.34, 0.86]], 'emerald', 3.6),
        make('bag2', [[0.66, 0.56], [0.66, 0.86]], 'emerald', 3.6),
      ];
    case 'ball':
      return [
        make('orb', [[0.5, 0.15], [0.22, 0.27], [0.16, 0.55], [0.34, 0.82], [0.66, 0.82], [0.84, 0.55], [0.78, 0.27], [0.5, 0.15]], 'coral'),
        make('seam1', [[0.28, 0.42], [0.50, 0.54], [0.72, 0.42]], 'ink', 3.2),
        make('seam2', [[0.50, 0.54], [0.50, 0.82]], 'ink', 3.2),
      ];
    case 'lightbulb':
      return [
        make('bulb', [[0.36, 0.60], [0.24, 0.40], [0.34, 0.18], [0.50, 0.14], [0.66, 0.18], [0.76, 0.40], [0.64, 0.60], [0.36, 0.60]], 'amber'),
        make('base', [[0.40, 0.72], [0.60, 0.72]], 'ink'),
        make('rays1', [[0.14, 0.34], [0.22, 0.38]], 'amber', 3.2),
        make('rays2', [[0.86, 0.34], [0.78, 0.38]], 'amber', 3.2),
        make('rays3', [[0.50, 0.04], [0.50, 0.11]], 'amber', 3.2),
      ];
    case 'calendar':
      return [
        make('box', [[0.18, 0.24], [0.82, 0.24], [0.82, 0.84], [0.18, 0.84], [0.18, 0.24]], 'coral'),
        make('top', [[0.18, 0.40], [0.82, 0.40]], 'ink'),
        make('line', [[0.32, 0.62], [0.68, 0.62]], 'emerald'),
      ];
    case 'clock':
      return [
        make('rim', [[0.50, 0.12], [0.22, 0.24], [0.12, 0.50], [0.22, 0.76], [0.50, 0.88], [0.78, 0.76], [0.88, 0.50], [0.78, 0.24], [0.50, 0.12]], 'indigo'),
        make('hands', [[0.50, 0.26], [0.50, 0.50], [0.70, 0.50]], 'coral'),
      ];
    case 'book':
      return [
        make('left_page', [[0.12, 0.24], [0.48, 0.28], [0.48, 0.82], [0.12, 0.78], [0.12, 0.24]], 'indigo'),
        make('right_page', [[0.88, 0.24], [0.52, 0.28], [0.52, 0.82], [0.88, 0.78], [0.88, 0.24]], 'indigo'),
        make('lines1', [[0.20, 0.42], [0.40, 0.44]], 'ink', 2.8),
        make('lines2', [[0.60, 0.44], [0.80, 0.42]], 'ink', 2.8),
      ];
    case 'house':
      return [
        make('roof', [[0.12, 0.48], [0.50, 0.14], [0.88, 0.48]], 'coral'),
        make('walls', [[0.20, 0.48], [0.20, 0.88], [0.80, 0.88], [0.80, 0.48]], 'ink'),
        make('door', [[0.42, 0.88], [0.42, 0.60], [0.58, 0.60], [0.58, 0.88]], 'indigo'),
        make('win', [[0.26, 0.58], [0.36, 0.58], [0.36, 0.70], [0.26, 0.70], [0.26, 0.58]], 'emerald', 3.0),
      ];
    case 'tree':
      return [
        make('trunk', [[0.44, 0.90], [0.46, 0.54], [0.54, 0.54], [0.56, 0.90]], 'amber'),
        make('canopy', [[0.50, 0.12], [0.22, 0.26], [0.18, 0.48], [0.36, 0.58], [0.64, 0.58], [0.82, 0.48], [0.78, 0.26], [0.50, 0.12]], 'emerald'),
      ];
    case 'sun':
      return [
        make('core', [[0.50, 0.28], [0.34, 0.36], [0.28, 0.50], [0.36, 0.66], [0.50, 0.72], [0.66, 0.64], [0.72, 0.50], [0.64, 0.34], [0.50, 0.28]], 'amber'),
        make('r1', [[0.50, 0.08], [0.50, 0.20]], 'coral', 3.4),
        make('r2', [[0.50, 0.80], [0.50, 0.92]], 'coral', 3.4),
        make('r3', [[0.08, 0.50], [0.20, 0.50]], 'coral', 3.4),
        make('r4', [[0.80, 0.50], [0.92, 0.50]], 'coral', 3.4),
        make('r5', [[0.20, 0.20], [0.29, 0.29]], 'amber', 3.2),
        make('r6', [[0.80, 0.20], [0.71, 0.29]], 'amber', 3.2),
      ];
    case 'cloud':
      return [
        make('puff', [[0.24, 0.66], [0.14, 0.58], [0.18, 0.42], [0.34, 0.36], [0.46, 0.24], [0.64, 0.28], [0.76, 0.42], [0.86, 0.54], [0.78, 0.66], [0.24, 0.66]], 'indigo'),
        make('drop1', [[0.34, 0.74], [0.30, 0.86]], 'indigo', 3.2),
        make('drop2', [[0.50, 0.74], [0.46, 0.86]], 'indigo', 3.2),
        make('drop3', [[0.66, 0.74], [0.62, 0.86]], 'indigo', 3.2),
      ];
    case 'water_cycle':
      return [
        make('sun', [[0.18, 0.16], [0.11, 0.22], [0.14, 0.32], [0.24, 0.32], [0.27, 0.22], [0.18, 0.16]], 'amber'),
        make('cloud', [[0.52, 0.28], [0.42, 0.22], [0.48, 0.12], [0.64, 0.12], [0.74, 0.20], [0.70, 0.28], [0.52, 0.28]], 'indigo'),
        make('rain1', [[0.54, 0.34], [0.51, 0.52]], 'indigo', 3.0),
        make('rain2', [[0.64, 0.34], [0.61, 0.52]], 'indigo', 3.0),
        make('sea', [[0.10, 0.80], [0.30, 0.74], [0.50, 0.82], [0.70, 0.74], [0.90, 0.80]], 'emerald'),
        make('evap1', [[0.26, 0.70], [0.24, 0.54], [0.28, 0.40]], 'coral', 3.2),
        make('evap2', [[0.23, 0.46], [0.28, 0.40], [0.33, 0.46]], 'coral', 3.2),
      ];
    case 'earth':
      return [
        make('globe', [[0.50, 0.12], [0.20, 0.24], [0.12, 0.50], [0.22, 0.78], [0.50, 0.88], [0.78, 0.76], [0.88, 0.50], [0.78, 0.22], [0.50, 0.12]], 'indigo'),
        make('cont1', [[0.32, 0.30], [0.46, 0.36], [0.44, 0.56], [0.28, 0.54], [0.32, 0.30]], 'emerald', 3.4),
        make('cont2', [[0.60, 0.44], [0.74, 0.48], [0.68, 0.68], [0.56, 0.62], [0.60, 0.44]], 'emerald', 3.4),
      ];
    case 'heart':
      return [
        make('heart', [[0.50, 0.32], [0.36, 0.18], [0.18, 0.26], [0.18, 0.48], [0.50, 0.84], [0.82, 0.48], [0.82, 0.26], [0.64, 0.18], [0.50, 0.32]], 'coral'),
      ];
    case 'atom':
      return [
        make('orb1', [[0.14, 0.50], [0.32, 0.32], [0.68, 0.32], [0.86, 0.50], [0.68, 0.68], [0.32, 0.68], [0.14, 0.50]], 'indigo', 3.2),
        make('orb2', [[0.50, 0.14], [0.68, 0.32], [0.68, 0.68], [0.50, 0.86], [0.32, 0.68], [0.32, 0.32], [0.50, 0.14]], 'emerald', 3.2),
        make('nucleus', [[0.46, 0.48], [0.54, 0.48], [0.50, 0.54], [0.46, 0.48]], 'coral', 5.0),
      ];
    case 'triangle':
      return [
        make('tri', [[0.16, 0.82], [0.50, 0.16], [0.84, 0.82], [0.16, 0.82]], 'indigo'),
        make('right_angle', [[0.45, 0.82], [0.45, 0.72], [0.55, 0.72]], 'coral', 3.0),
      ];
    case 'bar_chart':
      return [
        make('axes', [[0.14, 0.16], [0.14, 0.84], [0.88, 0.84]], 'ink'),
        make('b1', [[0.24, 0.84], [0.24, 0.56], [0.36, 0.56], [0.36, 0.84]], 'indigo'),
        make('b2', [[0.44, 0.84], [0.44, 0.34], [0.56, 0.34], [0.56, 0.84]], 'emerald'),
        make('b3', [[0.64, 0.84], [0.64, 0.22], [0.76, 0.22], [0.76, 0.84]], 'coral'),
      ];
    case 'timeline':
      return [
        make('axis', [[0.08, 0.52], [0.92, 0.52]], 'ink'),
        make('head', [[0.82, 0.42], [0.92, 0.52], [0.82, 0.62]], 'ink'),
        make('past', [[0.22, 0.38], [0.22, 0.66]], 'coral'),
        make('now', [[0.50, 0.34], [0.50, 0.70]], 'emerald'),
        make('fut', [[0.76, 0.38], [0.76, 0.66]], 'indigo'),
      ];
    case 'flower':
      return [
        make('stem', [[0.50, 0.52], [0.50, 0.90]], 'emerald'),
        make('petals', [[0.50, 0.16], [0.66, 0.26], [0.68, 0.44], [0.50, 0.54], [0.32, 0.44], [0.34, 0.26], [0.50, 0.16]], 'coral'),
        make('center', [[0.46, 0.34], [0.54, 0.34], [0.50, 0.40], [0.46, 0.34]], 'amber', 5.0),
      ];
    case 'star':
      return [
        make('star', [[0.50, 0.12], [0.61, 0.38], [0.88, 0.40], [0.67, 0.58], [0.74, 0.86], [0.50, 0.70], [0.26, 0.86], [0.33, 0.58], [0.12, 0.40], [0.39, 0.38], [0.50, 0.12]], 'amber'),
      ];
    case 'brain':
      return [
        make('left', [[0.50, 0.20], [0.28, 0.22], [0.16, 0.44], [0.22, 0.72], [0.46, 0.76], [0.50, 0.20]], 'indigo'),
        make('right', [[0.50, 0.20], [0.72, 0.22], [0.84, 0.44], [0.78, 0.72], [0.54, 0.76]], 'coral'),
      ];
    case 'message':
      return [
        make('env', [[0.14, 0.26], [0.86, 0.26], [0.86, 0.76], [0.14, 0.76], [0.14, 0.26]], 'indigo'),
        make('flap', [[0.14, 0.26], [0.50, 0.54], [0.86, 0.26]], 'coral'),
      ];
    case 'phone':
      return [
        make('body', [[0.30, 0.14], [0.70, 0.14], [0.70, 0.86], [0.30, 0.86], [0.30, 0.14]], 'indigo'),
        make('screen', [[0.36, 0.24], [0.64, 0.24], [0.64, 0.72], [0.36, 0.72], [0.36, 0.24]], 'emerald', 2.8),
      ];
    default:
      return [
        make('box', [[0.14, 0.22], [0.86, 0.22], [0.86, 0.72], [0.54, 0.72], [0.36, 0.88], [0.36, 0.72], [0.14, 0.72], [0.14, 0.22]], 'indigo'),
      ];
  }
}
