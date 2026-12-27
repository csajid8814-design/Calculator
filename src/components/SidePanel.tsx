import React from 'react';
import { History, LineChart, Atom } from 'lucide-react';
import { AngleMode, NotationMode } from '../utils/mathEngine';
import { HistoryPanel, HistoryEntry } from './HistoryPanel';
import { GraphPanel } from './GraphPanel';
import { ConstantsPanel } from './ConstantsPanel';

export type SideTab = 'history' | 'graph' | 'constants';

interface SidePanelProps {
  activeTab: SideTab;
  onTabChange: (tab: SideTab) => void;
  history: HistoryEntry[];
  notationMode: NotationMode;
  angleMode: AngleMode;
  memoryValue: number;
  lastAns: number | null;
  graphFormula: string;
  onGraphFormulaChange: (next: string) => void;
  calculatorHasX: boolean;
  calculatorExpression: string;
  onRecallExpression: (expr: string) => void;
  onInsertValue: (val: string) => void;
  onDeleteHistoryEntry: (id: string) => void;
  onClearHistory: () => void;
}

export const SidePanel: React.FC<SidePanelProps> = ({
  activeTab,
  onTabChange,
  history,
  notationMode,
  angleMode,
  memoryValue,
  lastAns,
  graphFormula,
  onGraphFormulaChange,
  calculatorHasX,
  calculatorExpression,
  onRecallExpression,
  onInsertValue,
  onDeleteHistoryEntry,
  onClearHistory,
}) => {
  const tabs: Array<{ id: SideTab; label: string; icon: React.ReactNode }> = [
    { id: 'history', label: 'Tape', icon: <History className="w-3.5 h-3.5" /> },
    { id: 'graph', label: 'Plot f(x)', icon: <LineChart className="w-3.5 h-3.5" /> },
    { id: 'constants', label: 'Constants', icon: <Atom className="w-3.5 h-3.5" /> },
  ];

  return (
    <aside className="bg-[var(--bg-panel)] border border-[var(--border-strong)] rounded-xl flex flex-col overflow-hidden h-full min-h-[440px] transition-colors">
      {/* Tab Strip */}
      <div
        className="grid grid-cols-3 border-b border-[var(--border-strong)] bg-[var(--bg-panel-alt)]"
        role="tablist"
        aria-label="Calculator tools"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(tab.id)}
              className={`py-3 px-3 flex items-center justify-center gap-2 text-xs font-medium transition-colors border-b-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
                active
                  ? 'border-amber-500 text-slate-100 bg-[var(--bg-panel)]'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 min-h-0 flex flex-col">
        {activeTab === 'history' && (
          <HistoryPanel
            history={history}
            notationMode={notationMode}
            onRecallExpression={onRecallExpression}
            onInsertResult={onInsertValue}
            onDeleteEntry={onDeleteHistoryEntry}
            onClearHistory={onClearHistory}
          />
        )}

        {activeTab === 'graph' && (
          <GraphPanel
            formula={graphFormula}
            onFormulaChange={onGraphFormulaChange}
            angleMode={angleMode}
            calculatorHasX={calculatorHasX}
            calculatorExpression={calculatorExpression}
          />
        )}

        {activeTab === 'constants' && (
          <ConstantsPanel
            onInsertValue={onInsertValue}
            memoryValue={memoryValue}
            lastAns={lastAns}
            notationMode={notationMode}
          />
        )}
      </div>
    </aside>
  );
};
