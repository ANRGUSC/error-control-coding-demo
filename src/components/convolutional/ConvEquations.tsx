import 'katex/dist/katex.min.css';
import { BlockMath, InlineMath } from 'react-katex';

export function ConvEquations() {
  return (
    <div className="panel">
      <h3 className="panel-title">(2,1,3) Convolutional Code Properties</h3>

      <div className="space-y-4 text-sm">
        {/* Code Parameters */}
        <div className="bg-slate-900 p-4 rounded-lg">
          <h4 className="text-cyan-400 font-medium mb-2">Code Parameters</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-40">Code notation:</span>
              <InlineMath math="(n, k, K) = (2, 1, 3)" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-40">Output bits:</span>
              <InlineMath math="n = 2" />
              <span className="text-slate-500 ml-2">(per input bit)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-40">Input bits:</span>
              <InlineMath math="k = 1" />
              <span className="text-slate-500 ml-2">(per time step)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-40">Constraint length:</span>
              <InlineMath math="K = 3" />
              <span className="text-slate-500 ml-2">(memory + 1)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-40">Code rate:</span>
              <InlineMath math="R = \frac{k}{n} = \frac{1}{2}" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-40">Number of states:</span>
              <InlineMath math="2^{K-1} = 2^2 = 4" />
            </div>
          </div>
        </div>

        {/* Generator Polynomials */}
        <div className="bg-slate-900 p-4 rounded-lg">
          <h4 className="text-cyan-400 font-medium mb-2">Generator Polynomials</h4>
          <div className="space-y-3">
            <div>
              <span className="text-slate-400">Output 1:</span>
              <BlockMath math="g_1 = [1, 1, 1] = 7_8 \text{ (octal)}" />
              <BlockMath math="c_1^{(i)} = m^{(i)} \oplus m^{(i-1)} \oplus m^{(i-2)}" />
            </div>
            <div>
              <span className="text-slate-400">Output 2:</span>
              <BlockMath math="g_2 = [1, 0, 1] = 5_8 \text{ (octal)}" />
              <BlockMath math="c_2^{(i)} = m^{(i)} \oplus m^{(i-2)}" />
            </div>
          </div>
          <p className="text-slate-500 mt-2">
            Where <InlineMath math="m^{(i)}" /> is the input bit at time i, and{' '}
            <InlineMath math="\oplus" /> is XOR (mod-2 addition)
          </p>
        </div>

        {/* Error Correction */}
        <div className="bg-slate-900 p-4 rounded-lg">
          <h4 className="text-cyan-400 font-medium mb-2">Error Correction Capability</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-40">Free distance:</span>
              <InlineMath math="d_{free} = 5" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 w-40">Errors correctable:</span>
              <InlineMath math="t = \lfloor \frac{d_{free} - 1}{2} \rfloor = 2" />
            </div>
          </div>
          <p className="text-slate-500 mt-3">
            Can correct any 2 random bit errors per constraint length
          </p>
        </div>

        {/* State Transition Table */}
        <div className="bg-slate-900 p-4 rounded-lg">
          <h4 className="text-cyan-400 font-medium mb-2">State Transition Table</h4>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="py-2 text-slate-400 text-left">Current State</th>
                <th className="py-2 text-slate-400 text-center">Input</th>
                <th className="py-2 text-slate-400 text-center">Output</th>
                <th className="py-2 text-slate-400 text-left">Next State</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-b border-slate-800">
                <td className="py-1 text-cyan-400">00</td>
                <td className="py-1 text-center">0</td>
                <td className="py-1 text-center text-orange-400">00</td>
                <td className="py-1 text-cyan-400">00</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-1 text-cyan-400">00</td>
                <td className="py-1 text-center">1</td>
                <td className="py-1 text-center text-orange-400">11</td>
                <td className="py-1 text-cyan-400">01</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-1 text-cyan-400">01</td>
                <td className="py-1 text-center">0</td>
                <td className="py-1 text-center text-orange-400">11</td>
                <td className="py-1 text-cyan-400">10</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-1 text-cyan-400">01</td>
                <td className="py-1 text-center">1</td>
                <td className="py-1 text-center text-orange-400">00</td>
                <td className="py-1 text-cyan-400">11</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-1 text-cyan-400">10</td>
                <td className="py-1 text-center">0</td>
                <td className="py-1 text-center text-orange-400">10</td>
                <td className="py-1 text-cyan-400">00</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-1 text-cyan-400">10</td>
                <td className="py-1 text-center">1</td>
                <td className="py-1 text-center text-orange-400">01</td>
                <td className="py-1 text-cyan-400">01</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-1 text-cyan-400">11</td>
                <td className="py-1 text-center">0</td>
                <td className="py-1 text-center text-orange-400">01</td>
                <td className="py-1 text-cyan-400">10</td>
              </tr>
              <tr>
                <td className="py-1 text-cyan-400">11</td>
                <td className="py-1 text-center">1</td>
                <td className="py-1 text-center text-orange-400">10</td>
                <td className="py-1 text-cyan-400">11</td>
              </tr>
            </tbody>
          </table>
          <p className="text-slate-500 text-xs mt-2">
            State = [m<sub>-2</sub>, m<sub>-1</sub>], the two most recent bits in the shift register
          </p>
        </div>

        {/* Educational Notes */}
        <div className="bg-cyan-900/20 p-4 rounded-lg border border-cyan-800">
          <h4 className="text-cyan-400 font-medium mb-2">Key Insights</h4>
          <ul className="space-y-2 text-slate-300">
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>
                <strong>Memory</strong> enables better error correction than block
                codes of the same rate
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>
                <strong>Viterbi algorithm</strong> finds the maximum likelihood
                sequence in O(n × 2<sup>K</sup>) time
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>
                <strong>Tail bits</strong> (zeros) are added to return encoder to
                state 00 for proper termination
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>
                <strong>Free distance</strong> determines the asymptotic error
                correction performance
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
