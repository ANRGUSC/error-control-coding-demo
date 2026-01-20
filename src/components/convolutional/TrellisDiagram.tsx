import { useRef, useEffect } from 'react';
import { STATES, getStateTransitions, getBranchLabel } from '../../utils/convolutional';
import type { TrellisNode, EncodingStep } from '../../types';

interface TrellisDiagramProps {
  steps: EncodingStep[];
  currentStep: number;
  trellisNodes?: TrellisNode[][];
  showViterbi?: boolean;
  width?: number;
  height?: number;
}

export function TrellisDiagram({
  steps,
  currentStep,
  trellisNodes,
  showViterbi = false,
  width = 700,
  height = 320,
}: TrellisDiagramProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // High DPI support
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    // Clear canvas
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    // Colors
    const colors = {
      cyan: '#22d3ee',
      orange: '#fb923c',
      slate400: '#94a3b8',
      slate500: '#64748b',
      slate600: '#475569',
      slate700: '#334155',
      slate800: '#1e293b',
      green: '#4ade80',
      red: '#f87171',
    };

    // Layout
    const margin = { top: 50, right: 40, bottom: 40, left: 60 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;

    const numTimeSteps = Math.max(steps.length + 1, 6);
    const timeSpacing = plotWidth / (numTimeSteps - 1);
    const stateSpacing = plotHeight / (STATES.length - 1);

    // Helper functions
    const getX = (t: number) => margin.left + t * timeSpacing;
    const getY = (stateIdx: number) => margin.top + stateIdx * stateSpacing;

    // Get transitions
    const transitions = getStateTransitions();

    // Draw title
    ctx.fillStyle = colors.slate400;
    ctx.font = '14px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Trellis Diagram', width / 2, 20);

    // Draw state labels on left
    ctx.fillStyle = colors.slate400;
    ctx.font = '14px monospace';
    ctx.textAlign = 'right';
    STATES.forEach((state, idx) => {
      ctx.fillText(state, margin.left - 15, getY(idx) + 5);
    });

    // Draw time labels on bottom
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.slate500;
    ctx.font = '12px Inter, system-ui, sans-serif';
    for (let t = 0; t < numTimeSteps; t++) {
      ctx.fillText(`t=${t}`, getX(t), height - 15);
    }

    // Draw state nodes for each time step
    for (let t = 0; t < numTimeSteps; t++) {
      STATES.forEach((state, stateIdx) => {
        const x = getX(t);
        const y = getY(stateIdx);

        // Determine if this node is active
        let isActive = false;
        let pathMetric: number | null = null;

        if (t === 0 && stateIdx === 0) {
          isActive = true;
        } else if (t <= currentStep && t > 0) {
          // Check if we passed through this state
          const stepIdx = t - 1;
          if (stepIdx < steps.length) {
            const step = steps[stepIdx];
            const newRegState = step.newRegister.join('');
            if (
              (t === currentStep && newRegState === state) ||
              (t < currentStep && steps[t]?.register.join('') === state)
            ) {
              isActive = true;
            }
          }
        }

        // If showing Viterbi, get path metric
        if (showViterbi && trellisNodes && trellisNodes[t]) {
          const node = trellisNodes[t][stateIdx];
          if (node && node.pathMetric !== Infinity) {
            pathMetric = node.pathMetric;
          }
        }

        // Draw node
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);

        if (isActive || pathMetric !== null) {
          ctx.fillStyle = colors.slate700;
          ctx.strokeStyle = isActive ? colors.green : colors.cyan;
          ctx.lineWidth = isActive ? 3 : 2;
        } else {
          ctx.fillStyle = colors.slate800;
          ctx.strokeStyle = colors.slate600;
          ctx.lineWidth = 1;
        }

        ctx.fill();
        ctx.stroke();

        // Draw path metric if available
        if (pathMetric !== null) {
          ctx.fillStyle = colors.orange;
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(String(pathMetric), x, y - 18);
        }
      });
    }

    // Draw transitions (branches)
    for (let t = 0; t < numTimeSteps - 1; t++) {
      const x1 = getX(t);
      const x2 = getX(t + 1);

      // Determine which transitions to highlight
      let highlightTransition: { from: string; to: string } | null = null;
      if (t < currentStep && t < steps.length) {
        const step = steps[t];
        const fromState = step.register.join('');
        const toState = step.newRegister.join('');
        highlightTransition = { from: fromState, to: toState };
      }

      // Draw all possible transitions for this time step
      for (const trans of transitions) {
        const fromIdx = STATES.indexOf(trans.fromState);
        const toIdx = STATES.indexOf(trans.toState);
        const y1 = getY(fromIdx);
        const y2 = getY(toIdx);

        const isHighlighted =
          highlightTransition &&
          highlightTransition.from === trans.fromState &&
          highlightTransition.to === trans.toState;

        // Set line style based on input bit
        if (trans.inputBit === 0) {
          ctx.setLineDash([]);
          ctx.strokeStyle = isHighlighted ? colors.green : colors.cyan;
        } else {
          ctx.setLineDash([5, 5]);
          ctx.strokeStyle = isHighlighted ? colors.green : colors.orange;
        }

        ctx.lineWidth = isHighlighted ? 3 : 1;
        ctx.globalAlpha = isHighlighted ? 1 : 0.4;

        // Draw line
        ctx.beginPath();
        ctx.moveTo(x1 + 12, y1);
        ctx.lineTo(x2 - 12, y2);
        ctx.stroke();

        // Draw branch label for highlighted transition
        if (isHighlighted) {
          const midX = (x1 + x2) / 2;
          const midY = (y1 + y2) / 2;
          ctx.fillStyle = colors.green;
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.globalAlpha = 1;
          ctx.fillText(getBranchLabel(trans), midX, midY - 8);
        }

        ctx.globalAlpha = 1;
      }
    }

    ctx.setLineDash([]);

    // Draw legend
    const legendY = height - 35;
    ctx.font = '11px Inter, system-ui, sans-serif';

    // Input 0 (solid line)
    ctx.strokeStyle = colors.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin.left, legendY);
    ctx.lineTo(margin.left + 30, legendY);
    ctx.stroke();
    ctx.fillStyle = colors.slate400;
    ctx.textAlign = 'left';
    ctx.fillText('Input 0', margin.left + 35, legendY + 4);

    // Input 1 (dashed line)
    ctx.strokeStyle = colors.orange;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(margin.left + 100, legendY);
    ctx.lineTo(margin.left + 130, legendY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillText('Input 1', margin.left + 135, legendY + 4);

    // Branch label format
    ctx.fillStyle = colors.slate500;
    ctx.fillText('Branch labels: input/output', margin.left + 220, legendY + 4);

  }, [steps, currentStep, trellisNodes, showViterbi, width, height]);

  return (
    <div className="panel">
      <h3 className="panel-title">Trellis Diagram</h3>
      <div className="flex justify-center overflow-x-auto">
        <canvas
          ref={canvasRef}
          className="rounded-lg"
          style={{ backgroundColor: '#0f172a' }}
        />
      </div>
      <div className="mt-2 text-sm text-slate-500 text-center">
        States: 00, 01, 10, 11 (representing shift register contents [m-2, m-1])
      </div>
    </div>
  );
}
