import { Link } from 'react-router-dom';
import 'katex/dist/katex.min.css';
import { BlockMath, InlineMath } from 'react-katex';
import type { CodeExample } from '../types';

const codeExamples: CodeExample[] = [
  {
    id: 'hamming-encode',
    title: 'Hamming (7,4) Encoding',
    description:
      'The encoding process multiplies the 4-bit message vector by the generator matrix G to produce a 7-bit codeword.',
    equation: '\\mathbf{c} = \\mathbf{m} \\times G',
    code: `// Generator matrix G for (7,4) Hamming code (systematic form)
const G = [
  [1, 0, 0, 0, 1, 1, 0],  // d1: contributes to p1, p2
  [0, 1, 0, 0, 1, 0, 1],  // d2: contributes to p1, p3
  [0, 0, 1, 0, 0, 1, 1],  // d3: contributes to p2, p3
  [0, 0, 0, 1, 1, 1, 1],  // d4: contributes to p1, p2, p3
];

function encode(message: number[]): number[] {
  // Vector-matrix multiplication in GF(2)
  const codeword: number[] = [];

  for (let col = 0; col < 7; col++) {
    let sum = 0;
    for (let row = 0; row < 4; row++) {
      sum ^= message[row] & G[row][col];  // XOR (mod-2 addition)
    }
    codeword.push(sum);
  }

  return codeword;
}

// Example: encode([1, 0, 1, 1])
// Result: [1, 0, 1, 1, 0, 0, 1]`,
    language: 'typescript',
  },
  {
    id: 'syndrome-calc',
    title: 'Syndrome Calculation',
    description:
      'The syndrome is computed by multiplying the parity check matrix H with the received word. A zero syndrome indicates no error.',
    equation: '\\mathbf{s} = H \\times \\mathbf{r}^T',
    code: `// Parity check matrix H
const H = [
  [1, 1, 0, 1, 1, 0, 0],  // Check for p1
  [1, 0, 1, 1, 0, 1, 0],  // Check for p2
  [0, 1, 1, 1, 0, 0, 1],  // Check for p3
];

function calculateSyndrome(received: number[]): number[] {
  // Matrix-vector multiplication: H × r^T
  const syndrome: number[] = [];

  for (let row = 0; row < 3; row++) {
    let sum = 0;
    for (let col = 0; col < 7; col++) {
      sum ^= H[row][col] & received[col];
    }
    syndrome.push(sum);
  }

  return syndrome;
}

// Syndrome to error position mapping
const SYNDROME_TABLE = {
  0: 0,   // No error
  1: 5,   // Error at p1
  2: 6,   // Error at p2
  3: 1,   // Error at d1
  4: 7,   // Error at p3
  5: 2,   // Error at d2
  6: 3,   // Error at d3
  7: 4,   // Error at d4
};`,
    language: 'typescript',
  },
  {
    id: 'conv-encode-step',
    title: 'Convolutional Encoding Step',
    description:
      'Each input bit is processed through the shift register, producing two output bits based on the generator polynomials.',
    equation: 'c_1 = m \\oplus m_{-1} \\oplus m_{-2}, \\quad c_2 = m \\oplus m_{-2}',
    code: `// Generator polynomials (connections)
const G1 = [1, 1, 1];  // g1 = 7 (octal): m XOR m-1 XOR m-2
const G2 = [1, 0, 1];  // g2 = 5 (octal): m XOR m-2

function encodeStep(
  inputBit: number,
  register: number[]  // [m-2, m-1] - two previous bits
): { output: number[], newRegister: number[] } {
  // Full state: [m-2, m-1, m]
  const fullState = [...register, inputBit];

  // Calculate outputs using XOR
  const c1 = fullState[0] ^ fullState[1] ^ fullState[2];  // g1
  const c2 = fullState[0] ^ fullState[2];                  // g2

  // Shift register: m-1 → m-2, input → m-1
  const newRegister = [register[1], inputBit];

  return {
    output: [c1, c2],
    newRegister
  };
}

// Example: starting from register [0,0], input bit 1
// Full state: [0, 0, 1]
// c1 = 0 XOR 0 XOR 1 = 1
// c2 = 0 XOR 1 = 1
// Output: [1, 1], new register: [0, 1]`,
    language: 'typescript',
  },
  {
    id: 'state-transitions',
    title: 'State Transition Table',
    description:
      'The trellis structure is defined by state transitions. Each state has exactly two outgoing transitions (for input 0 and 1).',
    equation: '\\text{States} = 2^{K-1} = 4',
    code: `interface Transition {
  fromState: string;
  toState: string;
  inputBit: number;
  outputBits: number[];
}

function getStateTransitions(): Transition[] {
  const STATES = ['00', '01', '10', '11'];
  const transitions: Transition[] = [];

  for (const state of STATES) {
    const register = state.split('').map(Number);

    for (const inputBit of [0, 1]) {
      const { output, newRegister } = encodeStep(inputBit, register);

      transitions.push({
        fromState: state,
        toState: newRegister.join(''),
        inputBit,
        outputBits: output
      });
    }
  }

  return transitions;
}

// Result:
// 00 --0/00--> 00    00 --1/11--> 01
// 01 --0/11--> 10    01 --1/00--> 11
// 10 --0/10--> 00    10 --1/01--> 01
// 11 --0/01--> 10    11 --1/10--> 11`,
    language: 'typescript',
  },
  {
    id: 'viterbi-metric',
    title: 'Viterbi Path Metric Update',
    description:
      'At each time step, compute branch metrics and update path metrics. Keep only the survivor path to each state.',
    equation: 'PM_{new}(s) = \\min_{s\'} \\{ PM(s\') + BM(s\' \\to s) \\}',
    code: `interface TrellisNode {
  state: string;
  pathMetric: number;
  survivor: number[];  // Decoded bits leading here
  predecessorState: string;
}

function viterbiStep(
  prevColumn: TrellisNode[],
  receivedPair: number[],
  transitions: Transition[]
): TrellisNode[] {
  const STATES = ['00', '01', '10', '11'];
  const newColumn: TrellisNode[] = [];

  for (const toState of STATES) {
    // Find all transitions TO this state
    const incoming = transitions.filter(t => t.toState === toState);

    let bestMetric = Infinity;
    let bestPredecessor = '';
    let bestInput = 0;
    let bestSurvivor: number[] = [];

    for (const trans of incoming) {
      const fromIdx = STATES.indexOf(trans.fromState);
      const prevMetric = prevColumn[fromIdx].pathMetric;

      if (prevMetric === Infinity) continue;

      // Branch metric = Hamming distance
      const branchMetric =
        (trans.outputBits[0] !== receivedPair[0] ? 1 : 0) +
        (trans.outputBits[1] !== receivedPair[1] ? 1 : 0);

      const totalMetric = prevMetric + branchMetric;

      if (totalMetric < bestMetric) {
        bestMetric = totalMetric;
        bestPredecessor = trans.fromState;
        bestInput = trans.inputBit;
        bestSurvivor = [...prevColumn[fromIdx].survivor, trans.inputBit];
      }
    }

    newColumn.push({
      state: toState,
      pathMetric: bestMetric,
      survivor: bestSurvivor,
      predecessorState: bestPredecessor
    });
  }

  return newColumn;
}`,
    language: 'typescript',
  },
  {
    id: 'hamming-distance',
    title: 'Hamming Distance',
    description:
      'The Hamming distance counts the number of positions where two bit sequences differ. Used as the branch metric in Viterbi decoding.',
    equation: 'd_H(\\mathbf{a}, \\mathbf{b}) = \\sum_{i} (a_i \\oplus b_i)',
    code: `function hammingDistance(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error('Sequences must have equal length');
  }

  let distance = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      distance++;
    }
  }

  return distance;
}

// Examples:
// hammingDistance([0,0], [0,0]) = 0  (identical)
// hammingDistance([0,0], [1,1]) = 2  (both differ)
// hammingDistance([1,0], [0,1]) = 2  (both differ)
// hammingDistance([1,1], [1,0]) = 1  (one differs)

// In Viterbi decoding, we compute branch metrics as:
// BM = hammingDistance(expectedOutput, receivedBits)`,
    language: 'typescript',
  },
];

export function DigDeeper() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-200">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/"
            className="text-cyan-400 hover:text-cyan-300 text-sm mb-4 inline-block"
          >
            ← Back to Simulator
          </Link>
          <h1 className="text-3xl font-bold text-cyan-400">
            Dig Deeper: Implementation Details
          </h1>
          <p className="text-slate-400 mt-2">
            Explore the algorithms and code behind error-control coding
          </p>
        </div>

        {/* Code Examples */}
        <div className="space-y-8">
          {codeExamples.map((example) => (
            <div key={example.id} className="panel">
              <h3 className="text-xl font-semibold text-cyan-400 mb-2">
                {example.title}
              </h3>
              <p className="text-slate-300 mb-4">{example.description}</p>

              {/* Equation */}
              {example.equation && (
                <div className="bg-slate-900 p-4 rounded-lg mb-4">
                  <BlockMath math={example.equation} />
                </div>
              )}

              {/* Code block */}
              <div className="relative">
                <div className="absolute top-2 right-2 text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">
                  {example.language}
                </div>
                <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-sm">
                  <code className="text-slate-300 font-mono whitespace-pre">
                    {example.code}
                  </code>
                </pre>
              </div>
            </div>
          ))}
        </div>

        {/* Additional Resources */}
        <div className="mt-12 panel">
          <h3 className="text-xl font-semibold text-cyan-400 mb-4">
            Additional Resources
          </h3>
          <ul className="space-y-3 text-slate-300">
            <li className="flex items-start gap-2">
              <span className="text-cyan-400">•</span>
              <span>
                <strong>Source Code:</strong> The full implementation can be
                found in the{' '}
                <code className="text-orange-400 bg-slate-800 px-1 rounded">
                  src/utils/
                </code>{' '}
                directory
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400">•</span>
              <span>
                <strong>Hamming Codes:</strong>{' '}
                <code className="text-orange-400 bg-slate-800 px-1 rounded">
                  src/utils/hamming.ts
                </code>{' '}
                - Encoding, syndrome calculation, and decoding
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400">•</span>
              <span>
                <strong>Convolutional Codes:</strong>{' '}
                <code className="text-orange-400 bg-slate-800 px-1 rounded">
                  src/utils/convolutional.ts
                </code>{' '}
                - Encoding and Viterbi decoding
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400">•</span>
              <span>
                <strong>Binary Utilities:</strong>{' '}
                <code className="text-orange-400 bg-slate-800 px-1 rounded">
                  src/utils/binary.ts
                </code>{' '}
                - GF(2) arithmetic operations
              </span>
            </li>
          </ul>
        </div>

        {/* Key Concepts Summary */}
        <div className="mt-8 panel bg-cyan-900/20 border-cyan-800">
          <h3 className="text-xl font-semibold text-cyan-400 mb-4">
            Key Concepts Summary
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-orange-400 font-medium mb-2">Block Codes</h4>
              <ul className="text-sm text-slate-300 space-y-1">
                <li>• Fixed-length codewords</li>
                <li>• No memory between blocks</li>
                <li>
                  • Syndrome decoding: <InlineMath math="s = H \times r^T" />
                </li>
                <li>
                  • Error correction:{' '}
                  <InlineMath math="t = \lfloor(d-1)/2\rfloor" />
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-orange-400 font-medium mb-2">
                Convolutional Codes
              </h4>
              <ul className="text-sm text-slate-300 space-y-1">
                <li>• Continuous encoding with memory</li>
                <li>• Trellis representation</li>
                <li>• Viterbi: Maximum likelihood decoding</li>
                <li>
                  • Free distance:{' '}
                  <InlineMath math="d_{free}" /> determines performance
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
