import { STATES } from '../../utils/convolutional';
import type { TrellisNode } from '../../types';

interface ViterbiDecoderProps {
  decoded: number[];
  originalInput: number[];
  trellis: TrellisNode[][];
  pathMetrics: number[][];
  hasDecoded: boolean;
}

export function ViterbiDecoder({
  decoded,
  originalInput,
  trellis,
  pathMetrics,
  hasDecoded,
}: ViterbiDecoderProps) {
  if (!hasDecoded) {
    return (
      <div className="panel">
        <h3 className="panel-title">Viterbi Decoder</h3>
        <p className="text-slate-500">
          Complete encoding and inject errors to see Viterbi decoding
        </p>
      </div>
    );
  }

  const isCorrect =
    decoded.length === originalInput.length &&
    decoded.every((bit, idx) => bit === originalInput[idx]);

  return (
    <div className="panel">
      <h3 className="panel-title">Viterbi Decoder Results</h3>

      <div className="space-y-4">
        {/* Path Metrics Table */}
        <div>
          <p className="text-slate-300 text-sm mb-2">Path Metrics at Each Stage:</p>
          <div className="overflow-x-auto">
            <table className="text-sm">
              <thead>
                <tr>
                  <th className="px-3 py-2 text-slate-400 font-medium text-left">
                    State
                  </th>
                  {pathMetrics.map((_, t) => (
                    <th
                      key={t}
                      className="px-3 py-2 text-slate-400 font-medium text-center"
                    >
                      t={t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {STATES.map((state, stateIdx) => (
                  <tr key={state} className="border-t border-slate-700">
                    <td className="px-3 py-2 font-mono text-cyan-400">{state}</td>
                    {pathMetrics.map((metrics, t) => {
                      const metric = metrics[stateIdx];
                      const isOnSurvivorPath =
                        trellis[t]?.[stateIdx]?.survivor.length > 0 ||
                        (t === 0 && stateIdx === 0);

                      return (
                        <td
                          key={t}
                          className={`px-3 py-2 text-center font-mono ${
                            metric === Infinity
                              ? 'text-slate-600'
                              : isOnSurvivorPath &&
                                t === pathMetrics.length - 1 &&
                                metric ===
                                  Math.min(
                                    ...metrics.filter((m) => m !== Infinity)
                                  )
                              ? 'text-green-400 font-bold'
                              : 'text-orange-400'
                          }`}
                        >
                          {metric === Infinity ? '∞' : metric}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-slate-500 text-xs mt-2">
            Path metric = cumulative Hamming distance from received sequence
          </p>
        </div>

        {/* Survivor Path */}
        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
          <p className="text-slate-300 text-sm mb-2">Survivor Path:</p>
          <div className="flex items-center gap-2 flex-wrap">
            {trellis.slice(0, -1).map((_, t) => {
              // Find the state that leads to the final survivor
              const finalColumn = trellis[trellis.length - 1];
              const minMetric = Math.min(
                ...finalColumn.map((n) => n.pathMetric)
              );
              const finalStateIdx = finalColumn.findIndex(
                (n) => n.pathMetric === minMetric
              );
              const survivor = finalColumn[finalStateIdx]?.survivor || [];

              // Get state at time t
              let stateAtT = '00';
              if (t === 0) {
                stateAtT = '00';
              } else if (t <= survivor.length) {
                // Trace back to find state
                let reg = [0, 0];
                for (let i = 0; i < t; i++) {
                  reg = [reg[1], survivor[i]];
                }
                stateAtT = reg.join('');
              }

              return (
                <div key={t} className="flex items-center">
                  <div className="px-3 py-1 bg-slate-800 rounded font-mono text-cyan-400">
                    {stateAtT}
                  </div>
                  {t < trellis.length - 2 && (
                    <span className="mx-1 text-slate-500">→</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Decoded Output */}
        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
          <p className="text-slate-300 text-sm mb-3">Decoded Sequence:</p>
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              {decoded.map((bit, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1">
                  <div
                    className={`bit-button ${
                      bit === originalInput[idx]
                        ? 'bit-button-data'
                        : 'bg-red-900 border-red-500 text-red-400'
                    }`}
                  >
                    {bit}
                  </div>
                  <span
                    className={`text-xs ${
                      bit === originalInput[idx]
                        ? 'text-slate-500'
                        : 'text-red-400'
                    }`}
                  >
                    m{idx}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-3xl">
              {isCorrect ? (
                <span className="text-green-400">✓</span>
              ) : (
                <span className="text-red-400">✗</span>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-1 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Original:</span>
              <span className="font-mono text-cyan-400">
                [{originalInput.join(', ')}]
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Decoded:</span>
              <span
                className={`font-mono ${
                  isCorrect ? 'text-green-400' : 'text-red-400'
                }`}
              >
                [{decoded.join(', ')}]
              </span>
            </div>
          </div>

          {isCorrect ? (
            <p className="mt-3 text-green-400 text-sm">
              Successfully corrected all errors!
            </p>
          ) : (
            <p className="mt-3 text-red-400 text-sm">
              Decoding failed - too many errors to correct
            </p>
          )}
        </div>

        {/* Educational note */}
        <div className="bg-cyan-900/20 p-4 rounded-lg border border-cyan-800">
          <h4 className="text-cyan-400 font-medium mb-2">How Viterbi Works</h4>
          <ul className="space-y-1 text-sm text-slate-300">
            <li className="flex items-start gap-2">
              <span className="text-cyan-400">1.</span>
              <span>
                At each time step, compute branch metrics (Hamming distance to
                received bits)
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400">2.</span>
              <span>
                Add branch metrics to path metrics; keep only the survivor path
                to each state
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400">3.</span>
              <span>
                At the end, trace back from the state with minimum metric
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400">4.</span>
              <span>
                The (2,1,3) code has free distance d=5, so it can correct up to
                ⌊(5-1)/2⌋ = 2 errors
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
