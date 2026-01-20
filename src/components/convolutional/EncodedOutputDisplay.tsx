interface EncodedOutputDisplayProps {
  encoded: number[];
  received: number[];
  onBitFlip: (position: number) => void;
  inputLength: number;
  currentStep: number;
  hasEncoded: boolean;
}

export function EncodedOutputDisplay({
  encoded,
  received,
  onBitFlip,
  inputLength,
  currentStep,
  hasEncoded,
}: EncodedOutputDisplayProps) {
  if (!hasEncoded && currentStep === 0) {
    return (
      <div className="panel">
        <h3 className="panel-title">Encoded Output</h3>
        <p className="text-slate-500">Start encoding to see the output sequence</p>
      </div>
    );
  }

  // Group output into pairs (c1, c2 for each input)
  const outputPairs: { c1: number; c2: number; isData: boolean }[] = [];
  for (let i = 0; i < encoded.length; i += 2) {
    outputPairs.push({
      c1: encoded[i],
      c2: encoded[i + 1],
      isData: i < inputLength * 2, // First inputLength pairs are data, rest are tail
    });
  }

  const receivedPairs: { c1: number; c2: number; hasError: boolean }[] = [];
  for (let i = 0; i < received.length; i += 2) {
    receivedPairs.push({
      c1: received[i],
      c2: received[i + 1],
      hasError: received[i] !== encoded[i] || received[i + 1] !== encoded[i + 1],
    });
  }

  const visiblePairs = Math.min(currentStep, outputPairs.length);

  return (
    <div className="panel">
      <h3 className="panel-title">Encoded Output</h3>

      <div className="space-y-4">
        {/* Original encoded sequence */}
        <div>
          <p className="text-slate-400 text-sm mb-2">
            Encoded Sequence ({encoded.length} bits, rate 1/2):
          </p>
          <div className="flex gap-1 flex-wrap items-center">
            {outputPairs.slice(0, visiblePairs).map((pair, idx) => (
              <div
                key={idx}
                className={`flex gap-0.5 px-1 py-1 rounded ${
                  pair.isData ? 'bg-slate-800' : 'bg-slate-900'
                }`}
              >
                <div className="bit-button w-8 h-8 text-sm bit-button-data">
                  {pair.c1}
                </div>
                <div className="bit-button w-8 h-8 text-sm bit-button-parity">
                  {pair.c2}
                </div>
                <span className="text-xs text-slate-600 self-end ml-0.5">
                  {idx < inputLength ? `m${idx}` : 'T'}
                </span>
              </div>
            ))}
            {visiblePairs < outputPairs.length && (
              <span className="text-slate-500 text-sm ml-2">
                ... ({outputPairs.length - visiblePairs} more pairs)
              </span>
            )}
          </div>
          <p className="text-slate-500 text-xs mt-2">
            Format: [c₁, c₂] for each input bit.{' '}
            <span className="text-cyan-500">c₁</span> uses g₁=[1,1,1],{' '}
            <span className="text-orange-400">c₂</span> uses g₂=[1,0,1].
            {inputLength < outputPairs.length && (
              <span className="text-slate-600">
                {' '}Last {outputPairs.length - inputLength} pairs are tail bits.
              </span>
            )}
          </p>
        </div>

        {/* Received sequence (with error injection) */}
        {hasEncoded && (
          <div>
            <p className="text-slate-400 text-sm mb-2">
              Received Sequence (click to inject errors):
            </p>
            <div className="flex gap-1 flex-wrap items-center">
              {receivedPairs.map((pair, idx) => {
                const baseIdx = idx * 2;
                const c1Error = received[baseIdx] !== encoded[baseIdx];
                const c2Error = received[baseIdx + 1] !== encoded[baseIdx + 1];

                return (
                  <div
                    key={idx}
                    className={`flex gap-0.5 px-1 py-1 rounded ${
                      pair.hasError ? 'bg-red-900/30' : 'bg-slate-800'
                    }`}
                  >
                    <button
                      onClick={() => onBitFlip(baseIdx)}
                      className={`bit-button w-8 h-8 text-sm bit-button-clickable ${
                        c1Error ? 'bit-button-error' : 'bit-button-data'
                      }`}
                      title="Click to flip bit"
                    >
                      {pair.c1}
                    </button>
                    <button
                      onClick={() => onBitFlip(baseIdx + 1)}
                      className={`bit-button w-8 h-8 text-sm bit-button-clickable ${
                        c2Error ? 'bit-button-error' : 'bit-button-parity'
                      }`}
                      title="Click to flip bit"
                    >
                      {pair.c2}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Error count */}
            {received.some((bit, idx) => bit !== encoded[idx]) && (
              <p className="text-red-400 text-sm mt-2">
                {received.filter((bit, idx) => bit !== encoded[idx]).length} bit
                error(s) injected
              </p>
            )}
          </div>
        )}

        {/* Bit sequence as string */}
        <div className="bg-slate-900 p-3 rounded-lg font-mono text-sm">
          <span className="text-slate-500">Encoded: </span>
          <span className="text-cyan-400">
            {encoded.slice(0, currentStep * 2).join('')}
          </span>
          {currentStep * 2 < encoded.length && (
            <span className="text-slate-600">
              {encoded.slice(currentStep * 2).join('')}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
