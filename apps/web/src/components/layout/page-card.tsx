import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface PageCardProps {
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

export function PageCard({ title, description, children, className }: PageCardProps) {
  return (
    <section
      className={cn(
        'rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8',
        className,
      )}
    >
      <header className="mb-4">
        <h1 className="text-2xl font-semibold text-slate-900 md:text-3xl">{title}</h1>
        {description && (
          <p className="mt-2 text-sm text-slate-500 md:text-base">{description}</p>
        )}
      </header>
      {children}
    </section>
  );
}
