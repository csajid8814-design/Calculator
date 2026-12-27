import React from 'react';
import { Trash2, ArrowUpLeft, CornerDownLeft } from 'lucide-react';
import { AngleMode, NotationMode, formatNumber, formatRawNumber } from '../utils/mathEngine';

export interface HistoryEntry {
  id: string;
  expression: string;
  result: number;
  angleMode: AngleMode;
  timestamp: number;
}

interface HistoryPanelProps {
  history: HistoryEntry[];
  notationMode: NotationMode;
  onRecallExpression: (expr: string) => void;
  onInsertResult: (val: string) => void;
  onDeleteEntry: (id: string) => void;
  onClearHistory: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  notationMode,
  onRecallExpression,
  onInsertResult,
  onDeleteEntry,
  onClearHistory,
}) => {
  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 px-6">
        <p className="text-sm font-medium text-slate-300">No calculations recorded</p>
        <p className="text-xs text-slate-500 mt-1.5 max-w-[240px]">
          Evaluated expressions appear here for instant recall and reuse.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-subtle)]">
        <span className="text-xs font-mono text-slate-400 tabular-nums">
          {history.length} {history.length === 1 ? 'entry' : 'entries'}
        </span>
        <button
          type="button"
          onClick={onClearHistory}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear all</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
        {history.map((entry) => (
          <div
            key={entry.id}
            className="group px-4 py-3 hover:bg-[var(--bg-hover-row)] transition-colors flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
              <div className="flex items-center gap-1.5">
                <span>{entry.angleMode}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatTime(entry.timestamp)}</span>
              </div>
              <button
                type="button"
                onClick={() => onDeleteEntry(entry.id)}
                aria-label="Remove entry"
                className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-slate-500 hover:text-rose-400 transition-opacity cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onRecallExpression(entry.expression)}
              title="Load expression into editor"
              className="text-left font-mono text-xs sm:text-sm text-slate-400 hover:text-slate-100 transition-colors flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="truncate">{entry.expression}</span>
              <ArrowUpLeft className="w-3.5 h-3.5 shrink-0 opacity-0 group-hover:opacity-70 text-amber-400" />
            </button>

            <button
              type="button"
              onClick={() => onInsertResult(formatRawNumber(entry.result))}
              title="Insert result value"
              className="text-right font-mono text-base font-semibold text-slate-100 hover:text-cyan-400 tabular-nums transition-colors flex items-center justify-end gap-2 cursor-pointer"
            >
              <CornerDownLeft className="w-3 h-3 opacity-0 group-hover:opacity-70 text-cyan-400" />
              <span>= {formatNumber(entry.result, notationMode)}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
