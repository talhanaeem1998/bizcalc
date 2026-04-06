import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-sm">
            BC
          </div>
          <span className="text-lg font-bold text-slate-900">BizCalc</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/tools/sba-loan" className="text-slate-600 hover:text-slate-900 transition-colors hidden sm:block">
            SBA Loan
          </Link>
          <Link href="/tools/valuation" className="text-slate-600 hover:text-slate-900 transition-colors hidden sm:block">
            Valuation
          </Link>
          <Link href="/tools/dscr" className="text-slate-600 hover:text-slate-900 transition-colors hidden sm:block">
            DSCR
          </Link>
          <Link href="/analyze" className="text-slate-600 hover:text-slate-900 transition-colors hidden sm:block">
            Full Analyzer
          </Link>
          <Link
            href="/pro"
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700 transition-colors"
          >
            Pro
          </Link>
        </nav>
      </div>
    </header>
  );
}
