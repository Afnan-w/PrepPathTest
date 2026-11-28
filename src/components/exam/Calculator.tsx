import { useState } from 'react';
import { Button, Card } from '../ui';

const keys = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '=', '+'];

export function Calculator({ onClose }: { onClose?: () => void }) {
  const [display, setDisplay] = useState('0');
  const [previous, setPrevious] = useState<string | null>(null);
  const [operator, setOperator] = useState<string | null>(null);

  function press(key: string) {
    if (key === '=') {
      if (previous === null || operator === null) return;
      const a = Number(previous);
      const b = Number(display);
      const result =
        operator === '+'
          ? a + b
          : operator === '-'
            ? a - b
            : operator === '*'
              ? a * b
              : b === 0
                ? NaN
                : a / b;
      setDisplay(Number.isFinite(result) ? String(Math.round(result * 1e8) / 1e8) : 'Error');
      setPrevious(null);
      setOperator(null);
      return;
    }
    if (['+', '-', '*', '/'].includes(key)) {
      setPrevious(display);
      setOperator(key);
      setDisplay('0');
      return;
    }
    if (key === '.') {
      setDisplay((d) => (d.includes('.') ? d : `${d}.`));
      return;
    }
    setDisplay((d) => (d === '0' || d === 'Error' ? key : d + key));
  }

  return (
    <Card className="w-full max-w-xs p-3" aria-label="On-screen calculator">
      <div className="mb-2 flex items-center justify-between gap-2">
        <output className="w-full rounded-lg bg-slate-100 px-3 py-2 text-right font-mono text-lg dark:bg-slate-800">
          {display}
        </output>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close calculator">
            ✕
          </Button>
        )}
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {keys.map((key) => (
          <Button
            key={key}
            variant={key === '=' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => press(key)}
            aria-label={`Calculator ${key}`}
          >
            {key}
          </Button>
        ))}
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="mt-2 w-full"
        onClick={() => {
          setDisplay('0');
          setPrevious(null);
          setOperator(null);
        }}
      >
        Clear
      </Button>
    </Card>
  );
}
