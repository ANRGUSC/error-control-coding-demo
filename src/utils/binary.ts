/**
 * Binary arithmetic utilities for error-control coding
 */

/**
 * XOR two bits (mod-2 addition)
 */
export function xor(a: number, b: number): number {
  return a ^ b;
}

/**
 * Mod-2 addition of an array of bits
 */
export function mod2Add(bits: number[]): number {
  return bits.reduce((acc, bit) => acc ^ bit, 0);
}

/**
 * Convert binary array to decimal number
 */
export function binaryToDecimal(bits: number[]): number {
  return bits.reduce((acc, bit, idx) => acc + bit * Math.pow(2, bits.length - 1 - idx), 0);
}

/**
 * Convert decimal to binary array of specified length
 */
export function decimalToBinary(num: number, length: number): number[] {
  const binary: number[] = [];
  for (let i = length - 1; i >= 0; i--) {
    binary.push((num >> i) & 1);
  }
  return binary;
}

/**
 * Matrix-vector multiplication in GF(2)
 * matrix: m x n, vector: n x 1 -> result: m x 1
 */
export function matrixVectorMultiplyGF2(matrix: number[][], vector: number[]): number[] {
  return matrix.map(row => mod2Add(row.map((val, idx) => val & vector[idx])));
}

/**
 * Vector-matrix multiplication in GF(2)
 * vector: 1 x m, matrix: m x n -> result: 1 x n
 */
export function vectorMatrixMultiplyGF2(vector: number[], matrix: number[][]): number[] {
  if (matrix.length === 0) return [];
  const numCols = matrix[0].length;
  const result: number[] = [];

  for (let col = 0; col < numCols; col++) {
    let sum = 0;
    for (let row = 0; row < vector.length; row++) {
      sum ^= vector[row] & matrix[row][col];
    }
    result.push(sum);
  }

  return result;
}

/**
 * Calculate Hamming distance between two bit sequences
 */
export function hammingDistance(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error('Sequences must have equal length');
  }
  return a.reduce((dist, bit, idx) => dist + (bit !== b[idx] ? 1 : 0), 0);
}

/**
 * Flip a bit (0 -> 1, 1 -> 0)
 */
export function flipBit(bit: number): number {
  return bit === 0 ? 1 : 0;
}

/**
 * Create a copy of an array with one bit flipped at specified position
 */
export function flipBitAt(bits: number[], position: number): number[] {
  const result = [...bits];
  result[position] = flipBit(result[position]);
  return result;
}
