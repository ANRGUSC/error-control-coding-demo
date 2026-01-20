import 'katex/dist/katex.min.css';
import { BlockMath, InlineMath } from 'react-katex';

export function HammingEquations() {
  return (
    <div className="panel">
      <h3 className="panel-title">Hamming (7,4) Code Properties</h3>

      <div className="space-y-4 text-sm">
        {/* Code Parameters */}
        <div className="bg-slate-900 p-4 rounded-lg">
          <h4 className="text-cyan-400 font-medium mb-2">Code Parameters</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-32">Code notation:</span>
              <InlineMath math="(n, k) = (7, 4)" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-32">Block length:</span>
              <InlineMath math="n = 7" />
              <span className="text-slate-500 ml-2">(bits per codeword)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-32">Data bits:</span>
              <InlineMath math="k = 4" />
              <span className="text-slate-500 ml-2">(information bits)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-32">Parity bits:</span>
              <InlineMath math="n - k = 3" />
              <span className="text-slate-500 ml-2">(redundant bits)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-32">Code rate:</span>
              <InlineMath math="R = \frac{k}{n} = \frac{4}{7} \approx 0.571" />
            </div>
          </div>
        </div>

        {/* Error Correction Capability */}
        <div className="bg-slate-900 p-4 rounded-lg">
          <h4 className="text-cyan-400 font-medium mb-2">Error Correction</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-40">Minimum distance:</span>
              <InlineMath math="d_{min} = 3" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-40">Errors correctable:</span>
              <InlineMath math="t = \lfloor \frac{d_{min} - 1}{2} \rfloor = 1" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-40">Errors detectable:</span>
              <InlineMath math="d_{min} - 1 = 2" />
            </div>
          </div>
          <p className="text-slate-500 mt-3 italic">
            Can correct any single-bit error, or detect up to 2-bit errors (but not both simultaneously)
          </p>
        </div>

        {/* Key Equations */}
        <div className="bg-slate-900 p-4 rounded-lg">
          <h4 className="text-cyan-400 font-medium mb-2">Key Equations</h4>
          <div className="space-y-3">
            <div>
              <span className="text-slate-400">Encoding:</span>
              <BlockMath math="\mathbf{c} = \mathbf{m} \times G" />
            </div>
            <div>
              <span className="text-slate-400">Syndrome:</span>
              <BlockMath math="\mathbf{s} = H \times \mathbf{r}^T" />
            </div>
            <div>
              <span className="text-slate-400">Valid codeword check:</span>
              <BlockMath math="H \times \mathbf{c}^T = \mathbf{0}" />
            </div>
          </div>
        </div>

        {/* Educational Notes */}
        <div className="bg-cyan-900/20 p-4 rounded-lg border border-cyan-800">
          <h4 className="text-cyan-400 font-medium mb-2">Key Insights</h4>
          <ul className="space-y-2 text-slate-300">
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>
                The syndrome <strong>uniquely identifies</strong> the error position for single-bit errors
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>
                Parity bits are at positions 1, 2, 4 (powers of 2) in traditional Hamming code
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>
                Systematic form places data bits first, making decoding simpler
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>
                Total codewords: 2<sup>k</sup> = 16 valid codewords out of 2<sup>n</sup> = 128 possible 7-bit patterns
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
