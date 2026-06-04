import React from 'react';

// Standard Code 39 encoder patterns
// '1' indicates a wide element, '0' indicates a narrow element.
// Each value has 9 elements: alternating bar (black) and space (white) starting with a bar.
const CODE39_PATTERNS: Record<string, string> = {
  '0': '000110100', '1': '100100001', '2': '001100001', '3': '101100000',
  '4': '000110001', '5': '100110000', '6': '001110000', '7': '000100101',
  '8': '100100100', '9': '001100100', 'A': '100001001', 'B': '001001001',
  'C': '101001000', 'D': '000011001', 'E': '100011000', 'F': '001011000',
  'G': '000001101', 'H': '100001100', 'I': '001001100', 'J': '000011100',
  'K': '100000011', 'L': '001000011', 'M': '101000010', 'N': '000010011',
  'O': '100010010', 'P': '001010010', 'Q': '000000111', 'R': '100000110',
  'S': '001000110', 'T': '000010110', 'U': '110000001', 'V': '011000001',
  'W': '111000000', 'X': '010010001', 'Y': '110010000', 'Z': '011010000',
  '-': '010000101', '.': '110000100', ' ': '011000100', '*': '010010100',
  '$': '010101000', '/': '010100010', '+': '010001010', '%': '000101010'
};

interface BarcodeSVGProps {
  value: string;
  width?: number; // basic scale factor
  height?: number; // barcode line height
  showText?: boolean;
}

export default function BarcodeSVG({
  value,
  width = 1.3,
  height = 50,
  showText = true
}: BarcodeSVGProps) {
  // Sanitize value for Code 39
  // Code 39 supports uppercase letters, numbers, and selected special characters
  const rawText = value.toUpperCase();
  let sanitized = '';
  for (let i = 0; i < rawText.length; i++) {
    const char = rawText[i];
    if (CODE39_PATTERNS[char]) {
      sanitized += char;
    } else {
      sanitized += ' '; // default unsupported to space
    }
  }

  // Ensure start & stop character '*' are appended
  if (!sanitized.startsWith('*')) sanitized = '*' + sanitized;
  if (!sanitized.endsWith('*')) sanitized = sanitized + '*';

  // Sizing definitions:
  // narrow bar width = 1, wide bar width = 3
  const narrowWidth = 1;
  const wideWidth = 3;
  const interCharacterGap = 1; // 1 unit narrow space between characters

  // Generate bar elements
  const rects: React.JSX.Element[] = [];
  let currentX = 0;

  for (let c = 0; c < sanitized.length; c++) {
    const char = sanitized[c];
    const pattern = CODE39_PATTERNS[char] || CODE39_PATTERNS[' '];

    // Read the 9 bits alternate bar/space code
    for (let i = 0; i < 9; i++) {
      const isBar = i % 2 === 0;
      const isWide = pattern[i] === '1';
      const w = isWide ? wideWidth : narrowWidth;

      if (isBar) {
        rects.push(
          <rect
            key={`bar-${c}-${i}`}
            x={currentX}
            y={0}
            width={w}
            height={height}
            fill="#000000"
          />
        );
      }
      currentX += w;
    }

    // Append inter-character gap space after each element except last
    currentX += interCharacterGap;
  }

  const finalSvgWidth = currentX * width;

  return (
    <div className="flex flex-col items-center select-none" style={{ direction: 'ltr' }}>
      <svg
        viewBox={`0 0 ${currentX} ${height}`}
        width={finalSvgWidth}
        height={height}
        className="block"
      >
        <g>{rects}</g>
      </svg>
      {showText && (
        <span className="text-[11px] font-mono font-bold tracking-[0.25em] text-slate-800 mt-1 uppercase text-center block">
          {value}
        </span>
      )}
    </div>
  );
}
