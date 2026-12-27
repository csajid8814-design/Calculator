export interface ConstantItem {
  id: string;
  symbol: string;
  name: string;
  value: string;
  numericValue: number;
  unit: string;
  category: 'Mathematics' | 'Physics' | 'Chemistry';
}

export const SCIENTIFIC_CONSTANTS: ConstantItem[] = [
  {
    id: 'pi',
    symbol: 'π',
    name: 'Pi (Archimedes Constant)',
    value: '3.14159265359',
    numericValue: Math.PI,
    unit: 'dimensionless',
    category: 'Mathematics',
  },
  {
    id: 'e',
    symbol: 'e',
    name: "Euler's Number",
    value: '2.71828182846',
    numericValue: Math.E,
    unit: 'dimensionless',
    category: 'Mathematics',
  },
  {
    id: 'phi',
    symbol: 'φ',
    name: 'Golden Ratio',
    value: '1.61803398875',
    numericValue: (1 + Math.sqrt(5)) / 2,
    unit: 'dimensionless',
    category: 'Mathematics',
  },
  {
    id: 'c',
    symbol: 'c',
    name: 'Speed of Light in Vacuum',
    value: '299,792,458',
    numericValue: 299792458,
    unit: 'm/s',
    category: 'Physics',
  },
  {
    id: 'h',
    symbol: 'h',
    name: 'Planck Constant',
    value: '6.62607015e-34',
    numericValue: 6.62607015e-34,
    unit: 'J·s',
    category: 'Physics',
  },
  {
    id: 'G',
    symbol: 'G',
    name: 'Newtonian Gravitational Constant',
    value: '6.67430e-11',
    numericValue: 6.6743e-11,
    unit: 'm³·kg⁻¹·s⁻²',
    category: 'Physics',
  },
  {
    id: 'g',
    symbol: 'g₀',
    name: 'Standard Gravity',
    value: '9.80665',
    numericValue: 9.80665,
    unit: 'm/s²',
    category: 'Physics',
  },
  {
    id: 'qe',
    symbol: 'qₑ',
    name: 'Elementary Charge',
    value: '1.602176634e-19',
    numericValue: 1.602176634e-19,
    unit: 'C',
    category: 'Physics',
  },
  {
    id: 'eps0',
    symbol: 'ε₀',
    name: 'Vacuum Permittivity',
    value: '8.8541878128e-12',
    numericValue: 8.8541878128e-12,
    unit: 'F/m',
    category: 'Physics',
  },
  {
    id: 'na',
    symbol: 'Nₐ',
    name: 'Avogadro Constant',
    value: '6.02214076e23',
    numericValue: 6.02214076e23,
    unit: 'mol⁻¹',
    category: 'Chemistry',
  },
  {
    id: 'kb',
    symbol: 'k_B',
    name: 'Boltzmann Constant',
    value: '1.380649e-23',
    numericValue: 1.380649e-23,
    unit: 'J/K',
    category: 'Chemistry',
  },
  {
    id: 'r',
    symbol: 'R',
    name: 'Molar Gas Constant',
    value: '8.314462618',
    numericValue: 8.314462618,
    unit: 'J·mol⁻¹·K⁻¹',
    category: 'Chemistry',
  },
];

export interface GraphPreset {
  label: string;
  expression: string;
  domain: [number, number];
}

export const GRAPH_PRESETS: GraphPreset[] = [
  { label: 'Damped Wave', expression: 'sin(x) * exp(-0.08 * x^2)', domain: [-10, 10] },
  { label: 'Cubic Curve', expression: '0.2 * x^3 - 1.5 * x', domain: [-5, 5] },
  { label: 'Gaussian Bell', expression: '4 * exp(-(x^2) / 4)', domain: [-6, 6] },
  { label: 'Trig Interference', expression: 'sin(x) + 0.5 * cos(3 * x)', domain: [-8, 8] },
];
