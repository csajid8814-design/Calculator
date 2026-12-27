import React, { useState } from 'react';
import { SCIENTIFIC_CONSTANTS, ConstantItem } from '../data/constants';
import { formatNumber, formatRawNumber, NotationMode } from '../utils/mathEngine';

interface ConstantsPanelProps {
  onInsertValue: (val: string) => void;
  memoryValue: number;
  lastAns: number | null;
  notationMode: NotationMode;
}

type CategoryFilter = 'All' | 'Mathematics' | 'Physics' | 'Chemistry';

export const ConstantsPanel: React.FC<ConstantsPanelProps> = ({
  onInsertValue,
  memoryValue,
  lastAns,
  notationMode,
}) => {
  const [filter, setFilter] = useState<CategoryFilter>('All');

  const items =
    filter === 'All'
      ? SCIENTIFIC_CONSTANTS
      : SCIENTIFIC_CONSTANTS.filter((c) => c.category === filter);

  const handleSelectConstant = (c: ConstantItem) => {
    if (c.id === 'pi') onInsertValue('π');
    else if (c.id === 'e') onInsertValue('e');
    else if (c.id === 'phi') onInsertValue('φ');
    else onInsertValue(c.numericValue.toString());
  };

  return (
    <div className="flex flex-col h-full">
      {/* Active Registers Summary */}
      <div className="grid grid-cols-2 divide-x divide-[var(--border-subtle)] border-b border-[var(--border-subtle)] bg-[var(--bg-panel-alt)]">
        <button
          type="button"
          onClick={() => onInsertValue(formatRawNumber(memoryValue))}
          className="px-4 py-2.5 text-left hover:bg-[var(--bg-hover-row)] transition-colors cursor-pointer"
        >
          <div className="text-[11px] font-medium text-slate-400">Memory (M)</div>
          <div className="font-mono text-sm font-semibold text-amber-400 tabular-nums truncate mt-0.5">
            {formatNumber(memoryValue, notationMode)}
          </div>
        </button>

        <button
          type="button"
          disabled={lastAns === null}
          onClick={() => {
            if (lastAns !== null) onInsertValue('Ans');
          }}
          className="px-4 py-2.5 text-left hover:bg-[var(--bg-hover-row)] disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
        >
          <div className="text-[11px] font-medium text-slate-400">Last Answer (Ans)</div>
          <div className="font-mono text-sm font-semibold text-cyan-400 tabular-nums truncate mt-0.5">
            {lastAns !== null ? formatNumber(lastAns, notationMode) : '—'}
          </div>
        </button>
      </div>

      {/* Category Filter */}
      <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] flex items-center gap-1">
        {(['All', 'Mathematics', 'Physics', 'Chemistry'] as CategoryFilter[]).map(
          (cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                filter === cat
                  ? 'bg-[var(--bg-control-hover)] text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          )
        )}
      </div>

      {/* Constants List */}
      <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelectConstant(item)}
            className="w-full px-4 py-3 text-left hover:bg-[var(--bg-hover-row)] transition-colors flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-semibold text-amber-400 w-6 shrink-0">
                  {item.symbol}
                </span>
                <span className="text-sm font-medium text-slate-200 truncate">
                  {item.name}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 pl-8">
                {item.category} · {item.unit}
              </div>
            </div>

            <span className="font-mono text-xs font-medium text-slate-300 tabular-nums shrink-0">
              {item.value}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
