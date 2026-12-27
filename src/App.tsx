/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, X } from 'lucide-react';
import {
  AngleMode,
  NotationMode,
  evaluateExpression,
  formatRawNumber,
  hasVariableX,
} from './utils/mathEngine';
import { DisplayScreen } from './components/DisplayScreen';
import { Keypad } from './components/Keypad';
import { SidePanel, SideTab } from './components/SidePanel';
import { HistoryEntry } from './components/HistoryPanel';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_KEYS = {
  history: 'calibron_history_v1',
  angle: 'calibron_angle_v1',
  notation: 'calibron_notation_v1',
  memory: 'calibron_memory_v1',
  graph: 'calibron_graph_v1',
  theme: 'calibron_theme_v1',
};

type BackgroundTheme = 'titanium' | 'abyssal' | 'midnight' | 'carbon';

const THEMES: Array<{ id: BackgroundTheme; label: string; color: string }> = [
  { id: 'titanium', label: 'Titanium', color: '#13161b' },
  { id: 'abyssal', label: 'Abyssal', color: '#061014' },
  { id: 'midnight', label: 'Midnight', color: '#080b18' },
  { id: 'carbon', label: 'Carbon', color: '#0c0c0e' },
];

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const BINARY_OR_POSTFIX_CHAIN = new Set([
  '+',
  '−',
  '-',
  '×',
  '*',
  '÷',
  '/',
  '^',
  '^2',
  '^3',
  '!',
  '%',
  ' mod ',
]);

export default function App() {
  const [expression, setExpression] = useState<string>('');
  const [result, setResult] = useState<number | null>(null);
  const [lastAns, setLastAns] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [justEvaluated, setJustEvaluated] = useState<boolean>(false);

  const [angleMode, setAngleMode] = useState<AngleMode>(() =>
    loadStorage<AngleMode>(STORAGE_KEYS.angle, 'DEG')
  );
  const [notationMode, setNotationMode] = useState<NotationMode>(() =>
    loadStorage<NotationMode>(STORAGE_KEYS.notation, 'NORM')
  );
  const [memoryValue, setMemoryValue] = useState<number>(() =>
    loadStorage<number>(STORAGE_KEYS.memory, 0)
  );
  const [history, setHistory] = useState<HistoryEntry[]>(() =>
    loadStorage<HistoryEntry[]>(STORAGE_KEYS.history, [])
  );
  const [graphFormula, setGraphFormula] = useState<string>(() =>
    loadStorage<string>(STORAGE_KEYS.graph, 'sin(x) * exp(-0.08 * x^2)')
  );
  const [theme, setTheme] = useState<BackgroundTheme>(() =>
    loadStorage<BackgroundTheme>(STORAGE_KEYS.theme, 'titanium')
  );

  const [isSecond, setIsSecond] = useState<boolean>(false);
  const [isHyp, setIsHyp] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<SideTab>('history');
  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const activeTheme = THEMES.find((t) => t.id === theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme && activeTheme) {
      metaTheme.setAttribute('content', activeTheme.color);
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    } catch {
      // Ignore
    }
  }, [theme]);

  // Persist preferences and tape
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.angle, JSON.stringify(angleMode));
    } catch {
      // Ignore
    }
  }, [angleMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notation, JSON.stringify(notationMode));
    } catch {
      // Ignore
    }
  }, [notationMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.memory, JSON.stringify(memoryValue));
    } catch {
      // Ignore
    }
  }, [memoryValue]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.graph, JSON.stringify(graphFormula));
    } catch {
      // Ignore
    }
  }, [graphFormula]);

  const expressionHasX = useMemo(() => hasVariableX(expression), [expression]);

  // Live non-intrusive preview as user types
  const previewValue = useMemo(() => {
    const trimmed = expression.trim();
    if (!trimmed || expressionHasX) return null;
    const res = evaluateExpression(trimmed, {
      angleMode,
      ans: lastAns ?? undefined,
    });
    return res.ok ? res.value : null;
  }, [expression, expressionHasX, angleMode, lastAns]);

  const handleExpressionChange = useCallback((next: string) => {
    setExpression(next);
    setError(null);
    setJustEvaluated(false);
  }, []);

  const handleInsert = useCallback(
    (token: string) => {
      setError(null);
      const el = inputRef.current;

      // Chaining behavior immediately after pressing '='
      if (justEvaluated) {
        setJustEvaluated(false);
        if (BINARY_OR_POSTFIX_CHAIN.has(token)) {
          const base = result !== null ? formatRawNumber(result) : 'Ans';
          const nextExpr = `${base}${token}`;
          setExpression(nextExpr);
          requestAnimationFrame(() => {
            if (el) {
              el.focus();
              el.setSelectionRange(nextExpr.length, nextExpr.length);
            }
          });
          return;
        }
        // Start fresh expression on digit, constant, or function
        setExpression(token);
        requestAnimationFrame(() => {
          if (el) {
            el.focus();
            el.setSelectionRange(token.length, token.length);
          }
        });
        return;
      }

      if (el && document.activeElement === el) {
        const start = el.selectionStart ?? expression.length;
        const end = el.selectionEnd ?? expression.length;
        const nextExpr = expression.slice(0, start) + token + expression.slice(end);
        setExpression(nextExpr);
        const nextCaret = start + token.length;
        requestAnimationFrame(() => {
          el.focus();
          el.setSelectionRange(nextCaret, nextCaret);
        });
      } else {
        const nextExpr = expression + token;
        setExpression(nextExpr);
        requestAnimationFrame(() => {
          if (el) {
            el.focus();
            el.setSelectionRange(nextExpr.length, nextExpr.length);
          }
        });
      }
    },
    [expression, justEvaluated, result]
  );

  const handleBackspace = useCallback(() => {
    setError(null);
    setJustEvaluated(false);
    const el = inputRef.current;

    if (el && document.activeElement === el) {
      const start = el.selectionStart ?? expression.length;
      const end = el.selectionEnd ?? expression.length;
      if (start !== end) {
        const nextExpr = expression.slice(0, start) + expression.slice(end);
        setExpression(nextExpr);
        requestAnimationFrame(() => {
          el.focus();
          el.setSelectionRange(start, start);
        });
      } else if (start > 0) {
        const nextExpr = expression.slice(0, start - 1) + expression.slice(start);
        setExpression(nextExpr);
        requestAnimationFrame(() => {
          el.focus();
          el.setSelectionRange(start - 1, start - 1);
        });
      }
      return;
    }

    if (expression.length > 0) {
      setExpression(expression.slice(0, -1));
    }
  }, [expression]);

  const handleClearAll = useCallback(() => {
    setExpression('');
    setResult(null);
    setError(null);
    setJustEvaluated(false);
    inputRef.current?.focus();
  }, []);

  const handleNegate = useCallback(() => {
    setError(null);
    const trimmed = expression.trim();
    if (!trimmed) {
      if (result !== null && justEvaluated) {
        const negated = -result;
        setResult(negated);
        setLastAns(negated);
        setExpression(formatRawNumber(negated));
      } else {
        setExpression('−');
      }
      return;
    }

    if (justEvaluated && result !== null) {
      const negated = -result;
      setResult(negated);
      setLastAns(negated);
      setExpression(formatRawNumber(negated));
      return;
    }

    if (trimmed.startsWith('−(') && trimmed.endsWith(')')) {
      setExpression(trimmed.slice(2, -1));
    } else if (trimmed.startsWith('-(') && trimmed.endsWith(')')) {
      setExpression(trimmed.slice(2, -1));
    } else if (trimmed.startsWith('−') || trimmed.startsWith('-')) {
      setExpression(trimmed.slice(1));
    } else if (/^[0-9.]+$/.test(trimmed)) {
      setExpression(`−${trimmed}`);
    } else {
      setExpression(`−(${trimmed})`);
    }
  }, [expression, result, justEvaluated]);

  const handlePlotExpression = useCallback(() => {
    if (expression.trim() && expressionHasX) {
      setGraphFormula(expression.trim());
    }
    setActiveTab('graph');
  }, [expression, expressionHasX]);

  const handleEvaluate = useCallback(() => {
    const trimmed = expression.trim();
    if (!trimmed) return;

    if (hasVariableX(trimmed)) {
      setGraphFormula(trimmed);
      setActiveTab('graph');
      setError(null);
      return;
    }

    const res = evaluateExpression(trimmed, {
      angleMode,
      ans: lastAns ?? undefined,
    });

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setError(null);
    setResult(res.value);
    setLastAns(res.value);
    setJustEvaluated(true);

    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      expression: trimmed,
      result: res.value,
      angleMode,
      timestamp: Date.now(),
    };
    setHistory((prev) => [entry, ...prev].slice(0, 100));
  }, [expression, angleMode, lastAns]);

  const handleMemoryAction = useCallback(
    (action: 'MC' | 'MR' | 'M+' | 'M-' | 'MS') => {
      if (action === 'MC') {
        setMemoryValue(0);
        return;
      }
      if (action === 'MR') {
        handleInsert(formatRawNumber(memoryValue));
        return;
      }

      // Determine active numeric value for M+, M-, MS
      let currentVal: number | null = null;
      if (expression.trim() && !expressionHasX) {
        const evalRes = evaluateExpression(expression, {
          angleMode,
          ans: lastAns ?? undefined,
        });
        if (evalRes.ok) currentVal = evalRes.value;
      }
      if (currentVal === null && result !== null) {
        currentVal = result;
      }
      if (currentVal === null) return;

      if (action === 'MS') setMemoryValue(currentVal);
      if (action === 'M+') setMemoryValue((prev) => prev + currentVal!);
      if (action === 'M-') setMemoryValue((prev) => prev - currentVal!);
    },
    [memoryValue, handleInsert, expression, expressionHasX, angleMode, lastAns, result]
  );

  // Global keyboard handler when user is not typing in another input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isGraphInput = target?.id === 'graph-formula-input';
      const isCalcInput = target?.id === 'calc-expression-input';

      if (isGraphInput) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (showShortcuts) {
          setShowShortcuts(false);
        } else {
          handleClearAll();
        }
        return;
      }

      if (e.key === 'Enter' || (e.key === '=' && !isCalcInput)) {
        e.preventDefault();
        handleEvaluate();
        return;
      }

      if (isCalcInput) {
        // Let the input naturally handle characters/arrows/backspace
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }

      if (/^[0-9.()^%!]$/.test(e.key)) {
        e.preventDefault();
        handleInsert(e.key);
        return;
      }

      if (e.key === '+') {
        e.preventDefault();
        handleInsert('+');
      } else if (e.key === '-') {
        e.preventDefault();
        handleInsert('−');
      } else if (e.key === '*') {
        e.preventDefault();
        handleInsert('×');
      } else if (e.key === '/') {
        e.preventDefault();
        handleInsert('÷');
      } else if (e.key === 'x' || e.key === 'X') {
        e.preventDefault();
        handleInsert('x');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleEvaluate, handleClearAll, handleBackspace, handleInsert, showShortcuts]);

  const handleRecallExpression = (expr: string) => {
    setExpression(expr);
    setError(null);
    setJustEvaluated(false);
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-slate-100 flex flex-col transition-colors">
      {/* Top Bar Contract: Brand — Workspace Navigation — Primary Action */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-header)] transition-colors">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <span className="text-base sm:text-lg font-semibold tracking-tight text-slate-100 whitespace-nowrap shrink-0">
            Calibron
          </span>

          <nav className="hidden sm:flex items-center gap-6 text-xs font-medium text-slate-400">
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'history' ? 'text-slate-100' : ''
              }`}
            >
              Tape
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('graph')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'graph' ? 'text-slate-100' : ''
              }`}
            >
              Function Plotter
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('constants')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'constants' ? 'text-slate-100' : ''
              }`}
            >
              Constants
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setShowShortcuts(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-slate-300 border border-[var(--border-strong)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
          >
            <Keyboard className="w-3.5 h-3.5 text-amber-400" />
            <span>Shortcuts</span>
          </button>
        </div>
      </header>

      {/* Main Scientific Console */}
      <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col justify-center gap-4">
        {/* Workspace Surface Theme & Mobile Install Strip */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-400">
              Scientific Console
            </span>
            <PWAInstallButton />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Theme</span>
            <div
              className="inline-flex items-center bg-[var(--bg-panel)] border border-[var(--border-strong)] rounded-lg p-0.5"
              role="group"
              aria-label="Background color theme"
            >
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
                    theme === t.id
                      ? 'bg-[var(--bg-control-hover)] text-amber-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Console: Precision Scientific Calculator */}
          <section
            aria-label="Scientific Calculator"
            className="lg:col-span-7 bg-[var(--bg-panel)] border border-[var(--border-strong)] rounded-2xl p-4 sm:p-5 flex flex-col gap-4 justify-between transition-colors"
          >
            <DisplayScreen
              expression={expression}
              onExpressionChange={handleExpressionChange}
              onSubmit={handleEvaluate}
              result={result}
              previewValue={previewValue}
              error={error}
              angleMode={angleMode}
              onAngleModeChange={setAngleMode}
              notationMode={notationMode}
              onNotationModeChange={setNotationMode}
              memoryValue={memoryValue}
              isSecond={isSecond}
              isHyp={isHyp}
              hasX={expressionHasX}
              onPlotExpression={handlePlotExpression}
              inputRef={inputRef}
            />

            <Keypad
              isSecond={isSecond}
              isHyp={isHyp}
              memoryHasValue={memoryValue !== 0}
              onToggleSecond={() => setIsSecond((prev) => !prev)}
              onToggleHyp={() => setIsHyp((prev) => !prev)}
              onInsert={handleInsert}
              onBackspace={handleBackspace}
              onClearAll={handleClearAll}
              onNegate={handleNegate}
              onEvaluate={handleEvaluate}
              onMemoryAction={handleMemoryAction}
            />
          </section>

          {/* Right Console: Tape, Plotter & Constants */}
          <div className="lg:col-span-5 flex flex-col">
            <SidePanel
              activeTab={activeTab}
              onTabChange={setActiveTab}
              history={history}
              notationMode={notationMode}
              angleMode={angleMode}
              memoryValue={memoryValue}
              lastAns={lastAns}
              graphFormula={graphFormula}
              onGraphFormulaChange={setGraphFormula}
              calculatorHasX={expressionHasX}
              calculatorExpression={expression}
              onRecallExpression={handleRecallExpression}
              onInsertValue={handleInsert}
              onDeleteHistoryEntry={(id) =>
                setHistory((prev) => prev.filter((item) => item.id !== id))
              }
              onClearHistory={() => setHistory([])}
            />
          </div>
        </div>
      </main>

      {/* Keyboard Shortcuts Modal */}
      {showShortcuts && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setShowShortcuts(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortcuts-title"
        >
          <div
            className="w-full max-w-md bg-[var(--bg-panel)] border border-[var(--border-strong)] rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)]">
              <h2 id="shortcuts-title" className="text-sm font-semibold text-slate-100">
                Keyboard &amp; Syntax Reference
              </h2>
              <button
                type="button"
                onClick={() => setShowShortcuts(false)}
                aria-label="Close shortcuts"
                className="p-1 text-slate-400 hover:text-slate-100 rounded transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
                <div className="text-slate-400">Evaluate Expression</div>
                <div className="font-mono text-slate-200 text-right">Enter</div>

                <div className="text-slate-400">Clear All (AC)</div>
                <div className="font-mono text-slate-200 text-right">Esc</div>

                <div className="text-slate-400">Delete Character</div>
                <div className="font-mono text-slate-200 text-right">Backspace</div>

                <div className="text-slate-400">Arithmetic &amp; Power</div>
                <div className="font-mono text-slate-200 text-right">+ − * / ^ % !</div>

                <div className="text-slate-400">Implicit Multiply</div>
                <div className="font-mono text-slate-200 text-right">2pi, 3sin(x)</div>

                <div className="text-slate-400">Plot Variable</div>
                <div className="font-mono text-cyan-400 text-right">x (with Enter)</div>
              </div>

              <div className="pt-3 border-t border-[#181F2E]">
                <div className="text-slate-400 mb-1.5">Supported Functions</div>
                <p className="font-mono text-[11px] text-slate-300 leading-relaxed">
                  sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, asinh, acosh,
                  atanh, ln, log, log2, exp, sqrt, cbrt, abs, root(n,x), pow(a,b),
                  nCr(n,r), nPr(n,r)
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
