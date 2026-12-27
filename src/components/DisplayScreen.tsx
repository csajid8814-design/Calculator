import React, { useState } from 'react';
import { AlertCircle, Check, Copy, LineChart } from 'lucide-react';
import {
  AngleMode,
  NotationMode,
  formatNumber,
  formatRawNumber,
} from '../utils/mathEngine';

interface DisplayScreenProps {
  expression: string;
  onExpressionChange: (next: string) => void;
  onSubmit: () => void;
  result: number | null;
  previewValue: number | null;
  error: string | null;
  angleMode: AngleMode;
  onAngleModeChange: (mode: AngleMode) => void;
  notationMode: NotationMode;
  onNotationModeChange: (mode: NotationMode) => void;
  memoryValue: number;
  isSecond: boolean;
  isHyp: boolean;
  hasX: boolean;
  onPlotExpression: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

export const DisplayScreen: React.FC<DisplayScreenProps> = ({
  expression,
  onExpressionChange,
  onSubmit,
  result,
  previewValue,
  error,
  angleMode,
  onAngleModeChange,
  notationMode,
  onNotationModeChange,
  memoryValue,
  isSecond,
  isHyp,
  hasX,
  onPlotExpression,
  inputRef,
}) => {
  const [copied, setCopied] = useState(false);

  const displayNumeric = result !== null ? formatNumber(result, notationMode) : '0';

  const handleCopy = async () => {
    const textToCopy =
      result !== null ? formatRawNumber(result) : expression || '0';
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  // Dynamic font sizing for long outputs so numerals never clip
  const mainLength = displayNumeric.length;
  const mainFontClass =
    mainLength > 20
      ? 'text-xl sm:text-2xl'
      : mainLength > 14
        ? 'text-2xl sm:text-3xl'
        : 'text-3xl sm:text-4xl';

  return (
    <div className="bg-[var(--bg-display)] border border-[var(--border-strong)] rounded-xl p-4 sm:p-5 flex flex-col gap-3 transition-colors">
      {/* Top Calibration Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          {/* Angle Mode Segmented Control */}
          <div
            className="inline-flex items-center bg-[var(--bg-control)] border border-[var(--border-strong)] rounded-lg p-0.5"
            role="group"
            aria-label="Angle unit"
          >
            {(['DEG', 'RAD', 'GRAD'] as AngleMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onAngleModeChange(mode)}
                className={`px-2.5 py-1 text-[11px] font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
                  angleMode === mode
                    ? 'bg-[var(--bg-control-hover)] text-amber-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Notation Mode Segmented Control */}
          <div
            className="inline-flex items-center bg-[var(--bg-control)] border border-[var(--border-strong)] rounded-lg p-0.5"
            role="group"
            aria-label="Number notation"
          >
            {(['NORM', 'SCI', 'ENG'] as NotationMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onNotationModeChange(mode)}
                className={`px-2.5 py-1 text-[11px] font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-500 ${
                  notationMode === mode
                    ? 'bg-[var(--bg-control-hover)] text-cyan-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Unboxed Text Metadata Indicators */}
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          {isSecond && (
            <>
              <span className="text-amber-400 font-semibold">2nd</span>
              {(isHyp || memoryValue !== 0) && (
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
              )}
            </>
          )}
          {isHyp && (
            <>
              <span className="text-cyan-400 font-semibold">HYP</span>
              {memoryValue !== 0 && (
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
              )}
            </>
          )}
          {memoryValue !== 0 && (
            <span className="text-slate-300 tabular-nums" title="Stored Memory">
              M = {formatNumber(memoryValue, 'NORM')}
            </span>
          )}
          {!isSecond && !isHyp && memoryValue === 0 && (
            <span className="text-slate-500">M = 0</span>
          )}
        </div>
      </div>

      {/* Editable Expression Input */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="calc-expression-input" className="sr-only">
          Mathematical Expression
        </label>
        <input
          id="calc-expression-input"
          ref={inputRef}
          type="text"
          value={expression}
          onChange={(e) => onExpressionChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onSubmit();
            }
          }}
          placeholder="Enter expression, e.g. sin(45) + 2^3"
          spellCheck={false}
          autoComplete="off"
          className="w-full bg-transparent text-right font-mono text-base sm:text-lg text-slate-300 placeholder:text-slate-600 focus:outline-none tracking-wide"
        />

        {/* Secondary Live Preview / Error / Variable Plot Action */}
        <div className="min-h-[24px] flex items-center justify-end gap-3 text-xs sm:text-sm font-mono">
          {error ? (
            <span className="inline-flex items-center gap-1.5 text-rose-400">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </span>
          ) : hasX && expression.trim().length > 0 ? (
            <button
              type="button"
              onClick={onPlotExpression}
              className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              <LineChart className="w-3.5 h-3.5 shrink-0" />
              <span>Plot f(x) in Graph Inspector</span>
            </button>
          ) : previewValue !== null && expression.trim().length > 0 ? (
            <span className="text-slate-400 tabular-nums truncate max-w-full">
              = {formatNumber(previewValue, notationMode)}
            </span>
          ) : (
            <span className="text-slate-600">Ready</span>
          )}
        </div>
      </div>

      {/* Primary Numeric Readout */}
      <div className="flex items-end justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={handleCopy}
          title="Copy result to clipboard"
          aria-label="Copy result"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-100 hover:bg-[var(--bg-control)] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>

        <div
          className={`font-mono font-semibold tabular-nums text-right text-slate-50 leading-none tracking-tight overflow-x-auto max-w-full py-1 ${mainFontClass}`}
          aria-live="polite"
        >
          {displayNumeric}
        </div>
      </div>
    </div>
  );
};
