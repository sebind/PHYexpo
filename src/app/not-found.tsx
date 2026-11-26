import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="academic-card rounded-2xl p-10">
        <div className="font-editorial text-5xl font-bold text-[#0f2942]">404</div>
        <h1 className="mt-3 text-xl font-bold text-slate-900">Exhibition Room Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The project room link may have changed or been removed by the organizers.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-xl bg-[#0f2942] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#173a5c]"
        >
          Return to Exhibition Hall
        </Link>
      </div>
    </div>
  );
}
