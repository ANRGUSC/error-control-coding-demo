import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';
import { H, getBitLabel, isParityBit, SYNDROME_TABLE } from '../../utils/hamming';

interface HammingDecoderProps {
  received: number[];
  syndrome: number[];
  errorPosition: number;
  corrected: number[];
  decoded: number[];
  originalMessage: number[];
  isEncoded: boolean;
}

export function HammingDecoder({
  received,
  syndrome,
  errorPosition,
  corrected,
  decoded,
  originalMessage,
  isEncoded,
}: HammingDecoderProps) {
  const formatMatrix = (matrix: number[][]): string => {
    const rows = matrix.map(row => row.join(' & ')).join(' \\\\ ');
    return `\\begin{bmatrix} ${rows} \\end{bmatrix}`;
  };

  const formatVector = (vec: number[]): string => {
    return `\\begin{bmatrix} ${vec.join(' \\\\ ')} \\end{bmatrix}`;
  };

  if (!isEncoded) {
    return (
      <div className="panel">
        <h3 className="panel-title">Syndrome & Correction</h3>
        <p className="text-slate-500">Encode a message to see the decoding process</p>
      </div>
    );
  }

  const hasError = errorPosition > 0;
  const isCorrectlyDecoded =
    decoded.length === originalMessage.length &&
    decoded.every((bit, idx) => bit === originalMessage[idx]);

  return (
    <div className="panel">
      <h3 className="panel-title">Syndrome Calculation & Error Correction</h3>

      <div className="space-y-4">
        {/* Parity Check Matrix */}
        <div>
          <p className="text-slate-300 text-sm mb-2">Parity Check Matrix H (3×7):</p>
          <div className="bg-slate-900 p-4 rounded-lg overflow-x-auto">
            <BlockMath math={`H = ${formatMatrix(H)}`} />
          </div>
        </div>

        {/* Syndrome Calculation */}
        <div>
          <p className="text-slate-300 text-sm mb-2">
            Syndrome Calculation: s = H × r<sup>T</sup>
          </p>
          <div className="bg-slate-900 p-4 rounded-lg overflow-x-auto">
            <BlockMath
              math={`\\mathbf{s} = H \\times ${formatVector(received)} = ${formatVector(syndrome)}`}
            />
          </div>
        </div>

        {/* Syndrome Interpretation */}
        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
          <p className="text-slate-300 text-sm mb-3">Syndrome Interpretation:</p>

          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <span className="text-slate-400">Syndrome:</span>
              <span className="font-mono text-cyan-400">[{syndrome.join(', ')}]</span>
              <span className="text-slate-400">=</span>
              <span className="font-mono text-cyan-400">
                {syndrome.reduce((acc, bit, idx) => acc + bit * Math.pow(2, 2 - idx), 0)}
                <span className="text-slate-500 text-sm ml-1">(decimal)</span>
              </span>
            </div>

            {hasError ? (
              <div className="flex items-center gap-2 text-red-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <span>
                  Error detected at position {errorPosition} ({getBitLabel(errorPosition)})
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-green-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span>No error detected (syndrome = 0)</span>
              </div>
            )}
          </div>

          {/* Syndrome Table */}
          <div className="mt-4">
            <p className="text-slate-400 text-xs mb-2">Syndrome Table:</p>
            <div className="grid grid-cols-4 gap-1 text-xs">
              {Object.entries(SYNDROME_TABLE).map(([synVal, pos]) => (
                <div
                  key={synVal}
                  className={`px-2 py-1 rounded ${
                    parseInt(synVal) ===
                    syndrome.reduce((acc, bit, idx) => acc + bit * Math.pow(2, 2 - idx), 0)
                      ? 'bg-cyan-900 text-cyan-300 font-bold'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {synVal} → {pos === 0 ? 'No err' : `Pos ${pos}`}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Corrected Codeword */}
        {hasError && (
          <div>
            <p className="text-slate-300 text-sm mb-2">Corrected Codeword:</p>
            <div className="flex gap-2 items-center">
              {corrected.map((bit, idx) => {
                const isParity = isParityBit(idx + 1);
                const wasError = errorPosition === idx + 1;
                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div
                      className={`bit-button ${
                        wasError
                          ? 'bg-green-900 border-green-500 text-green-400'
                          : isParity
                          ? 'bit-button-parity'
                          : 'bit-button-data'
                      }`}
                    >
                      {bit}
                    </div>
                    <span
                      className={`text-xs ${
                        wasError ? 'text-green-400 font-bold' : 'text-slate-500'
                      }`}
                    >
                      {getBitLabel(idx + 1)}
                      {wasError && ' ✓'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Decoded Message */}
        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
          <p className="text-slate-300 text-sm mb-2">Decoded Message:</p>
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              {decoded.map((bit, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1">
                  <div className="bit-button bit-button-data">{bit}</div>
                  <span className="text-xs text-slate-500">d{idx + 1}</span>
                </div>
              ))}
            </div>

            <div className="text-2xl">
              {isCorrectlyDecoded ? (
                <span className="text-green-400">✓</span>
              ) : (
                <span className="text-red-400">✗</span>
              )}
            </div>

            <div className="text-sm">
              {isCorrectlyDecoded ? (
                <span className="text-green-400">
                  Correctly decoded!
                </span>
              ) : (
                <span className="text-red-400">
                  Decoding failed (multiple errors?)
                </span>
              )}
            </div>
          </div>

          <div className="mt-3 text-sm text-slate-400">
            Original message: [{originalMessage.join(', ')}]
          </div>
        </div>
      </div>
    </div>
  );
}
