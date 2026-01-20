/**
 * (2,1,3) Convolutional Code Implementation
 *
 * Parameters:
 * - Rate R = 1/2 (1 input bit produces 2 output bits)
 * - Constraint length K = 3 (3 memory elements)
 * - Number of states = 2^(K-1) = 4 states
 *
 * Generator polynomials (in octal):
 * - g1 = 7 (111) -> c1 = m + m-1 + m-2
 * - g2 = 5 (101) -> c2 = m + m-2
 *
 * Shift register: [m-2, m-1, m] (oldest to newest)
 */

import type { EncodingStep, TrellisNode, Transition } from '../types';
import { hammingDistance, mod2Add } from './binary';

// Generator polynomials
export const G1 = [1, 1, 1]; // Connections for output c1
export const G2 = [1, 0, 1]; // Connections for output c2

// States as strings for clarity
export const STATES = ['00', '01', '10', '11'];

/**
 * Calculate output bits for a given input and register state
 * @param inputBit Current input bit
 * @param register Current register state [m-2, m-1] (2 bits)
 * @returns [c1, c2] output bits
 */
export function calculateOutput(inputBit: number, register: number[]): number[] {
  // Full state including input: [m-2, m-1, m]
  const fullState = [...register, inputBit];

  // c1 = m XOR m-1 XOR m-2 (g1 = [1,1,1])
  const c1 = mod2Add(fullState.map((bit, i) => bit & G1[i]));

  // c2 = m XOR m-2 (g2 = [1,0,1])
  const c2 = mod2Add(fullState.map((bit, i) => bit & G2[i]));

  return [c1, c2];
}

/**
 * Perform one encoding step
 * @param inputBit Current input bit
 * @param register Current register state [m-2, m-1]
 * @returns Updated state and outputs
 */
export function encodeStep(
  inputBit: number,
  register: number[]
): { output: number[]; newRegister: number[] } {
  const output = calculateOutput(inputBit, register);

  // Shift register: m-1 becomes m-2, input becomes m-1
  const newRegister = [register[1], inputBit];

  return { output, newRegister };
}

/**
 * Encode a complete input sequence
 * @param input Input bit sequence
 * @param addTail Whether to add tail bits to flush the encoder
 * @returns Encoded output and step-by-step history
 */
export function encode(
  input: number[],
  addTail: boolean = true
): { encoded: number[]; steps: EncodingStep[] } {
  let register = [0, 0]; // Initialize register to all zeros
  const encoded: number[] = [];
  const steps: EncodingStep[] = [];

  // Add tail bits to flush encoder if requested
  const fullInput = addTail ? [...input, 0, 0] : input;

  for (const inputBit of fullInput) {
    const { output, newRegister } = encodeStep(inputBit, register);

    steps.push({
      inputBit,
      register: [...register],
      output: [...output],
      newRegister: [...newRegister],
    });

    encoded.push(...output);
    register = newRegister;
  }

  return { encoded, steps };
}

/**
 * Get state string from register
 */
export function registerToState(register: number[]): string {
  return register.join('');
}

/**
 * Get register array from state string
 */
export function stateToRegister(state: string): number[] {
  return state.split('').map(Number);
}

/**
 * Build the state transition table
 * Returns all possible transitions with their outputs
 */
export function getStateTransitions(): Transition[] {
  const transitions: Transition[] = [];

  for (const state of STATES) {
    const register = stateToRegister(state);

    for (const inputBit of [0, 1]) {
      const { output, newRegister } = encodeStep(inputBit, register);
      const toState = registerToState(newRegister);

      transitions.push({
        fromState: state,
        toState,
        inputBit,
        outputBits: output,
      });
    }
  }

  return transitions;
}

/**
 * Get transitions from a specific state
 */
export function getTransitionsFromState(state: string): Transition[] {
  return getStateTransitions().filter((t) => t.fromState === state);
}

/**
 * Get transitions to a specific state
 */
export function getTransitionsToState(state: string): Transition[] {
  return getStateTransitions().filter((t) => t.toState === state);
}

/**
 * Viterbi decoder
 * @param received Received bit sequence (possibly corrupted)
 * @param inputLength Original input length (without tail bits)
 * @returns Decoded sequence and trellis information
 */
export function viterbiDecode(
  received: number[],
  inputLength: number
): {
  decoded: number[];
  trellis: TrellisNode[][];
  pathMetrics: number[][];
} {
  const numSteps = received.length / 2; // Each step produces 2 bits
  const transitions = getStateTransitions();

  // Initialize trellis: [time step][state index]
  const trellis: TrellisNode[][] = [];
  const pathMetrics: number[][] = [];

  // Initialize first column (time 0)
  const initialColumn: TrellisNode[] = STATES.map((state, idx) => ({
    state,
    pathMetric: idx === 0 ? 0 : Infinity, // Start from state 00
    survivor: [],
    predecessorState: '',
  }));
  trellis.push(initialColumn);
  pathMetrics.push(STATES.map((_, idx) => (idx === 0 ? 0 : Infinity)));

  // Process each received symbol pair
  for (let step = 0; step < numSteps; step++) {
    const receivedPair = received.slice(step * 2, step * 2 + 2);
    const newColumn: TrellisNode[] = [];
    const newMetrics: number[] = [];

    for (let stateIdx = 0; stateIdx < STATES.length; stateIdx++) {
      const toState = STATES[stateIdx];
      const incomingTransitions = transitions.filter((t) => t.toState === toState);

      let bestMetric = Infinity;
      let bestPredecessor = '';
      let bestSurvivor: number[] = [];

      for (const trans of incomingTransitions) {
        const fromStateIdx = STATES.indexOf(trans.fromState);
        const prevMetric = trellis[step][fromStateIdx].pathMetric;

        if (prevMetric === Infinity) continue;

        const branchMetric = hammingDistance(trans.outputBits, receivedPair);
        const totalMetric = prevMetric + branchMetric;

        if (totalMetric < bestMetric) {
          bestMetric = totalMetric;
          bestPredecessor = trans.fromState;
          bestSurvivor = [...trellis[step][fromStateIdx].survivor, trans.inputBit];
        }
      }

      newColumn.push({
        state: toState,
        pathMetric: bestMetric,
        survivor: bestSurvivor,
        predecessorState: bestPredecessor,
      });
      newMetrics.push(bestMetric);
    }

    trellis.push(newColumn);
    pathMetrics.push(newMetrics);
  }

  // Traceback: find the state with minimum metric at the end
  // For terminated codes, this should be state 00
  const finalColumn = trellis[numSteps];
  let bestFinalState = 0;
  let bestFinalMetric = Infinity;

  // Prefer state 00 for terminated sequences
  for (let i = 0; i < STATES.length; i++) {
    if (finalColumn[i].pathMetric < bestFinalMetric) {
      bestFinalMetric = finalColumn[i].pathMetric;
      bestFinalState = i;
    }
  }

  // Get the decoded sequence (remove tail bits)
  const fullDecoded = finalColumn[bestFinalState].survivor;
  const decoded = fullDecoded.slice(0, inputLength);

  return { decoded, trellis, pathMetrics };
}

/**
 * Get branch label string for display
 */
export function getBranchLabel(transition: Transition): string {
  return `${transition.inputBit}/${transition.outputBits.join('')}`;
}

/**
 * Calculate the free distance of the code
 * (minimum Hamming distance between any two codewords)
 */
export function calculateFreeDistance(): number {
  // For (2,1,3) code, free distance is 5
  // This can be computed by finding minimum weight path from 00 back to 00
  return 5;
}
