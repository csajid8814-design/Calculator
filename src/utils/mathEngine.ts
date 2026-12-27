export type AngleMode = 'DEG' | 'RAD' | 'GRAD';
export type NotationMode = 'NORM' | 'SCI' | 'ENG';

export interface EvalContext {
  angleMode: AngleMode;
  ans?: number;
  x?: number;
}

export interface EvalResult {
  ok: true;
  value: number;
}

export interface EvalError {
  ok: false;
  error: string;
}

type TokenType =
  | 'number'
  | 'ident'
  | 'op'
  | 'lparen'
  | 'rparen'
  | 'comma'
  | 'postfix';

interface Token {
  type: TokenType;
  value: string;
}

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  'π': Math.PI,
  e: Math.E,
  phi: (1 + Math.sqrt(5)) / 2,
  'φ': (1 + Math.sqrt(5)) / 2,
  tau: Math.PI * 2,
  'τ': Math.PI * 2,
};

const FUNCTIONS = new Set([
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'sinh',
  'cosh',
  'tanh',
  'asinh',
  'acosh',
  'atanh',
  'log',
  'log10',
  'log2',
  'ln',
  'exp',
  'sqrt',
  'cbrt',
  'abs',
  'floor',
  'ceil',
  'round',
  'root',
  'pow',
  'nCr',
  'nPr',
]);

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) {
    throw new Error('Domain Error');
  }
  if (n > 170) {
    throw new Error('Overflow');
  }
  let res = 1;
  for (let i = 2; i <= n; i++) {
    res *= i;
  }
  return res;
}

function combination(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error('Domain Error');
  }
  return factorial(n) / (factorial(r) * factorial(n - r));
}

function permutation(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error('Domain Error');
  }
  return factorial(n) / factorial(n - r);
}

function toRadians(val: number, mode: AngleMode): number {
  if (mode === 'DEG') return (val * Math.PI) / 180;
  if (mode === 'GRAD') return (val * Math.PI) / 200;
  return val;
}

function fromRadians(val: number, mode: AngleMode): number {
  if (mode === 'DEG') return (val * 180) / Math.PI;
  if (mode === 'GRAD') return (val * 200) / Math.PI;
  return val;
}

function normalizeExpression(raw: string): string {
  return raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/√/g, 'sqrt')
    .replace(/∛/g, 'cbrt')
    .replace(/\|([^|]+)\|/g, 'abs($1)')
    .trim();
}

export function tokenize(raw: string): Token[] {
  const input = normalizeExpression(raw);
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Number (including decimals and scientific notation like 1.5e-4 or 2E10)
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let hasDot = false;
      while (i < input.length && (/[0-9]/.test(input[i]) || (input[i] === '.' && !hasDot))) {
        if (input[i] === '.') hasDot = true;
        numStr += input[i];
        i++;
      }
      if (numStr === '.') {
        throw new Error('Syntax Error');
      }
      // Scientific notation exponent
      if (i < input.length && (input[i] === 'e' || input[i] === 'E')) {
        const next = input[i + 1];
        const next2 = input[i + 2];
        if (
          (next && /[0-9]/.test(next)) ||
          ((next === '+' || next === '-') && next2 && /[0-9]/.test(next2))
        ) {
          numStr += input[i];
          i++;
          if (input[i] === '+' || input[i] === '-') {
            numStr += input[i];
            i++;
          }
          while (i < input.length && /[0-9]/.test(input[i])) {
            numStr += input[i];
            i++;
          }
        }
      }
      tokens.push({ type: 'number', value: numStr });
      continue;
    }

    // Identifiers (functions, constants, ans, x, mod)
    if (/[a-zA-Zπφτ]/.test(ch)) {
      let ident = '';
      if (ch === 'π' || ch === 'φ' || ch === 'τ') {
        ident = ch;
        i++;
      } else {
        while (i < input.length && /[a-zA-Z0-9_]/.test(input[i])) {
          ident += input[i];
          i++;
        }
      }

      if (ident.toLowerCase() === 'mod') {
        tokens.push({ type: 'op', value: 'mod' });
      } else {
        tokens.push({ type: 'ident', value: ident });
      }
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen', value: '(' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen', value: ')' });
      i++;
      continue;
    }

    if (ch === ',') {
      tokens.push({ type: 'comma', value: ',' });
      i++;
      continue;
    }

    if (ch === '!' || ch === '%') {
      tokens.push({ type: 'postfix', value: ch });
      i++;
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    throw new Error('Syntax Error');
  }

  return insertImplicitMultiplication(tokens);
}

function isValueEndingToken(token: Token): boolean {
  if (token.type === 'number' || token.type === 'rparen' || token.type === 'postfix') {
    return true;
  }
  if (token.type === 'ident') {
    return !FUNCTIONS.has(token.value);
  }
  return false;
}

function isValueStartingToken(token: Token): boolean {
  return (
    token.type === 'number' ||
    token.type === 'lparen' ||
    token.type === 'ident'
  );
}

function insertImplicitMultiplication(tokens: Token[]): Token[] {
  const result: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const curr = tokens[i];
    result.push(curr);
    if (i + 1 < tokens.length) {
      const next = tokens[i + 1];
      if (isValueEndingToken(curr) && isValueStartingToken(next)) {
        result.push({ type: 'op', value: '*' });
      }
    }
  }
  return result;
}

export function hasVariableX(raw: string): boolean {
  try {
    const tokens = tokenize(raw);
    return tokens.some((t) => t.type === 'ident' && t.value.toLowerCase() === 'x');
  } catch {
    return /\bx\b/i.test(raw);
  }
}

export function evaluateExpression(raw: string, ctx: EvalContext): EvalResult | EvalError {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Empty Expression' };
  }

  try {
    const tokens = tokenize(trimmed);
    // Auto-close unbalanced opening parentheses
    let balance = 0;
    for (const t of tokens) {
      if (t.type === 'lparen') balance++;
      else if (t.type === 'rparen') balance--;
    }
    if (balance < 0) {
      return { ok: false, error: 'Mismatched Parentheses' };
    }
    for (let k = 0; k < balance; k++) {
      tokens.push({ type: 'rparen', value: ')' });
    }

    let pos = 0;
    const peek = (): Token | undefined => tokens[pos];
    const consume = (): Token => tokens[pos++];

    function parseExpression(): number {
      let left = parseTerm();
      while (peek()?.type === 'op' && (peek()?.value === '+' || peek()?.value === '-')) {
        const op = consume().value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm(): number {
      let left = parseUnary();
      while (
        peek()?.type === 'op' &&
        (peek()?.value === '*' || peek()?.value === '/' || peek()?.value === 'mod')
      ) {
        const op = consume().value;
        const right = parseUnary();
        if (op === '*') {
          left *= right;
        } else if (op === '/') {
          if (right === 0) throw new Error('Division by Zero');
          left /= right;
        } else {
          if (right === 0) throw new Error('Division by Zero');
          left %= right;
        }
      }
      return left;
    }

    function parseUnary(): number {
      if (peek()?.type === 'op' && (peek()?.value === '+' || peek()?.value === '-')) {
        const op = consume().value;
        const val = parseUnary();
        return op === '-' ? -val : val;
      }
      return parsePower();
    }

    function parsePower(): number {
      const base = parsePostfix();
      if (peek()?.type === 'op' && peek()?.value === '^') {
        consume();
        const exp = parseUnary();
        const res = Math.pow(base, exp);
        if (Number.isNaN(res)) throw new Error('Domain Error');
        return res;
      }
      return base;
    }

    function parsePostfix(): number {
      let val = parsePrimary();
      while (peek()?.type === 'postfix') {
        const pf = consume().value;
        if (pf === '!') {
          val = factorial(val);
        } else if (pf === '%') {
          val = val / 100;
        }
      }
      return val;
    }

    function parsePrimary(): number {
      const tok = peek();
      if (!tok) {
        throw new Error('Syntax Error');
      }

      if (tok.type === 'number') {
        consume();
        const n = Number(tok.value);
        if (Number.isNaN(n)) throw new Error('Syntax Error');
        return n;
      }

      if (tok.type === 'lparen') {
        consume();
        const val = parseExpression();
        if (peek()?.type !== 'rparen') {
          throw new Error('Mismatched Parentheses');
        }
        consume();
        return val;
      }

      if (tok.type === 'ident') {
        consume();
        const name = tok.value;
        const lower = name.toLowerCase();

        if (lower === 'ans') {
          if (ctx.ans === undefined || !Number.isFinite(ctx.ans)) {
            throw new Error('No Previous Ans');
          }
          return ctx.ans;
        }

        if (lower === 'x') {
          if (ctx.x === undefined) {
            throw new Error('Variable x Undefined');
          }
          return ctx.x;
        }

        if (lower in CONSTANTS || name in CONSTANTS) {
          return CONSTANTS[name] ?? CONSTANTS[lower];
        }

        if (FUNCTIONS.has(name) || FUNCTIONS.has(lower)) {
          const fnName = FUNCTIONS.has(name) ? name : lower;
          const args: number[] = [];

          if (peek()?.type === 'lparen') {
            consume();
            if (peek()?.type !== 'rparen') {
              args.push(parseExpression());
              while (peek()?.type === 'comma') {
                consume();
                args.push(parseExpression());
              }
            }
            if (peek()?.type !== 'rparen') {
              throw new Error('Mismatched Parentheses');
            }
            consume();
          } else {
            // Allow sin 30 without parens
            args.push(parseUnary());
          }

          return applyFunction(fnName, args, ctx.angleMode);
        }

        throw new Error(`Unknown Symbol: ${name}`);
      }

      throw new Error('Syntax Error');
    }

    const value = parseExpression();
    if (pos < tokens.length) {
      throw new Error('Syntax Error');
    }

    if (!Number.isFinite(value)) {
      return { ok: false, error: Number.isNaN(value) ? 'Domain Error' : 'Overflow' };
    }

    const cleaned = cleanFloatingPoint(value);
    return { ok: true, value: cleaned };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Syntax Error',
    };
  }
}

function cleanFloatingPoint(n: number): number {
  if (Object.is(n, -0) || Math.abs(n) < 1e-14) {
    return 0;
  }
  const rounded = Number(n.toPrecision(14));
  if (Math.abs(rounded - Math.round(rounded)) < 1e-12 && Math.abs(rounded) < 1e12) {
    return Math.round(rounded);
  }
  return rounded;
}

function applyFunction(fn: string, args: number[], angleMode: AngleMode): number {
  const oneArg = (): number => {
    if (args.length !== 1) throw new Error('Invalid Arguments');
    return args[0];
  };

  switch (fn) {
    case 'sin': {
      const rad = toRadians(oneArg(), angleMode);
      // Exact zero at multiples of pi
      const res = Math.sin(rad);
      return Math.abs(res) < 1e-14 ? 0 : res;
    }
    case 'cos': {
      const rad = toRadians(oneArg(), angleMode);
      const res = Math.cos(rad);
      return Math.abs(res) < 1e-14 ? 0 : res;
    }
    case 'tan': {
      const rad = toRadians(oneArg(), angleMode);
      const c = Math.cos(rad);
      if (Math.abs(c) < 1e-14) throw new Error('Domain Error');
      const res = Math.tan(rad);
      return Math.abs(res) < 1e-14 ? 0 : res;
    }
    case 'asin': {
      const v = oneArg();
      if (v < -1 || v > 1) throw new Error('Domain Error');
      return fromRadians(Math.asin(v), angleMode);
    }
    case 'acos': {
      const v = oneArg();
      if (v < -1 || v > 1) throw new Error('Domain Error');
      return fromRadians(Math.acos(v), angleMode);
    }
    case 'atan':
      return fromRadians(Math.atan(oneArg()), angleMode);
    case 'sinh':
      return Math.sinh(oneArg());
    case 'cosh':
      return Math.cosh(oneArg());
    case 'tanh':
      return Math.tanh(oneArg());
    case 'asinh':
      return Math.asinh(oneArg());
    case 'acosh': {
      const v = oneArg();
      if (v < 1) throw new Error('Domain Error');
      return Math.acosh(v);
    }
    case 'atanh': {
      const v = oneArg();
      if (v <= -1 || v >= 1) throw new Error('Domain Error');
      return Math.atanh(v);
    }
    case 'log':
    case 'log10': {
      const v = oneArg();
      if (v <= 0) throw new Error('Domain Error');
      return Math.log10(v);
    }
    case 'log2': {
      const v = oneArg();
      if (v <= 0) throw new Error('Domain Error');
      return Math.log2(v);
    }
    case 'ln': {
      const v = oneArg();
      if (v <= 0) throw new Error('Domain Error');
      return Math.log(v);
    }
    case 'exp':
      return Math.exp(oneArg());
    case 'sqrt': {
      const v = oneArg();
      if (v < 0) throw new Error('Domain Error');
      return Math.sqrt(v);
    }
    case 'cbrt':
      return Math.cbrt(oneArg());
    case 'abs':
      return Math.abs(oneArg());
    case 'floor':
      return Math.floor(oneArg());
    case 'ceil':
      return Math.ceil(oneArg());
    case 'round':
      return Math.round(oneArg());
    case 'pow': {
      if (args.length !== 2) throw new Error('Invalid Arguments');
      const res = Math.pow(args[0], args[1]);
      if (Number.isNaN(res)) throw new Error('Domain Error');
      return res;
    }
    case 'root': {
      if (args.length !== 2) throw new Error('Invalid Arguments');
      const [n, x] = args;
      if (n === 0) throw new Error('Domain Error');
      if (x < 0 && Math.abs(n % 2) !== 1) throw new Error('Domain Error');
      if (x < 0) return -Math.pow(-x, 1 / n);
      return Math.pow(x, 1 / n);
    }
    case 'nCr': {
      if (args.length !== 2) throw new Error('Invalid Arguments');
      return combination(args[0], args[1]);
    }
    case 'nPr': {
      if (args.length !== 2) throw new Error('Invalid Arguments');
      return permutation(args[0], args[1]);
    }
    default:
      throw new Error(`Unknown Function: ${fn}`);
  }
}

export function formatNumber(val: number, mode: NotationMode = 'NORM'): string {
  if (!Number.isFinite(val)) {
    return Number.isNaN(val) ? 'NaN' : val > 0 ? '∞' : '-∞';
  }
  if (val === 0) return '0';

  const abs = Math.abs(val);

  if (mode === 'SCI') {
    const expStr = val.toExponential(8);
    const [mantissa, exp] = expStr.split('e');
    const cleanMantissa = mantissa.replace(/\.?0+$/, '');
    return `${cleanMantissa} × 10^${Number(exp)}`;
  }

  if (mode === 'ENG') {
    const exponent = Math.floor(Math.log10(abs));
    const engExp = Math.floor(exponent / 3) * 3;
    const mantissa = val / Math.pow(10, engExp);
    const cleanMantissa = Number(mantissa.toPrecision(10)).toString();
    return engExp === 0 ? cleanMantissa : `${cleanMantissa} × 10^${engExp}`;
  }

  // NORM mode
  if (abs >= 1e12 || (abs > 0 && abs < 1e-7)) {
    const expStr = val.toExponential(9);
    const [mantissa, exp] = expStr.split('e');
    const cleanMantissa = mantissa.replace(/\.?0+$/, '');
    return `${cleanMantissa}e${exp}`;
  }

  // Format with comma grouping on integer part while preserving precision
  const rounded = Number(val.toPrecision(12));
  const str = rounded.toString();
  if (str.includes('e')) return str;

  const [intPart, decPart] = str.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

export function formatRawNumber(val: number): string {
  if (!Number.isFinite(val)) return '0';
  if (Object.is(val, -0) || val === 0) return '0';
  return Number(val.toPrecision(12)).toString();
}
