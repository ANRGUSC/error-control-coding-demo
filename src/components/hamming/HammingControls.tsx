import { useState } from 'react';

interface HammingControlsProps {
  message: number[];
  onMessageChange: (message: number[]) => void;
  onEncode: () => void;
  onReset: () => void;
  isEncoded: boolean;
}

export function HammingControls({
  message,
  onMessageChange,
  onEncode,
  onReset,
  isEncoded,
}: HammingControlsProps) {
  const [inputText, setInputText] = useState(message.join(''));

  const handleBitClick = (index: number) => {
    const newMessage = [...message];
    newMessage[index] = newMessage[index] === 0 ? 1 : 0;
    onMessageChange(newMessage);
    setInputText(newMessage.join(''));
  };

  const handleTextInput = (value: string) => {
    // Only allow 0s and 1s, max 4 characters
    const filtered = value.replace(/[^01]/g, '').slice(0, 4);
    setInputText(filtered);

    if (filtered.length === 4) {
      const newMessage = filtered.split('').map(Number);
      onMessageChange(newMessage);
    }
  };

  const handleRandomize = () => {
    const randomMessage = Array.from({ length: 4 }, () => Math.round(Math.random()));
    onMessageChange(randomMessage);
    setInputText(randomMessage.join(''));
  };

  return (
    <div className="panel">
      <h3 className="panel-title">Input Message (4 bits)</h3>

      <div className="space-y-4">
        {/* Bit buttons */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-sm w-20">Message:</span>
          <div className="flex gap-2">
            {message.map((bit, idx) => (
              <button
                key={idx}
                onClick={() => handleBitClick(idx)}
                className="bit-button bit-button-data bit-button-clickable"
                title={`Click to toggle d${idx + 1}`}
              >
                {bit}
              </button>
            ))}
          </div>
          <span className="text-slate-500 text-sm ml-2">
            [d₁, d₂, d₃, d₄]
          </span>
        </div>

        {/* Text input */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-sm w-20">Or type:</span>
          <input
            type="text"
            value={inputText}
            onChange={(e) => handleTextInput(e.target.value)}
            placeholder="0000"
            className="w-24 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg font-mono text-center text-cyan-400 focus:outline-none focus:border-cyan-500"
            maxLength={4}
          />
          <span className="text-slate-500 text-sm">
            (4 binary digits)
          </span>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={onEncode}
            className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-lg transition-colors"
          >
            Encode
          </button>
          <button
            onClick={handleRandomize}
            className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white font-medium rounded-lg transition-colors"
          >
            Random
          </button>
          {isEncoded && (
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
