import { EmiResult, formatINR } from '../utils/emiCalculator';

interface FormulaReferenceProps {
  result: EmiResult | null;
}

export function FormulaReference({ result }: FormulaReferenceProps) {
  return (
    <section
      id="formula"
      aria-labelledby="formula-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5">
          <h2
            id="formula-heading"
            className="text-xl font-semibold tracking-tight text-slate-900"
          >
            How EMI Is Calculated
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Equated Monthly Installment (EMI) combines both principal repayment and interest on
            the reducing loan balance into one fixed monthly payment.
          </p>

          <div className="mt-5 pt-5 border-t border-slate-100 space-y-2 text-xs text-slate-600">
            <p className="font-medium text-slate-800">Zero-Interest Special Case</p>
            <p className="leading-relaxed">
              When the annual interest rate is <span className="font-mono text-slate-900">0%</span>,
              the standard denominator becomes zero. The calculator handles this case separately
              with <span className="font-mono text-slate-900">EMI = P ÷ N</span> and{' '}
              <span className="font-mono text-slate-900">Total Interest = ₹0.00</span>.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-5 py-4 overflow-x-auto">
            <p className="text-xs font-medium text-slate-500 mb-1.5">Standard Reducing-Balance Formula</p>
            <p className="font-mono text-sm sm:text-base font-medium text-slate-900 whitespace-nowrap">
              EMI = P × R × (1 + R)<sup>N</sup> / ((1 + R)<sup>N</sup> − 1)
            </p>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            <div className="border-t border-slate-100 pt-3">
              <dt className="text-xs font-mono font-semibold text-teal-800">P — Principal</dt>
              <dd className="mt-1 text-xs text-slate-600 leading-relaxed">
                Total loan amount borrowed.
                {result && (
                  <span className="block mt-1 font-mono tabular-nums text-slate-900">
                    Current: {formatINR(result.principal, 0)}
                  </span>
                )}
              </dd>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <dt className="text-xs font-mono font-semibold text-teal-800">R — Monthly Rate</dt>
              <dd className="mt-1 text-xs text-slate-600 leading-relaxed">
                Annual rate ÷ 12 ÷ 100.
                {result && (
                  <span className="block mt-1 font-mono tabular-nums text-slate-900">
                    Current: {result.monthlyRate.toFixed(6)}
                  </span>
                )}
              </dd>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <dt className="text-xs font-mono font-semibold text-teal-800">N — Installments</dt>
              <dd className="mt-1 text-xs text-slate-600 leading-relaxed">
                Total number of monthly payments.
                {result && (
                  <span className="block mt-1 font-mono tabular-nums text-slate-900">
                    Current: {result.totalMonths} months
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
