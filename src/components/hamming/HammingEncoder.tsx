import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';
import { G } from '../../utils/hamming';

interface HammingEncoderProps {
  message: number[];
  codeword: number[];
  isEncoded: boolean;
}

export function HammingEncoder({ message, codeword, isEncoded }: HammingEncoderProps) {
  // Format matrix for KaTeX display
  const formatMatrix = (matrix: number[][]): string => {
    const rows = matrix.map(row => row.join(' & ')).join(' \\\\ ');
    return `\\begin{bmatrix} ${rows} \\end{bmatrix}`;
  };

  const formatRowVector = (vec: number[]): string => {
    return `\\begin{bmatrix} ${vec.join(' & ')} \\end{bmatrix}`;
  };

  return (
    <div className="panel">
      <h3 className="panel-title">Encoding Process</h3>

      <div className="space-y-4">
        {/* Generator Matrix */}
        <div>
          <p className="text-slate-300 text-sm mb-2">Generator Matrix G (4×7):</p>
          <div className="bg-slate-900 p-4 rounded-lg overflow-x-auto">
            <BlockMath math={`G = ${formatMatrix(G)}`} />
          </div>
          <p className="text-slate-500 text-xs mt-2">
            Columns: [d₁, d₂, d₃, d₄, p₁, p₂, p₃] (systematic form)
          </p>
        </div>

        {/* Encoding calculation */}
        <div>
          <p className="text-slate-300 text-sm mb-2">Encoding: c = m × G</p>
          <div className="bg-slate-900 p-4 rounded-lg overflow-x-auto">
            {isEncoded ? (
              <BlockMath
                math={`\\mathbf{c} = ${formatRowVector(message)} \\times G = ${formatRowVector(codeword)}`}
              />
            ) : (
              <BlockMath
                math={`\\mathbf{c} = ${formatRowVector(message)} \\times G = ?`}
              />
            )}
          </div>
        </div>

        {/* Step-by-step breakdown when encoded */}
        {isEncoded && (
          <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
            <p className="text-slate-300 text-sm mb-3">Parity bit calculation:</p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-orange-400 font-mono w-8">p₁</span>
                <span className="text-slate-400">=</span>
                <InlineMath math={`d_1 \\oplus d_2 \\oplus d_4`} />
                <span className="text-slate-400">=</span>
                <InlineMath math={`${message[0]} \\oplus ${message[1]} \\oplus ${message[3]}`} />
                <span className="text-slate-400">=</span>
                <span className="text-orange-400 font-mono">{codeword[4]}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-orange-400 font-mono w-8">p₂</span>
                <span className="text-slate-400">=</span>
                <InlineMath math={`d_1 \\oplus d_3 \\oplus d_4`} />
                <span className="text-slate-400">=</span>
                <InlineMath math={`${message[0]} \\oplus ${message[2]} \\oplus ${message[3]}`} />
                <span className="text-slate-400">=</span>
                <span className="text-orange-400 font-mono">{codeword[5]}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-orange-400 font-mono w-8">p₃</span>
                <span className="text-slate-400">=</span>
                <InlineMath math={`d_2 \\oplus d_3 \\oplus d_4`} />
                <span className="text-slate-400">=</span>
                <InlineMath math={`${message[1]} \\oplus ${message[2]} \\oplus ${message[3]}`} />
                <span className="text-slate-400">=</span>
                <span className="text-orange-400 font-mono">{codeword[6]}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
