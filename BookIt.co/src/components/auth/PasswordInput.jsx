import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { passwordStrength } from '@/utils/validation';

const strengthColors = {
  empty: 'bg-zinc-200',
  weak: 'bg-rose-500',
  medium: 'bg-amber-500',
  strong: 'bg-emerald-500',
};

const strengthWidths = {
  empty: 'w-0',
  weak: 'w-1/3',
  medium: 'w-2/3',
  strong: 'w-full',
};

/**
 * Password input with visibility toggle and strength indicator.
 * @param {{ showStrength?: boolean, value: string, onChange: Function, placeholder?: string, id?: string, error?: string, autoComplete?: string }} props
 */
export function PasswordInput({
  showStrength = false,
  value,
  onChange,
  placeholder = 'Password',
  id,
  error,
  autoComplete = 'current-password',
}) {
  const [visible, setVisible] = useState(false);
  const strength = showStrength ? passwordStrength(value) : 'empty';

  return (
    <div className="w-full">
      <div className={`flex items-center gap-2 bg-zinc-50 ring-1 rounded-xl px-4 h-12 transition-all ${error ? 'ring-rose-400' : 'ring-zinc-200 focus-within:ring-zinc-900'}`}>
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="flex-1 bg-transparent outline-none text-sm"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="text-zinc-400 hover:text-zinc-700"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error && <p className="text-xs text-rose-600 mt-1">{error}</p>}
      {showStrength && value.length > 0 && (
        <div className="mt-2">
          <div className="h-1 bg-zinc-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-300 ${strengthColors[strength]} ${strengthWidths[strength]}`} />
          </div>
          <p className={`text-[10px] mt-1 font-semibold uppercase tracking-widest ${strength === 'weak' ? 'text-rose-600' : strength === 'medium' ? 'text-amber-600' : 'text-emerald-600'}`}>
            {strength} password
          </p>
        </div>
      )}
    </div>
  );
}
