export function LoadingScreen({ message = 'Loading…' }: { message?: string }) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-slate-50 px-4">
      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
}
