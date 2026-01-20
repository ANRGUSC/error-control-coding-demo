import { useState } from 'react';

interface ConvControlsProps {
  input: number[];
  onInputChange: (input: number[]) => void;
  onEncode: () => void;
  onStep: () => void;
  onReset: () => void;
  onDecode: () => void;
  currentStep: number;
  maxSteps: number;
  isEncoding: boolean;
  hasEncoded: boolean;
}

export function ConvControls({
  input,
  onInputChange,
  onEncode,
  onStep,
  onReset,
  onDecode,
  currentStep,
  maxSteps,
  isEncoding,
  hasEncoded,
}: ConvControlsProps) {
  const [inputText, setInputText] = useState(input.join(''));

  const handleTextInput = (value: string) => {
    const filtered = value.replace(/[^01]/g, '').slice(0, 8);
    setInputText(filtered);

    if (filtered.length > 0) {
      const newInput = filtered.split('').map(Number);
      onInputChange(newInput);
    }
  };

  const handleBitClick = (index: number) => {
    const newInput = [...input];
    newInput[index] = newInput[index] === 0 ? 1 : 0;
    onInputChange(newInput);
    setInputText(newInput.join(''));
  };

  const handleAddBit = (bit: number) => {
    if (input.length < 8) {
      const newInput = [...input, bit];
      onInputChange(newInput);
      setInputText(newInput.join(''));
    }
  };

  const handleRemoveBit = () => {
    if (input.length > 0) {
      const newInput = input.slice(0, -1);
      onInputChange(newInput);
      setInputText(newInput.join(''));
    }
  };

  const handleRandomize = () => {
    const length = Math.floor(Math.random() * 4) + 4; // 4-7 bits
    const randomInput = Array.from({ length }, () => Math.round(Math.random()));
    onInputChange(randomInput);
    setInputText(randomInput.join(''));
  };

  return (
    <div className="panel">
      <h3 className="panel-title">Input Sequence</h3>

      <div className="space-y-4">
        {/* Bit input display */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-slate-400 text-sm">Input bits:</span>
            <span className="text-slate-500 text-sm">
              ({input.length} bits, max 8)
            </span>
          </div>
          <div className="flex gap-2 flex-wrap items-center">
            {input.map((bit, idx) => (
              <button
                key={idx}
                onClick={() => handleBitClick(idx)}
                className="bit-button bit-button-data bit-button-clickable"
                title="Click to toggle"
                disabled={isEncoding}
              >
                {bit}
              </button>
            ))}
            {input.length < 8 && !isEncoding && (
              <>
                <button
                  onClick={() => handleAddBit(0)}
                  className="w-10 h-10 rounded-lg border-2 border-dashed border-slate-600 text-slate-500 hover:border-cyan-500 hover:text-cyan-400 transition-colors"
                  title="Add 0"
                >
                  +0
                </button>
                <button
                  onClick={() => handleAddBit(1)}
                  className="w-10 h-10 rounded-lg border-2 border-dashed border-slate-600 text-slate-500 hover:border-cyan-500 hover:text-cyan-400 transition-colors"
                  title="Add 1"
                >
                  +1
                </button>
              </>
            )}
            {input.length > 0 && !isEncoding && (
              <button
                onClick={handleRemoveBit}
                className="w-10 h-10 rounded-lg border-2 border-slate-600 text-slate-400 hover:border-red-500 hover:text-red-400 transition-colors"
                title="Remove last bit"
              >
                ←
              </button>
            )}
          </div>
        </div>

        {/* Text input */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-sm w-20">Or type:</span>
          <input
            type="text"
            value={inputText}
            onChange={(e) => handleTextInput(e.target.value)}
            placeholder="1011"
            className="w-32 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg font-mono text-center text-cyan-400 focus:outline-none focus:border-cyan-500"
            maxLength={8}
            disabled={isEncoding}
          />
          <span className="text-slate-500 text-sm">(4-8 bits recommended)</span>
        </div>

        {/* Step counter */}
        {isEncoding && (
          <div className="flex items-center gap-4 py-2 px-3 bg-slate-900 rounded-lg">
            <span className="text-slate-400 text-sm">Encoding step:</span>
            <span className="font-mono text-cyan-400">
              {currentStep} / {maxSteps}
            </span>
            <div className="flex-1 bg-slate-700 rounded-full h-2">
              <div
                className="bg-cyan-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(currentStep / maxSteps) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3 pt-2 flex-wrap">
          {!isEncoding && !hasEncoded && (
            <>
              <button
                onClick={onEncode}
                disabled={input.length === 0}
                className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
              >
                Encode All
              </button>
              <button
                onClick={onStep}
                disabled={input.length === 0}
                className="px-6 py-2 bg-orange-600 hover:bg-orange-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
              >
                Step Through
              </button>
            </>
          )}

          {isEncoding && currentStep < maxSteps && (
            <button
              onClick={onStep}
              className="px-6 py-2 bg-orange-600 hover:bg-orange-500 text-white font-medium rounded-lg transition-colors"
            >
              Next Step
            </button>
          )}

          {hasEncoded && !isEncoding && (
            <button
              onClick={onDecode}
              className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white font-medium rounded-lg transition-colors"
            >
              Run Viterbi Decoder
            </button>
          )}

          <button
            onClick={handleRandomize}
            disabled={isEncoding}
            className="px-4 py-2 bg-slate-600 hover:bg-slate-500 disabled:opacity-50 text-white font-medium rounded-lg transition-colors"
          >
            Random
          </button>

          {(isEncoding || hasEncoded) && (
            <button
              onClick={onReset}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium rounded-lg transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
