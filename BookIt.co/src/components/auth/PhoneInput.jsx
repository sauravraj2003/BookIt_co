import { sanitizePhone } from '@/utils/sanitize';

/**
 * Phone number input with auto-formatting.
 * @param {{ value: string, onChange: (val: string) => void, error?: string, id?: string, placeholder?: string }} props
 */
export function PhoneInput({ value, onChange, error, id, placeholder = '10-digit phone number' }) {
  const handleChange = (e) => {
    const sanitized = sanitizePhone(e.target.value);
    onChange(sanitized);
  };

  return (
    <div className="w-full">
      <div className={`flex items-center gap-2 bg-zinc-50 ring-1 rounded-xl px-4 h-12 transition-all ${error ? 'ring-rose-400' : 'ring-zinc-200 focus-within:ring-zinc-900'}`}>
        <span className="text-sm text-zinc-500 select-none">+91</span>
        <div className="w-px h-4 bg-zinc-300" />
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          maxLength={15}
          autoComplete="tel"
          className="flex-1 bg-transparent outline-none text-sm"
        />
      </div>
      {error && <p className="text-xs text-rose-600 mt-1">{error}</p>}
    </div>
  );
}
