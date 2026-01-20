/**
 * Hamming (7,4) Code Implementation
 *
 * This implements a systematic (7,4) Hamming code:
 * - 4 data bits (d1, d2, d3, d4) at positions 3, 5, 6, 7
 * - 3 parity bits (p1, p2, p3) at positions 1, 2, 4
 *
 * Codeword format: [d1, d2, d3, d4, p1, p2, p3]
 * (Systematic form: data bits first, then parity bits)
 */

import { vectorMatrixMultiplyGF2, matrixVectorMultiplyGF2, binaryToDecimal } from './binary';

/**
 * Generator matrix G for (7,4) Hamming code (systematic form)
 * Each row corresponds to a data bit
 * Columns: [d1, d2, d3, d4, p1, p2, p3]
 *
 * The parity equations are:
 * p1 = d1 + d2 + d4 (covers positions 1,3,5,7)
 * p2 = d1 + d3 + d4 (covers positions 2,3,6,7)
 * p3 = d2 + d3 + d4 (covers positions 4,5,6,7)
 */
export const G: number[][] = [
  [1, 0, 0, 0, 1, 1, 0],  // d1: contributes to p1, p2
  [0, 1, 0, 0, 1, 0, 1],  // d2: contributes to p1, p3
  [0, 0, 1, 0, 0, 1, 1],  // d3: contributes to p2, p3
  [0, 0, 0, 1, 1, 1, 1],  // d4: contributes to p1, p2, p3
];

/**
 * Parity check matrix H for (7,4) Hamming code
 * H * c^T = 0 for valid codewords
 *
 * Rows check:
 * Row 1: d1 + d2 + d4 + p1 = 0
 * Row 2: d1 + d3 + d4 + p2 = 0
 * Row 3: d2 + d3 + d4 + p3 = 0
 */
export const H: number[][] = [
  [1, 1, 0, 1, 1, 0, 0],  // Check for p1
  [1, 0, 1, 1, 0, 1, 0],  // Check for p2
  [0, 1, 1, 1, 0, 0, 1],  // Check for p3
];

/**
 * Syndrome to error position mapping
 * Syndrome [s1, s2, s3] as decimal -> error position (1-indexed)
 * Position 0 means no error
 *
 * Derived from H matrix columns:
 * - Position 1 (d1): H col [1,1,0] = 6
 * - Position 2 (d2): H col [1,0,1] = 5
 * - Position 3 (d3): H col [0,1,1] = 3
 * - Position 4 (d4): H col [1,1,1] = 7
 * - Position 5 (p1): H col [1,0,0] = 4
 * - Position 6 (p2): H col [0,1,0] = 2
 * - Position 7 (p3): H col [0,0,1] = 1
 */
export const SYNDROME_TABLE: Record<number, number> = {
  0: 0,   // No error
  1: 7,   // Error at position 7 (p3) - syndrome [0,0,1]
  2: 6,   // Error at position 6 (p2) - syndrome [0,1,0]
  3: 3,   // Error at position 3 (d3) - syndrome [0,1,1]
  4: 5,   // Error at position 5 (p1) - syndrome [1,0,0]
  5: 2,   // Error at position 2 (d2) - syndrome [1,0,1]
  6: 1,   // Error at position 1 (d1) - syndrome [1,1,0]
  7: 4,   // Error at position 4 (d4) - syndrome [1,1,1]
};

// Reverse mapping: position -> syndrome decimal
export const POSITION_TO_SYNDROME: Record<number, number> = {
  0: 0,
  1: 6,   // d1 -> [1,1,0] = 6
  2: 5,   // d2 -> [1,0,1] = 5
  3: 3,   // d3 -> [0,1,1] = 3
  4: 7,   // d4 -> [1,1,1] = 7
  5: 4,   // p1 -> [1,0,0] = 4
  6: 2,   // p2 -> [0,1,0] = 2
  7: 1,   // p3 -> [0,0,1] = 1
};

/**
 * Encode a 4-bit message using the (7,4) Hamming code
 * @param message 4-bit binary array [d1, d2, d3, d4]
 * @returns 7-bit codeword [d1, d2, d3, d4, p1, p2, p3]
 */
export function encode(message: number[]): number[] {
  if (message.length !== 4) {
    throw new Error('Message must be exactly 4 bits');
  }
  return vectorMatrixMultiplyGF2(message, G);
}

/**
 * Calculate syndrome from received word
 * @param received 7-bit received word (possibly corrupted)
 * @returns 3-bit syndrome [s1, s2, s3]
 */
export function calculateSyndrome(received: number[]): number[] {
  if (received.length !== 7) {
    throw new Error('Received word must be exactly 7 bits');
  }
  return matrixVectorMultiplyGF2(H, received);
}

/**
 * Convert syndrome to error position
 * @param syndrome 3-bit syndrome
 * @returns Error position (0 = no error, 1-7 = error at that position)
 */
export function syndromeToPosition(syndrome: number[]): number {
  const syndromeValue = binaryToDecimal(syndrome);
  return SYNDROME_TABLE[syndromeValue] ?? 0;
}

/**
 * Decode a received word, correcting single-bit errors
 * @param received 7-bit received word
 * @returns Object containing corrected codeword, error position, and decoded message
 */
export function decode(received: number[]): {
  syndrome: number[];
  errorPosition: number;
  corrected: number[];
  decoded: number[];
  hasError: boolean;
} {
  const syndrome = calculateSyndrome(received);
  const errorPosition = syndromeToPosition(syndrome);

  // Create corrected codeword
  const corrected = [...received];
  const hasError = errorPosition > 0;

  if (hasError) {
    // Flip the bit at error position (convert to 0-indexed)
    corrected[errorPosition - 1] = corrected[errorPosition - 1] === 0 ? 1 : 0;
  }

  // Extract data bits (first 4 bits in systematic form)
  const decoded = corrected.slice(0, 4);

  return {
    syndrome,
    errorPosition,
    corrected,
    decoded,
    hasError,
  };
}

/**
 * Get description of bit position
 */
export function getBitLabel(position: number): string {
  if (position <= 4) {
    return `d${position}`;
  }
  return `p${position - 4}`;
}

/**
 * Check if position is a parity bit
 */
export function isParityBit(position: number): boolean {
  return position > 4;
}

/**
 * Get all valid codewords (for verification)
 */
export function getAllCodewords(): number[][] {
  const codewords: number[][] = [];
  for (let i = 0; i < 16; i++) {
    const message = [
      (i >> 3) & 1,
      (i >> 2) & 1,
      (i >> 1) & 1,
      i & 1,
    ];
    codewords.push(encode(message));
  }
  return codewords;
}
