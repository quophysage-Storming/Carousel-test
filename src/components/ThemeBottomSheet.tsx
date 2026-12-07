import { useEffect } from 'react';
import { Check } from 'lucide-react';
import { COLOR_SPECS, type ThemeMode } from '../data/themes';

interface ThemeBottomSheetProps {
  open: boolean;
  mode: ThemeMode;
  colorKey: string;
  amoled: boolean;
  onModeChange: (mode: ThemeMode) => void;
  onColorChange: (key: string) => void;
  onAmoledChange: (amoled: boolean) => void;
  onClose: () => void;
}

const MODES: { id: ThemeMode; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export function ThemeBottomSheet({
  open,
  mode,
  colorKey,
  amoled,
  onModeChange,
  onColorChange,
  onAmoledChange,
  onClose,
}: ThemeBottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[2147483010] flex items-end justify-center bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Theme and Colors"
    >
      <div
        className="w-full max-w-[540px] max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-[28px] px-5 pt-3 pb-7 shadow-2xl"
        style={{
          backgroundColor: 'var(--ff-surface-elevated)',
          color: 'var(--ff-on-surface)',
          borderTop: '1px solid var(--ff-outline)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mb-4 h-1 w-9 rounded-full opacity-35"
          style={{ backgroundColor: 'var(--ff-on-surface-variant)' }}
        />

        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-[20px] font-bold tracking-tight">Theme &amp; Colors</h2>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-full text-sm font-semibold transition-colors cursor-pointer"
            style={{ color: 'var(--ff-primary)' }}
          >
            Done
          </button>
        </div>

        <div className="mb-4">
          <p className="text-[13px] font-medium mb-2" style={{ color: 'var(--ff-on-surface-variant)' }}>
            Appearance
          </p>
          <div
            className="grid grid-cols-3 p-1 rounded-full gap-1"
            style={{ backgroundColor: 'var(--ff-surface-container)' }}
          >
            {MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onModeChange(m.id)}
                  className="py-2 rounded-full text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: active ? 'var(--ff-primary-container)' : 'transparent',
                    color: active ? 'var(--ff-on-primary-container)' : 'var(--ff-on-surface-variant)',
                  }}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="flex items-center justify-between py-3 px-4 rounded-2xl mb-5 cursor-pointer"
          style={{ backgroundColor: 'var(--ff-surface-container)' }}
          onClick={() => onAmoledChange(!amoled)}
        >
          <span className="text-[14px] font-medium">AMOLED Pure Black</span>
          <button
            type="button"
            role="switch"
            aria-checked={amoled}
            aria-label="Toggle AMOLED Pure Black"
            onClick={(e) => {
              e.stopPropagation();
              onAmoledChange(!amoled);
            }}
            className="relative inline-flex h-7 w-12 items-center rounded-full transition-colors cursor-pointer shrink-0"
            style={{
              backgroundColor: amoled ? 'var(--ff-primary)' : 'var(--ff-outline)',
            }}
          >
            <span
              className="inline-block h-5 w-5 rounded-full bg-white transition-transform"
              style={{
                transform: amoled ? 'translateX(24px)' : 'translateX(4px)',
              }}
            />
          </button>
        </div>

        <div>
          <p className="text-[13px] font-medium mb-3" style={{ color: 'var(--ff-on-surface-variant)' }}>
            App Accent Color
          </p>
          <div className="grid grid-cols-3 min-[340px]:grid-cols-5 gap-y-4 gap-x-2 justify-items-center">
            {COLOR_SPECS.map((spec) => {
              const selected = spec.key === colorKey;
              return (
                <button
                  key={spec.key}
                  type="button"
                  onClick={() => onColorChange(spec.key)}
                  className="flex flex-col items-center gap-1.5 group cursor-pointer"
                  aria-label={`${spec.label} theme`}
                  aria-pressed={selected}
                >
                  <span
                    className="h-11 w-11 rounded-full flex items-center justify-center transition-transform group-hover:scale-105"
                    style={{
                      backgroundColor: spec.lightPrimary,
                      boxShadow: selected
                        ? `0 0 0 2.5px var(--ff-surface-elevated), 0 0 0 5px ${spec.lightPrimary}`
                        : 'inset 0 0 0 1px rgba(255,255,255,0.2)',
                    }}
                  >
                    {selected && <Check className="w-5 h-5 text-white stroke-[2.6]" />}
                  </span>
                  <span
                    className="text-[11px] font-medium leading-none"
                    style={{
                      color: selected ? 'var(--ff-on-surface)' : 'var(--ff-on-surface-variant)',
                    }}
                  >
                    {spec.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
