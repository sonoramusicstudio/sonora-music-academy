import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="text-5xl font-black text-brass-400">404</div>
      <h1 className="mt-3 text-xl font-bold text-white">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">This page does not exist or has been moved.</p>
      <Link href="/" className="btn-primary mt-6">Return to dashboard</Link>
    </div>
  );
}
