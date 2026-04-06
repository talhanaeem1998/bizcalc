import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 py-8 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-600 text-white font-bold text-xs">
                BC
              </div>
              <span className="text-sm font-semibold text-slate-700">BizCalc</span>
            </div>
            <p className="text-xs text-slate-500">
              Free business calculators for entrepreneurs, buyers, and freelancers. No signup required.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-700 mb-3">Free Tools</h4>
            <div className="space-y-2">
              <Link href="/tools/sba-loan" className="block text-xs text-slate-500 hover:text-slate-700">SBA Loan Calculator</Link>
              <Link href="/tools/valuation" className="block text-xs text-slate-500 hover:text-slate-700">Business Valuation Calculator</Link>
              <Link href="/tools/dscr" className="block text-xs text-slate-500 hover:text-slate-700">DSCR Calculator</Link>
              <Link href="/tools/startup-cost" className="block text-xs text-slate-500 hover:text-slate-700">Startup Cost Calculator</Link>
              <Link href="/tools/freelancer-rate" className="block text-xs text-slate-500 hover:text-slate-700">Freelancer Rate Calculator</Link>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-700 mb-3">More</h4>
            <div className="space-y-2">
              <Link href="/analyze" className="block text-xs text-slate-500 hover:text-slate-700">Full Deal Analyzer</Link>
              <Link href="/compare" className="block text-xs text-slate-500 hover:text-slate-700">Compare Deals</Link>
              <Link href="/pro" className="block text-xs text-slate-500 hover:text-slate-700">BizCalc Pro</Link>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-4 border-t border-slate-200">
          <p className="text-xs text-slate-400 text-center">
            For informational purposes only. Not financial advice. Always consult qualified professionals.
          </p>
        </div>
      </div>
    </footer>
  );
}
