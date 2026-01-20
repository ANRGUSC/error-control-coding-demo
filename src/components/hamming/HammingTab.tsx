import { useState, useCallback } from 'react';
import { HammingControls } from './HammingControls';
import { HammingEncoder } from './HammingEncoder';
import { CodewordDisplay } from './CodewordDisplay';
import { HammingDecoder } from './HammingDecoder';
import { HammingEquations } from './HammingEquations';
import { encode, decode } from '../../utils/hamming';
import { flipBitAt } from '../../utils/binary';
import type { HammingState } from '../../types';

const initialState: HammingState = {
  message: [0, 0, 0, 0],
  codeword: [],
  received: [],
  syndrome: [0, 0, 0],
  errorPosition: 0,
  corrected: [],
  decoded: [],
  hasError: false,
};

export function HammingTab() {
  const [state, setState] = useState<HammingState>(initialState);
  const [isEncoded, setIsEncoded] = useState(false);

  const handleMessageChange = useCallback((message: number[]) => {
    setState((prev) => ({
      ...prev,
      message,
    }));
  }, []);

  const handleEncode = useCallback(() => {
    const codeword = encode(state.message);
    const decodeResult = decode(codeword);

    setState((prev) => ({
      ...prev,
      codeword,
      received: [...codeword],
      syndrome: decodeResult.syndrome,
      errorPosition: decodeResult.errorPosition,
      corrected: decodeResult.corrected,
      decoded: decodeResult.decoded,
      hasError: decodeResult.hasError,
    }));
    setIsEncoded(true);
  }, [state.message]);

  const handleBitFlip = useCallback((position: number) => {
    setState((prev) => {
      const newReceived = flipBitAt(prev.received, position);
      const decodeResult = decode(newReceived);

      // Calculate actual error position by comparing with original codeword
      let actualErrorPosition = 0;
      for (let i = 0; i < prev.codeword.length; i++) {
        if (newReceived[i] !== prev.codeword[i]) {
          actualErrorPosition = i + 1;
          break;
        }
      }

      return {
        ...prev,
        received: newReceived,
        syndrome: decodeResult.syndrome,
        errorPosition: actualErrorPosition,
        corrected: decodeResult.corrected,
        decoded: decodeResult.decoded,
        hasError: actualErrorPosition > 0,
      };
    });
  }, []);

  const handleReset = useCallback(() => {
    setState(initialState);
    setIsEncoded(false);
  }, []);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-cyan-400">
          Hamming (7,4) Block Code
        </h2>
        <p className="text-slate-400 mt-1">
          Single-error correcting, double-error detecting linear block code
        </p>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column: Controls and Encoding */}
        <div className="space-y-6">
          <HammingControls
            message={state.message}
            onMessageChange={handleMessageChange}
            onEncode={handleEncode}
            onReset={handleReset}
            isEncoded={isEncoded}
          />
          <HammingEncoder
            message={state.message}
            codeword={state.codeword}
            isEncoded={isEncoded}
          />
        </div>

        {/* Right column: Codeword and Decoding */}
        <div className="space-y-6">
          <CodewordDisplay
            codeword={state.codeword}
            received={state.received}
            onBitFlip={handleBitFlip}
            isEncoded={isEncoded}
            errorPosition={state.errorPosition}
          />
          <HammingDecoder
            received={state.received}
            syndrome={state.syndrome}
            errorPosition={state.errorPosition}
            corrected={state.corrected}
            decoded={state.decoded}
            originalMessage={state.message}
            isEncoded={isEncoded}
          />
        </div>
      </div>

      {/* Equations section */}
      <HammingEquations />
    </div>
  );
}
