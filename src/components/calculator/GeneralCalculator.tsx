import { useState, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';

type Operator = '+' | '-' | '×' | '÷' | null;

interface CalcState {
  display: string;
  prevValue: number | null;
  operator: Operator;
  shouldReset: boolean;
}

function calculate(a: number, b: number, op: Operator): number {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': return b !== 0 ? a / b : NaN;
    default: return b;
  }
}

function toDisplayString(value: number): string {
  if (!isFinite(value)) return '오류';
  if (Math.abs(value) >= 1e13 || (value !== 0 && Math.abs(value) < 1e-7)) {
    return value.toExponential(6);
  }
  const rounded = parseFloat(value.toPrecision(12));
  return rounded.toString();
}

function addThousandsSep(raw: string): string {
  if (raw === '오류') return raw;
  const isNeg = raw.startsWith('-');
  const abs = isNeg ? raw.slice(1) : raw;
  const [intPart, decPart] = abs.split('.');
  const formatted = parseInt(intPart || '0', 10).toLocaleString('ko-KR');
  const result = decPart !== undefined ? `${formatted}.${decPart}` : formatted;
  return isNeg ? `-${result}` : result;
}

interface BtnProps {
  label: string;
  onClick: () => void;
  variant?: 'number' | 'operator' | 'equals' | 'utility';
  span2?: boolean;
  active?: boolean;
}

function Btn({ label, onClick, variant = 'number', span2, active }: BtnProps) {
  const base =
    'flex items-center justify-center rounded-2xl text-xl font-medium h-16 select-none cursor-pointer transition-all duration-150 active:scale-95 focus:outline-none';

  const styles: Record<string, string> = {
    number:
      'bg-white/10 text-white hover:bg-white/18 border border-white/8 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]',
    operator: active
      ? 'bg-indigo-500/80 text-white border border-indigo-400/60 shadow-[0_0_22px_rgba(99,102,241,0.55),inset_0_1px_0_rgba(255,255,255,0.2)]'
      : 'bg-white/8 text-indigo-300 border border-indigo-400/25 hover:bg-indigo-500/20 hover:text-indigo-200 hover:border-indigo-400/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    equals:
      'bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0 shadow-[0_0_28px_rgba(99,102,241,0.65),inset_0_1px_0_rgba(255,255,255,0.25)] hover:shadow-[0_0_38px_rgba(99,102,241,0.85)] hover:from-indigo-400 hover:to-purple-500',
    utility:
      'bg-white/6 text-white/50 hover:bg-white/12 hover:text-white/75 border border-white/8 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]',
  };

  return (
    <button
      onClick={onClick}
      className={cn(base, styles[variant], span2 && 'col-span-2')}
    >
      {label}
    </button>
  );
}

const INITIAL: CalcState = {
  display: '0',
  prevValue: null,
  operator: null,
  shouldReset: false,
};

export function GeneralCalculator() {
  const [state, setState] = useState<CalcState>(INITIAL);

  const pressDigit = useCallback((d: string) => {
    setState(prev => {
      if (prev.shouldReset) {
        return { ...prev, display: d === '.' ? '0.' : d, shouldReset: false };
      }
      if (d === '.' && prev.display.includes('.')) return prev;
      if (prev.display.length >= 16) return prev;
      const next = prev.display === '0' && d !== '.' ? d : prev.display + d;
      return { ...prev, display: next };
    });
  }, []);

  const pressOp = useCallback((op: Operator) => {
    setState(prev => {
      const cur = parseFloat(prev.display);
      if (prev.prevValue !== null && prev.operator && !prev.shouldReset) {
        const res = calculate(prev.prevValue, cur, prev.operator);
        return { display: toDisplayString(res), prevValue: res, operator: op, shouldReset: true };
      }
      return { ...prev, prevValue: cur, operator: op, shouldReset: true };
    });
  }, []);

  const pressEquals = useCallback(() => {
    setState(prev => {
      if (prev.prevValue === null || prev.operator === null) return prev;
      const cur = parseFloat(prev.display);
      const res = calculate(prev.prevValue, cur, prev.operator);
      return { display: toDisplayString(res), prevValue: null, operator: null, shouldReset: true };
    });
  }, []);

  const pressClear = useCallback(() => setState(INITIAL), []);

  const pressBackspace = useCallback(() => {
    setState(prev => {
      if (prev.shouldReset) return { ...prev, display: '0', shouldReset: false };
      if (prev.display.length <= 1 || prev.display === '-0') return { ...prev, display: '0' };
      return { ...prev, display: prev.display.slice(0, -1) };
    });
  }, []);

  const pressSign = useCallback(() => {
    setState(prev => {
      const v = parseFloat(prev.display);
      if (v === 0) return prev;
      return { ...prev, display: toDisplayString(-v), shouldReset: false };
    });
  }, []);

  const pressPercent = useCallback(() => {
    setState(prev => {
      const v = parseFloat(prev.display);
      return { ...prev, display: toDisplayString(v / 100), shouldReset: false };
    });
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') pressDigit(e.key);
      else if (e.key === '.') pressDigit('.');
      else if (e.key === '+') pressOp('+');
      else if (e.key === '-') pressOp('-');
      else if (e.key === '*') pressOp('×');
      else if (e.key === '/') { e.preventDefault(); pressOp('÷'); }
      else if (e.key === 'Enter' || e.key === '=') pressEquals();
      else if (e.key === 'Backspace') pressBackspace();
      else if (e.key === 'Escape') pressClear();
      else if (e.key === '%') pressPercent();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [pressDigit, pressOp, pressEquals, pressBackspace, pressClear, pressPercent]);

  const { display, operator, prevValue } = state;

  return (
    <div className="space-y-3">
      {/* Display */}
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_8px_32px_rgba(0,0,0,0.3)]">
        <div className="text-right min-h-[1.5rem] text-sm text-white/35 mb-2 font-['JetBrains_Mono',monospace] tabular-nums tracking-wide">
          {prevValue !== null && operator
            ? `${addThousandsSep(toDisplayString(prevValue))} ${operator}`
            : '\u00A0'}
        </div>
        <div className="text-right text-4xl font-semibold font-['JetBrains_Mono',monospace] tabular-nums overflow-hidden text-ellipsis text-white tracking-tight">
          {addThousandsSep(display)}
        </div>
      </div>

      {/* Keypad */}
      <div className="rounded-2xl border border-white/8 bg-white/3 backdrop-blur-xl p-3 shadow-[0_8px_32px_rgba(0,0,0,0.25)]">
        <div className="grid grid-cols-4 gap-2">
          <Btn label="C"  variant="utility"  onClick={pressClear} />
          <Btn label="±"  variant="utility"  onClick={pressSign} />
          <Btn label="%"  variant="utility"  onClick={pressPercent} />
          <Btn label="÷"  variant="operator" active={operator === '÷'} onClick={() => pressOp('÷')} />

          <Btn label="7" onClick={() => pressDigit('7')} />
          <Btn label="8" onClick={() => pressDigit('8')} />
          <Btn label="9" onClick={() => pressDigit('9')} />
          <Btn label="×" variant="operator" active={operator === '×'} onClick={() => pressOp('×')} />

          <Btn label="4" onClick={() => pressDigit('4')} />
          <Btn label="5" onClick={() => pressDigit('5')} />
          <Btn label="6" onClick={() => pressDigit('6')} />
          <Btn label="−" variant="operator" active={operator === '-'} onClick={() => pressOp('-')} />

          <Btn label="1" onClick={() => pressDigit('1')} />
          <Btn label="2" onClick={() => pressDigit('2')} />
          <Btn label="3" onClick={() => pressDigit('3')} />
          <Btn label="+" variant="operator" active={operator === '+'} onClick={() => pressOp('+')} />

          <Btn label="⌫" variant="utility" onClick={pressBackspace} />
          <Btn label="0" onClick={() => pressDigit('0')} />
          <Btn label="." onClick={() => pressDigit('.')} />
          <Btn label="=" variant="equals" onClick={pressEquals} />
        </div>
      </div>
    </div>
  );
}
