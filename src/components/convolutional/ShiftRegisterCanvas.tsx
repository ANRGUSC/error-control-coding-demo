import { useRef, useEffect } from 'react';
import type { EncodingStep } from '../../types';

interface ShiftRegisterCanvasProps {
  currentStep: EncodingStep | null;
  inputBit: number | null;
  width?: number;
  height?: number;
}

export function ShiftRegisterCanvas({
  currentStep,
  inputBit,
  width = 500,
  height = 280,
}: ShiftRegisterCanvasProps) {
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
    };

    // Register positions
    const regY = 100;
    const regSpacing = 80;
    const regSize = 50;
    const startX = 120;

    // Get register values
    const register = currentStep?.register ?? [0, 0];
    const output = currentStep?.output ?? [0, 0];
    const currentInput = inputBit ?? 0;

    // Draw title
    ctx.fillStyle = colors.slate400;
    ctx.font = '14px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('(2,1,3) Convolutional Encoder', width / 2, 25);

    // Draw input arrow and bit
    ctx.strokeStyle = colors.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, regY + regSize / 2);
    ctx.lineTo(startX - 10, regY + regSize / 2);
    ctx.stroke();

    // Input arrow head
    ctx.beginPath();
    ctx.moveTo(startX - 10, regY + regSize / 2);
    ctx.lineTo(startX - 20, regY + regSize / 2 - 6);
    ctx.lineTo(startX - 20, regY + regSize / 2 + 6);
    ctx.closePath();
    ctx.fillStyle = colors.cyan;
    ctx.fill();

    // Input label
    ctx.fillStyle = colors.cyan;
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(currentInput), 50, regY + regSize / 2 + 6);
    ctx.font = '12px Inter, system-ui, sans-serif';
    ctx.fillStyle = colors.slate500;
    ctx.fillText('input', 50, regY + regSize / 2 + 25);
    ctx.fillText('m', 50, regY + regSize / 2 - 20);

    // Draw register boxes
    const drawRegister = (x: number, y: number, value: number, label: string) => {
      // Box
      ctx.fillStyle = colors.slate700;
      ctx.strokeStyle = colors.cyan;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, regSize, regSize, 8);
      ctx.fill();
      ctx.stroke();

      // Value
      ctx.fillStyle = colors.cyan;
      ctx.font = 'bold 24px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(value), x + regSize / 2, y + regSize / 2 + 8);

      // Label
      ctx.fillStyle = colors.slate500;
      ctx.font = '12px Inter, system-ui, sans-serif';
      ctx.fillText(label, x + regSize / 2, y + regSize + 20);
    };

    // Draw the three register stages (conceptually: input -> m-1 -> m-2)
    const regX1 = startX;
    const regX2 = startX + regSpacing;
    const regX3 = startX + 2 * regSpacing;

    drawRegister(regX1, regY, currentInput, 'm (input)');
    drawRegister(regX2, regY, register[1], 'm-1');
    drawRegister(regX3, regY, register[0], 'm-2');

    // Draw connections between registers
    ctx.strokeStyle = colors.slate500;
    ctx.lineWidth = 2;

    // m to m-1
    ctx.beginPath();
    ctx.moveTo(regX1 + regSize, regY + regSize / 2);
    ctx.lineTo(regX2, regY + regSize / 2);
    ctx.stroke();

    // m-1 to m-2
    ctx.beginPath();
    ctx.moveTo(regX2 + regSize, regY + regSize / 2);
    ctx.lineTo(regX3, regY + regSize / 2);
    ctx.stroke();

    // Output from m-2
    ctx.beginPath();
    ctx.moveTo(regX3 + regSize, regY + regSize / 2);
    ctx.lineTo(regX3 + regSize + 20, regY + regSize / 2);
    ctx.stroke();

    // Draw XOR gates and connections
    const xorY1 = 200; // c1 output
    const xorY2 = 240; // c2 output
    const xorX = regX2 + regSize / 2;

    // Draw XOR symbol
    const drawXOR = (x: number, y: number, label: string) => {
      const size = 20;
      ctx.strokeStyle = colors.orange;
      ctx.lineWidth = 2;

      // Circle for XOR
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx.stroke();

      // Plus inside
      ctx.beginPath();
      ctx.moveTo(x - size / 3, y);
      ctx.lineTo(x + size / 3, y);
      ctx.moveTo(x, y - size / 3);
      ctx.lineTo(x, y + size / 3);
      ctx.stroke();

      // Label
      ctx.fillStyle = colors.orange;
      ctx.font = '12px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, x + size, y + 4);
    };

    // XOR gate for c1 (g1 = [1,1,1]: m XOR m-1 XOR m-2)
    drawXOR(xorX, xorY1, `c₁ = ${output[0]}`);

    // XOR gate for c2 (g2 = [1,0,1]: m XOR m-2)
    drawXOR(xorX + 100, xorY2, `c₂ = ${output[1]}`);

    // Draw connection lines from registers to XOR gates
    ctx.strokeStyle = colors.slate600;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);

    // Connections to c1 XOR (m, m-1, m-2)
    // From m
    ctx.beginPath();
    ctx.moveTo(regX1 + regSize / 2, regY + regSize);
    ctx.lineTo(regX1 + regSize / 2, xorY1 - 30);
    ctx.lineTo(xorX - 10, xorY1 - 30);
    ctx.lineTo(xorX - 10, xorY1);
    ctx.stroke();

    // From m-1
    ctx.beginPath();
    ctx.moveTo(regX2 + regSize / 2, regY + regSize);
    ctx.lineTo(regX2 + regSize / 2, xorY1);
    ctx.stroke();

    // From m-2
    ctx.beginPath();
    ctx.moveTo(regX3 + regSize / 2, regY + regSize);
    ctx.lineTo(regX3 + regSize / 2, xorY1 - 20);
    ctx.lineTo(xorX + 10, xorY1 - 20);
    ctx.lineTo(xorX + 10, xorY1);
    ctx.stroke();

    // Connections to c2 XOR (m, m-2 only)
    // From m
    ctx.beginPath();
    ctx.moveTo(regX1 + regSize / 2 + 5, regY + regSize);
    ctx.lineTo(regX1 + regSize / 2 + 5, xorY2 + 20);
    ctx.lineTo(xorX + 90, xorY2 + 20);
    ctx.lineTo(xorX + 90, xorY2);
    ctx.stroke();

    // From m-2
    ctx.beginPath();
    ctx.moveTo(regX3 + regSize / 2 + 5, regY + regSize);
    ctx.lineTo(regX3 + regSize / 2 + 5, xorY2 + 10);
    ctx.lineTo(xorX + 110, xorY2 + 10);
    ctx.lineTo(xorX + 110, xorY2);
    ctx.stroke();

    ctx.setLineDash([]);

    // Draw generator polynomial labels
    ctx.fillStyle = colors.slate400;
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('g₁ = [1,1,1] = 7₈', 20, xorY1 + 4);
    ctx.fillText('g₂ = [1,0,1] = 5₈', 20, xorY2 + 4);

    // Output display
    ctx.fillStyle = colors.orange;
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Output: ${output[0]}${output[1]}`, width - 100, height - 20);

  }, [currentStep, inputBit, width, height]);

  return (
    <div className="panel">
      <h3 className="panel-title">Shift Register Encoder</h3>
      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          className="rounded-lg"
          style={{ backgroundColor: '#0f172a' }}
        />
      </div>
      <div className="mt-3 text-sm text-slate-500 text-center">
        Register state: [{currentStep?.register.join(', ') ?? '0, 0'}] →
        Output: [{currentStep?.output.join(', ') ?? '?, ?'}]
      </div>
    </div>
  );
}
