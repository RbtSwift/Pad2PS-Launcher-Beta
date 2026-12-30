interface ToastItem {
  id: number;
  text: string;
  kind: 'info' | 'success' | 'error';
}

interface ToastStackProps {
  toasts: ToastItem[];
}

export function ToastStack({ toasts }: ToastStackProps) {
  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[80] flex max-w-sm flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="animate-fade-up rounded-2xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-xl"
          style={
            toast.kind === 'error'
              ? {
                  borderColor: 'rgba(248, 113, 113, 0.5)',
                  background: 'rgba(127, 29, 29, 0.88)',
                  color: '#FEE2E2',
                }
              : toast.kind === 'success'
                ? {
                    borderColor: 'rgba(var(--accent-rgb), 0.55)',
                    background: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
                    color: 'var(--text-primary)',
                  }
                : {
                    borderColor: 'var(--border-subtle)',
                    background: 'color-mix(in srgb, var(--bg-surface) 90%, transparent)',
                    color: 'var(--text-primary)',
                  }
          }
        >
          {toast.text}
        </div>
      ))}
    </div>
  );
}
