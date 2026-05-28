import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Input } from '../input/input';

export interface ComboboxProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  className?: string;
  selectOnlyOnConfirm?: boolean;
}

export const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(
  ({ value, onChange, options, placeholder, className, selectOnlyOnConfirm = false }, ref) => {
    const [open, setOpen] = React.useState(false);
    const [inputValue, setInputValue] = React.useState(value || '');

    React.useEffect(() => {
      setInputValue(value || '');
    }, [value]);

    React.useEffect(() => {
      if (!open && selectOnlyOnConfirm) {
        setInputValue('');
      }
    }, [open, selectOnlyOnConfirm]);

    const filteredOptions = React.useMemo(() => {
      const lowerInput = inputValue.toLowerCase().trim();
      if (!lowerInput) return options;
      return options.filter((option) =>
        option.toLowerCase().includes(lowerInput)
      );
    }, [options, inputValue]);

    const handleSelect = (val: string) => {
      onChange(val);
      if (selectOnlyOnConfirm) {
        setInputValue('');
      } else {
        setInputValue(val);
      }
      setOpen(false);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setInputValue(val);
      if (!selectOnlyOnConfirm) {
        onChange(val);
      }
      if (!open) {
        setOpen(true);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        const trimmed = inputValue.trim();
        if (trimmed) {
          e.preventDefault();
          handleSelect(trimmed);
        }
      }
    };

    return (
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <div className={cn('relative w-full', className)}>
          <PopoverPrimitive.Anchor asChild>
            <div className="relative combobox-trigger">
              <Input
                ref={ref}
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onFocus={() => setOpen(true)}
                placeholder={placeholder}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setOpen(!open)}
                className="absolute right-0 top-0 flex h-full items-center px-3 text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                <ChevronDown className={cn("h-4 w-4 opacity-50 transition-transform duration-200", open && "rotate-180")} />
              </button>
            </div>
          </PopoverPrimitive.Anchor>

          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Content
              className="z-50 w-[var(--radix-popover-trigger-width)] max-h-60 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1 shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95"
              align="start"
              sideOffset={4}
              onOpenAutoFocus={(e) => e.preventDefault()}
              onPointerDownOutside={(e) => {
                const target = e.target as HTMLElement;
                if (target?.closest?.('.combobox-trigger')) {
                  e.preventDefault();
                }
              }}
            >
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelect(opt)}
                    className="flex w-full cursor-default select-none items-center rounded-xl py-2 px-3 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900 outline-none text-left font-medium transition-colors"
                  >
                    <span className="flex-1">{opt}</span>
                    {value === opt && <Check className="h-4 w-4 text-blue-600 shrink-0 ml-2" />}
                  </button>
                ))
              ) : (
                inputValue.trim() !== '' && (
                  <button
                    type="button"
                    onClick={() => handleSelect(inputValue.trim())}
                    className="flex w-full cursor-pointer select-none items-center rounded-xl py-2.5 px-3 text-xs text-blue-600 hover:bg-slate-50 hover:text-blue-900 outline-none text-left font-medium transition-colors"
                  >
                    Create custom category: "{inputValue}"
                  </button>
                )
              )}
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        </div>
      </PopoverPrimitive.Root>
    );
  }
);

Combobox.displayName = 'Combobox';
