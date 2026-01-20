import { useState, useCallback } from 'react';
import { ConvControls } from './ConvControls';
import { ShiftRegisterCanvas } from './ShiftRegisterCanvas';
import { TrellisDiagram } from './TrellisDiagram';
import { EncodedOutputDisplay } from './EncodedOutputDisplay';
import { ViterbiDecoder } from './ViterbiDecoder';
import { ConvEquations } from './ConvEquations';
import { encode, viterbiDecode } from '../../utils/convolutional';
import { flipBitAt } from '../../utils/binary';
import type { ConvState, EncodingStep } from '../../types';

const initialState: ConvState = {
  input: [1, 0, 1, 1],
  register: [0, 0],
  encoded: [],
  steps: [],
  currentStep: 0,
  received: [],
  decoded: [],
  trellisPath: [],
  pathMetrics: [],
  isEncoding: false,
  isDecoding: false,
};

export function ConvTab() {
  const [state, setState] = useState<ConvState>(initialState);
  const [hasEncoded, setHasEncoded] = useState(false);
  const [hasDecoded, setHasDecoded] = useState(false);

  const handleInputChange = useCallback((input: number[]) => {
    setState((prev) => ({
      ...prev,
      input,
    }));
  }, []);

  const handleEncodeAll = useCallback(() => {
    setState((prev) => {
      const { encoded, steps } = encode(prev.input, true);
      // Also run Viterbi decoder immediately
      const { decoded, trellis, pathMetrics } = viterbiDecode(
        encoded,
        prev.input.length
      );
      return {
        ...prev,
        encoded,
        steps,
        received: [...encoded],
        currentStep: steps.length,
        isEncoding: false,
        decoded,
        trellisPath: trellis,
        pathMetrics,
        isDecoding: true,
      };
    });
    setHasEncoded(true);
    setHasDecoded(true);
  }, []);

  const handleStep = useCallback(() => {
    setState((prev) => {
      // If not yet started encoding, initialize
      if (!prev.isEncoding && prev.currentStep === 0) {
        const { encoded, steps } = encode(prev.input, true);
        return {
          ...prev,
          encoded,
          steps,
          received: [...encoded],
          currentStep: 1,
          isEncoding: true,
        };
      }

      // If already encoding, advance to next step
      if (prev.isEncoding && prev.currentStep < prev.steps.length) {
        const newStep = prev.currentStep + 1;
        const isDone = newStep >= prev.steps.length;

        if (isDone) {
          setHasEncoded(true);
        }

        return {
          ...prev,
          currentStep: newStep,
          isEncoding: !isDone,
        };
      }

      return prev;
    });
  }, []);

  const handleReset = useCallback(() => {
    setState((prev) => ({
      ...initialState,
      input: prev.input,
    }));
    setHasEncoded(false);
    setHasDecoded(false);
  }, []);

  const handleBitFlip = useCallback((position: number) => {
    // Flip the bit and immediately re-run Viterbi decoder
    setState((prev) => {
      const newReceived = flipBitAt(prev.received, position);
      const { decoded, trellis, pathMetrics } = viterbiDecode(
        newReceived,
        prev.input.length
      );
      return {
        ...prev,
        received: newReceived,
        decoded,
        trellisPath: trellis,
        pathMetrics,
        isDecoding: true,
      };
    });
    setHasDecoded(true);
  }, []);

  const handleDecode = useCallback(() => {
    // Use functional setState to access current state values
    // This ensures we always decode the latest received sequence
    setState((prev) => {
      const { decoded, trellis, pathMetrics } = viterbiDecode(
        prev.received,
        prev.input.length
      );
      return {
        ...prev,
        decoded,
        trellisPath: trellis,
        pathMetrics,
        isDecoding: true,
      };
    });
    setHasDecoded(true);
  }, []);

  const currentStepData: EncodingStep | null =
    state.steps.length > 0 && state.currentStep > 0
      ? state.steps[state.currentStep - 1]
      : null;

  const currentInputBit: number | null =
    state.steps.length > 0 && state.currentStep > 0
      ? state.steps[state.currentStep - 1]?.inputBit ?? null
      : null;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-cyan-400">
          (2,1,3) Convolutional Code
        </h2>
        <p className="text-slate-400 mt-1">
          Rate 1/2, constraint length 3, with Viterbi decoding
        </p>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left column: Controls and Shift Register */}
        <div className="space-y-6">
          <ConvControls
            input={state.input}
            onInputChange={handleInputChange}
            onEncode={handleEncodeAll}
            onStep={handleStep}
            onReset={handleReset}
            onDecode={handleDecode}
            currentStep={state.currentStep}
            maxSteps={state.steps.length || state.input.length + 2}
            isEncoding={state.isEncoding}
            hasEncoded={hasEncoded}
          />
          <ShiftRegisterCanvas
            currentStep={currentStepData}
            inputBit={currentInputBit}
          />
        </div>

        {/* Right column: Output and Trellis */}
        <div className="space-y-6">
          <EncodedOutputDisplay
            encoded={state.encoded}
            received={state.received}
            onBitFlip={handleBitFlip}
            inputLength={state.input.length}
            currentStep={state.currentStep}
            hasEncoded={hasEncoded}
          />
        </div>
      </div>

      {/* Full-width Trellis Diagram */}
      <TrellisDiagram
        steps={state.steps}
        currentStep={state.currentStep}
        trellisNodes={hasDecoded ? state.trellisPath : undefined}
        showViterbi={hasDecoded}
      />

      {/* Viterbi Decoder Results */}
      {hasEncoded && (
        <ViterbiDecoder
          decoded={state.decoded}
          originalInput={state.input}
          trellis={state.trellisPath}
          pathMetrics={state.pathMetrics}
          hasDecoded={hasDecoded}
        />
      )}

      {/* Equations section */}
      <ConvEquations />
    </div>
  );
}
