import AcmeLogo from '@/app/ui/acme-logo';
import {
  ArrowRightIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import { lusitana } from '@/app/ui/fonts';

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="rounded-lg bg-blue-600 px-3 py-1.5 shadow-sm">
            <AcmeLogo />
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <span>Sign in</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Main Centered Hero Section */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
          <ShieldCheckIcon className="h-4 w-4" />
          <span>Internal Administration System</span>
        </div>

        <h1
          className={`${lusitana.className} mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.15]`}
        >
          Broad Vision Boys&apos; Hostel Management
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
          Centralize resident admissions, room occupancy, and monthly fee
          ledgers in one fast, reliable portal.
        </p>

        <div className="mt-8">
          <Link
            href="/login"
            className="inline-flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-500 sm:text-base"
          >
            <span>Open Admin Portal</span>
            <ArrowRightIcon className="h-5 w-5" />
          </Link>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-5 text-center text-xs text-slate-500">
        Broad Vision Boys&apos; Hostel • Resident &amp; Fee Management System
      </footer>
    </div>
  );
}