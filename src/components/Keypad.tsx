import React from 'react';
import { Delete } from 'lucide-react';

interface KeypadProps {
  isSecond: boolean;
  isHyp: boolean;
  memoryHasValue: boolean;
  onToggleSecond: () => void;
  onToggleHyp: () => void;
  onInsert: (token: string) => void;
  onBackspace: () => void;
  onClearAll: () => void;
  onNegate: () => void;
  onEvaluate: () => void;
  onMemoryAction: (action: 'MC' | 'MR' | 'M+' | 'M-' | 'MS') => void;
}

interface KeyDef {
  id: string;
  label: React.ReactNode;
  ariaLabel: string;
  onClick: () => void;
  variant?: 'num' | 'op' | 'fn' | 'accent' | 'danger' | 'toggle-active';
  title?: string;
}

export const Keypad: React.FC<KeypadProps> = ({
  isSecond,
  isHyp,
  memoryHasValue,
  onToggleSecond,
  onToggleHyp,
  onInsert,
  onBackspace,
  onClearAll,
  onNegate,
  onEvaluate,
  onMemoryAction,
}) => {
  const trigLabel = (base: 'sin' | 'cos' | 'tan') => {
    if (isHyp && isSecond) return `a${base}h`;
    if (isHyp) return `${base}h`;
    if (isSecond) return `a${base}`;
    return base;
  };

  const trigInsert = (base: 'sin' | 'cos' | 'tan') => {
    onInsert(`${trigLabel(base)}(`);
  };

  const scientificKeys: KeyDef[] = [
    {
      id: '2nd',
      label: '2nd',
      ariaLabel: 'Second function mode',
      onClick: onToggleSecond,
      variant: isSecond ? 'toggle-active' : 'fn',
      title: 'Toggle inverse and alternate functions',
    },
    {
      id: 'hyp',
      label: 'HYP',
      ariaLabel: 'Hyperbolic mode',
      onClick: onToggleHyp,
      variant: isHyp ? 'toggle-active' : 'fn',
      title: 'Toggle hyperbolic trig functions',
    },
    isSecond
      ? {
          id: 'mod',
          label: 'mod',
          ariaLabel: 'Modulo',
          onClick: () => onInsert(' mod '),
          variant: 'fn',
          title: 'Modulo remainder',
        }
      : {
          id: 'fact',
          label: 'n!',
          ariaLabel: 'Factorial',
          onClick: () => onInsert('!'),
          variant: 'fn',
          title: 'Factorial',
        },
    {
      id: 'sin',
      label: trigLabel('sin'),
      ariaLabel: trigLabel('sin'),
      onClick: () => trigInsert('sin'),
      variant: 'fn',
    },
    {
      id: 'cos',
      label: trigLabel('cos'),
      ariaLabel: trigLabel('cos'),
      onClick: () => trigInsert('cos'),
      variant: 'fn',
    },
    {
      id: 'tan',
      label: trigLabel('tan'),
      ariaLabel: trigLabel('tan'),
      onClick: () => trigInsert('tan'),
      variant: 'fn',
    },
    isSecond
      ? {
          id: 'exp',
          label: (
            <span>
              e<sup className="text-[10px]">x</sup>
            </span>
          ),
          ariaLabel: 'e to the power of x',
          onClick: () => onInsert('exp('),
          variant: 'fn',
        }
      : {
          id: 'ln',
          label: 'ln',
          ariaLabel: 'Natural logarithm',
          onClick: () => onInsert('ln('),
          variant: 'fn',
        },
    isSecond
      ? {
          id: 'log2',
          label: (
            <span>
              log<sub className="text-[10px]">2</sub>
            </span>
          ),
          ariaLabel: 'Logarithm base 2',
          onClick: () => onInsert('log2('),
          variant: 'fn',
        }
      : {
          id: 'log',
          label: 'log',
          ariaLabel: 'Logarithm base 10',
          onClick: () => onInsert('log('),
          variant: 'fn',
        },
    isSecond
      ? {
          id: 'yroot',
          label: (
            <span>
              <sup className="text-[10px]">y</sup>√x
            </span>
          ),
          ariaLabel: 'y-th root',
          onClick: () => onInsert('root('),
          variant: 'fn',
          title: 'root(n, x)',
        }
      : {
          id: 'pow',
          label: (
            <span>
              x<sup className="text-[10px]">y</sup>
            </span>
          ),
          ariaLabel: 'Power',
          onClick: () => onInsert('^'),
          variant: 'fn',
        },
    isSecond
      ? {
          id: 'cbrt',
          label: '∛x',
          ariaLabel: 'Cube root',
          onClick: () => onInsert('cbrt('),
          variant: 'fn',
        }
      : {
          id: 'sqrt',
          label: '√x',
          ariaLabel: 'Square root',
          onClick: () => onInsert('sqrt('),
          variant: 'fn',
        },
    isSecond
      ? {
          id: 'cube',
          label: (
            <span>
              x<sup className="text-[10px]">3</sup>
            </span>
          ),
          ariaLabel: 'Cube',
          onClick: () => onInsert('^3'),
          variant: 'fn',
        }
      : {
          id: 'sq',
          label: (
            <span>
              x<sup className="text-[10px]">2</sup>
            </span>
          ),
          ariaLabel: 'Square',
          onClick: () => onInsert('^2'),
          variant: 'fn',
        },
    isSecond
      ? {
          id: 'tenpow',
          label: (
            <span>
              10<sup className="text-[10px]">x</sup>
            </span>
          ),
          ariaLabel: '10 to the power of x',
          onClick: () => onInsert('10^'),
          variant: 'fn',
        }
      : {
          id: 'inv',
          label: '1/x',
          ariaLabel: 'Reciprocal',
          onClick: () => onInsert('1/('),
          variant: 'fn',
        },
    isSecond
      ? {
          id: 'phi',
          label: 'φ',
          ariaLabel: 'Golden ratio phi',
          onClick: () => onInsert('φ'),
          variant: 'fn',
        }
      : {
          id: 'pi',
          label: 'π',
          ariaLabel: 'Pi',
          onClick: () => onInsert('π'),
          variant: 'fn',
        },
    isSecond
      ? {
          id: 'abs',
          label: '|x|',
          ariaLabel: 'Absolute value',
          onClick: () => onInsert('abs('),
          variant: 'fn',
        }
      : {
          id: 'e',
          label: 'e',
          ariaLabel: "Euler's number e",
          onClick: () => onInsert('e'),
          variant: 'fn',
        },
    isSecond
      ? {
          id: 'ans2',
          label: 'Ans',
          ariaLabel: 'Previous answer',
          onClick: () => onInsert('Ans'),
          variant: 'fn',
        }
      : {
          id: 'ee',
          label: 'EE',
          ariaLabel: 'Scientific notation exponent',
          onClick: () => onInsert('×10^'),
          variant: 'fn',
          title: 'Scientific notation (×10^)',
        },
  ];

  const numpadKeys: KeyDef[] = [
    {
      id: 'ac',
      label: 'AC',
      ariaLabel: 'All clear',
      onClick: onClearAll,
      variant: 'danger',
    },
    {
      id: 'lparen',
      label: '(',
      ariaLabel: 'Open parenthesis',
      onClick: () => onInsert('('),
      variant: 'fn',
    },
    {
      id: 'rparen',
      label: ')',
      ariaLabel: 'Close parenthesis',
      onClick: () => onInsert(')'),
      variant: 'fn',
    },
    {
      id: 'div',
      label: '÷',
      ariaLabel: 'Divide',
      onClick: () => onInsert('÷'),
      variant: 'op',
    },
    {
      id: '7',
      label: '7',
      ariaLabel: '7',
      onClick: () => onInsert('7'),
      variant: 'num',
    },
    {
      id: '8',
      label: '8',
      ariaLabel: '8',
      onClick: () => onInsert('8'),
      variant: 'num',
    },
    {
      id: '9',
      label: '9',
      ariaLabel: '9',
      onClick: () => onInsert('9'),
      variant: 'num',
    },
    {
      id: 'mul',
      label: '×',
      ariaLabel: 'Multiply',
      onClick: () => onInsert('×'),
      variant: 'op',
    },
    {
      id: '4',
      label: '4',
      ariaLabel: '4',
      onClick: () => onInsert('4'),
      variant: 'num',
    },
    {
      id: '5',
      label: '5',
      ariaLabel: '5',
      onClick: () => onInsert('5'),
      variant: 'num',
    },
    {
      id: '6',
      label: '6',
      ariaLabel: '6',
      onClick: () => onInsert('6'),
      variant: 'num',
    },
    {
      id: 'sub',
      label: '−',
      ariaLabel: 'Subtract',
      onClick: () => onInsert('−'),
      variant: 'op',
    },
    {
      id: '1',
      label: '1',
      ariaLabel: '1',
      onClick: () => onInsert('1'),
      variant: 'num',
    },
    {
      id: '2',
      label: '2',
      ariaLabel: '2',
      onClick: () => onInsert('2'),
      variant: 'num',
    },
    {
      id: '3',
      label: '3',
      ariaLabel: '3',
      onClick: () => onInsert('3'),
      variant: 'num',
    },
    {
      id: 'add',
      label: '+',
      ariaLabel: 'Add',
      onClick: () => onInsert('+'),
      variant: 'op',
    },
    {
      id: 'neg',
      label: '±',
      ariaLabel: 'Toggle sign',
      onClick: onNegate,
      variant: 'num',
    },
    {
      id: '0',
      label: '0',
      ariaLabel: '0',
      onClick: () => onInsert('0'),
      variant: 'num',
    },
    {
      id: 'dot',
      label: '.',
      ariaLabel: 'Decimal point',
      onClick: () => onInsert('.'),
      variant: 'num',
    },
    {
      id: 'eq',
      label: '=',
      ariaLabel: 'Equals',
      onClick: onEvaluate,
      variant: 'accent',
    },
  ];

  const getKeyClasses = (variant: KeyDef['variant'] = 'num') => {
    const base =
      'h-12 sm:h-[52px] rounded-lg font-mono text-sm sm:text-base font-medium transition-all duration-100 active:scale-[0.97] flex items-center justify-center select-none cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-500';
    switch (variant) {
      case 'num':
        return `${base} bg-[var(--bg-key-num)] hover:bg-[var(--bg-key-num-hover)] text-slate-100 border border-[var(--border-strong)] text-base sm:text-lg font-semibold`;
      case 'op':
        return `${base} bg-[var(--bg-key-op)] hover:bg-[var(--bg-key-op-hover)] text-cyan-400 border border-[var(--border-strong)] text-lg`;
      case 'fn':
        return `${base} bg-[var(--bg-key-fn)] hover:bg-[var(--bg-key-fn-hover)] text-slate-300 border border-[var(--border-subtle)] text-xs sm:text-sm`;
      case 'toggle-active':
        return `${base} bg-amber-500/15 hover:bg-amber-500/20 text-amber-400 border border-amber-500/40 text-xs sm:text-sm font-semibold`;
      case 'danger':
        return `${base} bg-rose-950/35 hover:bg-rose-950/55 text-rose-400 border border-rose-500/30 text-xs sm:text-sm font-semibold`;
      case 'accent':
        return `${base} bg-amber-500 hover:bg-amber-400 text-[#090B10] border border-amber-400 text-lg font-bold`;
    }
  };

  return (
    <div className="flex flex-col gap-2.5">
      {/* Memory, Variable & Backspace Utility Strip */}
      <div className="grid grid-cols-8 gap-1.5 sm:gap-2">
        {(['MC', 'MR', 'M+', 'M-', 'MS'] as const).map((action) => (
          <button
            key={action}
            type="button"
            disabled={(action === 'MC' || action === 'MR') && !memoryHasValue}
            onClick={() => onMemoryAction(action)}
            className="h-9 rounded-md font-mono text-xs font-medium bg-[var(--bg-key-fn)] hover:bg-[var(--bg-key-fn-hover)] disabled:opacity-40 disabled:pointer-events-none text-slate-300 border border-[var(--border-subtle)] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-500"
          >
            {action}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onInsert('%')}
          title="Percentage (/100)"
          className="h-9 rounded-md font-mono text-xs font-medium bg-[var(--bg-key-fn)] hover:bg-[var(--bg-key-fn-hover)] text-slate-300 border border-[var(--border-subtle)] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-500"
        >
          %
        </button>
        <button
          type="button"
          onClick={() => onInsert('x')}
          title="Insert variable x for function plotting"
          className="h-9 rounded-md font-mono text-xs font-semibold bg-[var(--bg-key-fn)] hover:bg-[var(--bg-key-fn-hover)] text-cyan-400 border border-[var(--border-subtle)] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-cyan-500"
        >
          x
        </button>
        <button
          type="button"
          onClick={onBackspace}
          aria-label="Backspace"
          title="Delete last character (Backspace)"
          className="h-9 rounded-md flex items-center justify-center bg-[var(--bg-key-fn)] hover:bg-[var(--bg-key-fn-hover)] text-slate-300 border border-[var(--border-subtle)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
        >
          <Delete className="w-4 h-4" />
        </button>
      </div>

      {/* Main Scientific + Numpad Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        {/* Scientific Matrix: 5x3 on mobile, 3x5 on sm+ */}
        <div className="sm:col-span-5 grid grid-cols-5 sm:grid-cols-3 gap-1.5 sm:gap-2">
          {scientificKeys.map((key) => (
            <button
              key={key.id}
              type="button"
              onClick={key.onClick}
              aria-label={key.ariaLabel}
              title={key.title}
              className={getKeyClasses(key.variant)}
            >
              {key.label}
            </button>
          ))}
        </div>

        {/* Standard Numeric & Operator Matrix: 4x5 */}
        <div className="sm:col-span-7 grid grid-cols-4 gap-1.5 sm:gap-2">
          {numpadKeys.map((key) => (
            <button
              key={key.id}
              type="button"
              onClick={key.onClick}
              aria-label={key.ariaLabel}
              title={key.title}
              className={getKeyClasses(key.variant)}
            >
              {key.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
