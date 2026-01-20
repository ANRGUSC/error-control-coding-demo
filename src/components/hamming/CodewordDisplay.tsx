import { isParityBit, getBitLabel } from '../../utils/hamming';

interface CodewordDisplayProps {
  codeword: number[];
  received: number[];
  onBitFlip: (position: number) => void;
  isEncoded: boolean;
  errorPosition: number;
}

export function CodewordDisplay({
  codeword,
  received,
  onBitFlip,
  isEncoded,
  errorPosition,
}: CodewordDisplayProps) {
  if (!isEncoded) {
    return (
      <div className="panel">
        <h3 className="panel-title">Codeword</h3>
        <p className="text-slate-500">Encode a message to see the codeword</p>
      </div>
    );
  }

  const hasError = errorPosition > 0;

  return (
    <div className="panel">
      <h3 className="panel-title">Codeword (click to inject error)</h3>

      <div className="space-y-4">
        {/* Original codeword */}
        <div>
          <p className="text-slate-400 text-sm mb-2">Original Codeword:</p>
          <div className="flex gap-2 items-center">
            {codeword.map((bit, idx) => {
              const isParity = isParityBit(idx + 1);
              return (
                <div key={idx} className="flex flex-col items-center gap-1">
                  <div
                    className={`bit-button ${
                      isParity ? 'bit-button-parity' : 'bit-button-data'
                    }`}
                  >
                    {bit}
                  </div>
                  <span className="text-xs text-slate-500">
                    {getBitLabel(idx + 1)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Received word (with possible error) */}
        <div>
          <p className="text-slate-400 text-sm mb-2">
            Received Word:
            {hasError && (
              <span className="text-red-400 ml-2">
                (Error at position {errorPosition})
              </span>
            )}
          </p>
          <div className="flex gap-2 items-center">
            {received.map((bit, idx) => {
              const isParity = isParityBit(idx + 1);
              const isErrorBit = errorPosition === idx + 1;
              return (
                <div key={idx} className="flex flex-col items-center gap-1">
                  <button
                    onClick={() => onBitFlip(idx)}
                    className={`bit-button bit-button-clickable ${
                      isErrorBit
                        ? 'bit-button-error'
                        : isParity
                        ? 'bit-button-parity'
                        : 'bit-button-data'
                    }`}
                    title={`Click to ${
                      isErrorBit ? 'remove' : 'inject'
                    } error at ${getBitLabel(idx + 1)}`}
                  >
                    {bit}
                  </button>
                  <span
                    className={`text-xs ${
                      isErrorBit ? 'text-red-400 font-bold' : 'text-slate-500'
                    }`}
                  >
                    {getBitLabel(idx + 1)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex gap-6 text-xs text-slate-500 pt-2 border-t border-slate-700">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded border-2 border-cyan-500 bg-slate-700"></div>
            <span>Data bits (d₁-d₄)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded border-2 border-orange-500 bg-slate-700"></div>
            <span>Parity bits (p₁-p₃)</span>
          </div>
          {hasError && (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded border-2 border-red-500 bg-red-900"></div>
              <span>Error bit</span>
            </div>
          )}
        </div>

        {/* Instructions */}
        <p className="text-slate-500 text-sm italic">
          Click any bit in the received word to flip it (inject or remove an error)
        </p>
      </div>
    </div>
  );
}
