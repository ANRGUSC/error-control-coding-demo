// Hamming Code Types
export interface HammingState {
  message: number[];           // 4-bit input message
  codeword: number[];          // 7-bit encoded codeword
  received: number[];          // Possibly corrupted received word
  syndrome: number[];          // 3-bit syndrome
  errorPosition: number;       // 0 = no error, 1-7 = error position
  corrected: number[];         // Corrected codeword
  decoded: number[];           // Final decoded 4-bit message
  hasError: boolean;           // Whether an error was injected
}

// Convolutional Code Types
export interface EncodingStep {
  inputBit: number;
  register: number[];          // State before processing [m, m-1, m-2]
  output: number[];            // [c1, c2] output bits
  newRegister: number[];       // State after processing
}

export interface TrellisNode {
  state: string;               // "00", "01", "10", "11"
  pathMetric: number;          // Cumulative Hamming distance
  survivor: number[];          // Decoded bits leading to this node
  predecessorState: string;    // Previous state in survivor path
}

export interface Transition {
  fromState: string;
  toState: string;
  inputBit: number;
  outputBits: number[];
}

export interface ConvState {
  input: number[];             // Input bit sequence
  register: number[];          // Current shift register state [m-2, m-1, m]
  encoded: number[];           // Complete encoded output sequence
  steps: EncodingStep[];       // Step-by-step encoding history
  currentStep: number;         // Current step index for visualization
  received: number[];          // Possibly corrupted encoded sequence
  decoded: number[];           // Viterbi decoded output
  trellisPath: TrellisNode[][]; // Trellis states at each time step
  pathMetrics: number[][];     // Path metrics [time][state]
  isEncoding: boolean;         // Whether currently in encoding mode
  isDecoding: boolean;         // Whether currently in decoding mode
}

// Quiz Types
export interface QuizQuestion {
  id: number;
  question: string;
  type: 'multiple-choice' | 'true-false';
  options: string[];
  correctAnswer: number;
  hint: string;
  explanation: string;
}

export interface QuizState {
  answers: Record<number, number>;
  submitted: boolean;
  score: number;
}

// Code Example Types for Dig Deeper
export interface CodeExample {
  id: string;
  title: string;
  description: string;
  equation?: string;
  code: string;
  language: string;
}
