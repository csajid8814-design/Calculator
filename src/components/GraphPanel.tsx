import React, { useMemo, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, AlertCircle } from 'lucide-react';
import { AngleMode, evaluateExpression } from '../utils/mathEngine';
import { GRAPH_PRESETS } from '../data/constants';

interface GraphPanelProps {
  formula: string;
  onFormulaChange: (next: string) => void;
  angleMode: AngleMode;
  calculatorHasX: boolean;
  calculatorExpression: string;
}

const SVG_WIDTH = 520;
const SVG_HEIGHT = 320;
const SAMPLES = 240;

export const GraphPanel: React.FC<GraphPanelProps> = ({
  formula,
  onFormulaChange,
  angleMode,
  calculatorHasX,
  calculatorExpression,
}) => {
  const [xRange, setXRange] = useState<[number, number]>([-8, 8]);
  const [hoverSvgX, setHoverSvgX] = useState<number | null>(null);

  const [xMin, xMax] = xRange;
  // Maintain proportional y-range by default
  const spanX = xMax - xMin;
  const spanY = spanX * (SVG_HEIGHT / SVG_WIDTH);
  const yMin = -spanY / 2;
  const yMax = spanY / 2;

  const plotData = useMemo(() => {
    const points: Array<{ x: number; y: number | null }> = [];
    let hasValidPoint = false;
    let firstError: string | null = null;

    for (let i = 0; i <= SAMPLES; i++) {
      const x = xMin + (i / SAMPLES) * (xMax - xMin);
      const res = evaluateExpression(formula, { angleMode, x });
      if (res.ok) {
        hasValidPoint = true;
        points.push({ x, y: res.value });
      } else {
        if (!firstError) firstError = res.error;
        points.push({ x, y: null });
      }
    }

    // Build SVG path segments, splitting at discontinuities / asymptotes
    const paths: string[] = [];
    let currentSegment = '';
    let prevSvgY: number | null = null;

    for (const pt of points) {
      if (pt.y === null || !Number.isFinite(pt.y)) {
        if (currentSegment) {
          paths.push(currentSegment);
          currentSegment = '';
        }
        prevSvgY = null;
        continue;
      }

      const sx = ((pt.x - xMin) / (xMax - xMin)) * SVG_WIDTH;
      const sy = SVG_HEIGHT - ((pt.y - yMin) / (yMax - yMin)) * SVG_HEIGHT;

      // Detect vertical asymptote jumps or extreme out-of-bounds
      if (sy < -SVG_HEIGHT * 2 || sy > SVG_HEIGHT * 3) {
        if (currentSegment) {
          paths.push(currentSegment);
          currentSegment = '';
        }
        prevSvgY = null;
        continue;
      }

      if (prevSvgY !== null && Math.abs(sy - prevSvgY) > SVG_HEIGHT * 0.85) {
        if (currentSegment) {
          paths.push(currentSegment);
          currentSegment = '';
        }
      }

      if (!currentSegment) {
        currentSegment = `M ${sx.toFixed(2)} ${sy.toFixed(2)}`;
      } else {
        currentSegment += ` L ${sx.toFixed(2)} ${sy.toFixed(2)}`;
      }
      prevSvgY = sy;
    }
    if (currentSegment) {
      paths.push(currentSegment);
    }

    return {
      paths,
      error: hasValidPoint ? null : firstError ?? 'Invalid Expression',
    };
  }, [formula, angleMode, xMin, xMax, yMin, yMax]);

  const toSvgX = (x: number) => ((x - xMin) / (xMax - xMin)) * SVG_WIDTH;
  const toSvgY = (y: number) => SVG_HEIGHT - ((y - yMin) / (yMax - yMin)) * SVG_HEIGHT;

  // Compute grid ticks cleanly
  const step = useMemo(() => {
    const rawStep = spanX / 8;
    const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const norm = rawStep / mag;
    if (norm < 1.5) return mag;
    if (norm < 3.5) return 2 * mag;
    if (norm < 7.5) return 5 * mag;
    return 10 * mag;
  }, [spanX]);

  const xTicks = useMemo(() => {
    const ticks: number[] = [];
    const start = Math.ceil(xMin / step) * step;
    for (let v = start; v <= xMax; v += step) {
      ticks.push(Number(v.toPrecision(6)));
    }
    return ticks;
  }, [xMin, xMax, step]);

  const yTicks = useMemo(() => {
    const ticks: number[] = [];
    const start = Math.ceil(yMin / step) * step;
    for (let v = start; v <= yMax; v += step) {
      ticks.push(Number(v.toPrecision(6)));
    }
    return ticks;
  }, [yMin, yMax, step]);

  // Interactive probe evaluation
  const probe = useMemo(() => {
    if (hoverSvgX === null) return null;
    const xVal = xMin + (hoverSvgX / SVG_WIDTH) * (xMax - xMin);
    const res = evaluateExpression(formula, { angleMode, x: xVal });
    if (!res.ok) return { x: xVal, y: null, dy: null };

    const h = spanX * 1e-4;
    const resPlus = evaluateExpression(formula, { angleMode, x: xVal + h });
    const resMinus = evaluateExpression(formula, { angleMode, x: xVal - h });
    const dy =
      resPlus.ok && resMinus.ok ? (resPlus.value - resMinus.value) / (2 * h) : null;

    return {
      x: xVal,
      y: res.value,
      dy,
      svgX: hoverSvgX,
      svgY: toSvgY(res.value),
    };
  }, [hoverSvgX, xMin, xMax, spanX, formula, angleMode, yMin, yMax]);

  const handleZoom = (factor: number) => {
    const center = (xMin + xMax) / 2;
    const half = ((xMax - xMin) / 2) * factor;
    if (half < 0.05 || half > 500) return;
    setXRange([center - half, center + half]);
  };

  const handleReset = () => {
    setXRange([-8, 8]);
  };

  return (
    <div className="flex flex-col h-full p-4 gap-3">
      {/* Function Expression Bar */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="graph-formula-input"
            className="text-xs font-medium text-slate-400"
          >
            Function f(x)
          </label>
          {calculatorHasX && calculatorExpression.trim() !== formula.trim() && (
            <button
              type="button"
              onClick={() => onFormulaChange(calculatorExpression)}
              className="text-xs font-medium text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              Use current expression
            </button>
          )}
        </div>

        <div className="flex items-center bg-[var(--bg-display)] border border-[var(--border-strong)] rounded-lg px-3 py-2 gap-2 focus-within:border-cyan-500/60">
          <span className="font-mono text-xs text-cyan-400 shrink-0 select-none">
            f(x) =
          </span>
          <input
            id="graph-formula-input"
            type="text"
            value={formula}
            onChange={(e) => onFormulaChange(e.target.value)}
            placeholder="sin(x) * exp(-0.08 * x^2)"
            spellCheck={false}
            className="w-full bg-transparent font-mono text-sm text-slate-100 focus:outline-none"
          />
        </div>
      </div>

      {/* Presets & Zoom Bar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {GRAPH_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                onFormulaChange(preset.expression);
                setXRange(preset.domain);
              }}
              className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                formula === preset.expression
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                  : 'bg-[var(--bg-control)] border-[var(--border-strong)] text-slate-400 hover:text-slate-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => handleZoom(0.7)}
            aria-label="Zoom in"
            title="Zoom in"
            className="p-1.5 rounded bg-[var(--bg-control)] border border-[var(--border-strong)] text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(1.4)}
            aria-label="Zoom out"
            title="Zoom out"
            className="p-1.5 rounded bg-[var(--bg-control)] border border-[var(--border-strong)] text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset zoom"
            title="Reset domain"
            className="p-1.5 rounded bg-[var(--bg-control)] border border-[var(--border-strong)] text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* SVG Coordinate Viewport */}
      <div className="relative flex-1 min-h-[240px] bg-[var(--bg-display)] border border-[var(--border-strong)] rounded-xl overflow-hidden flex flex-col">
        {plotData.error ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-rose-400 p-4 text-center">
            <AlertCircle className="w-5 h-5" />
            <span className="text-xs font-mono">{plotData.error}</span>
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="w-full h-full cursor-crosshair select-none"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const relX = ((e.clientX - rect.left) / rect.width) * SVG_WIDTH;
              setHoverSvgX(Math.max(0, Math.min(SVG_WIDTH, relX)));
            }}
            onMouseLeave={() => setHoverSvgX(null)}
          >
            {/* Minor Grid Lines */}
            {xTicks.map((t) => {
              const sx = toSvgX(t);
              return (
                <g key={`x-${t}`}>
                  <line
                    x1={sx}
                    y1={0}
                    x2={sx}
                    y2={SVG_HEIGHT}
                    stroke={t === 0 ? 'var(--grid-axis)' : 'var(--grid-line)'}
                    strokeWidth={t === 0 ? 1.25 : 1}
                  />
                  {t !== 0 && (
                    <text
                      x={sx + 3}
                      y={toSvgY(0) > 16 && toSvgY(0) < SVG_HEIGHT - 6 ? toSvgY(0) + 12 : SVG_HEIGHT - 6}
                      fill="#64748B"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {t}
                    </text>
                  )}
                </g>
              );
            })}

            {yTicks.map((t) => {
              const sy = toSvgY(t);
              return (
                <g key={`y-${t}`}>
                  <line
                    x1={0}
                    y1={sy}
                    x2={SVG_WIDTH}
                    y2={sy}
                    stroke={t === 0 ? 'var(--grid-axis)' : 'var(--grid-line)'}
                    strokeWidth={t === 0 ? 1.25 : 1}
                  />
                  {t !== 0 && (
                    <text
                      x={toSvgX(0) > 24 && toSvgX(0) < SVG_WIDTH - 24 ? toSvgX(0) + 4 : 6}
                      y={sy - 3}
                      fill="#64748B"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {t}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Function Curve */}
            {plotData.paths.map((d, idx) => (
              <path
                key={idx}
                d={d}
                fill="none"
                stroke="#06B6D4"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}

            {/* Crosshair Probe */}
            {probe && (
              <g>
                <line
                  x1={probe.svgX}
                  y1={0}
                  x2={probe.svgX}
                  y2={SVG_HEIGHT}
                  stroke="#F59E0B"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  opacity={0.75}
                />
                {probe.y !== null &&
                  probe.svgY !== undefined &&
                  probe.svgY >= 0 &&
                  probe.svgY <= SVG_HEIGHT && (
                    <>
                      <line
                        x1={0}
                        y1={probe.svgY}
                        x2={SVG_WIDTH}
                        y2={probe.svgY}
                        stroke="#F59E0B"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                        opacity={0.45}
                      />
                      <circle
                        cx={probe.svgX}
                        cy={probe.svgY}
                        r={4.5}
                        fill="#F59E0B"
                        stroke="#090B10"
                        strokeWidth={1.5}
                      />
                    </>
                  )}
              </g>
            )}
          </svg>
        )}

        {/* Coordinate Probe HUD */}
        <div className="px-3 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-panel-alt)] flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
          {probe ? (
            <div className="flex items-center gap-3 flex-wrap">
              <span>
                x = <span className="text-slate-100">{probe.x.toFixed(3)}</span>
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>
                f(x) ={' '}
                <span className="text-cyan-400">
                  {probe.y !== null ? probe.y.toFixed(4) : 'undef'}
                </span>
              </span>
              {probe.dy !== null && Number.isFinite(probe.dy) && (
                <>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>
                    f&apos;(x) ={' '}
                    <span className="text-amber-400">{probe.dy.toFixed(3)}</span>
                  </span>
                </>
              )}
            </div>
          ) : (
            <span>Hover curve to inspect coordinates</span>
          )}
          <span className="text-slate-500">
            [{xMin.toFixed(1)}, {xMax.toFixed(1)}]
          </span>
        </div>
      </div>
    </div>
  );
};
