import { AlertTriangle, ArrowUpRight, Info } from 'lucide-react';
import { EmiResult, formatINR, ValidationErrors } from '../utils/emiCalculator';

interface EmiSummaryCardProps {
  result: EmiResult | null;
  errors: ValidationErrors;
  isDirty: boolean;
  onLoadSample: () => void;
}

export function EmiSummaryCard({
  result,
  errors,
  isDirty,
  onLoadSample,
}: EmiSummaryCardProps) {
  const errorMessages = Object.values(errors).filter(Boolean);
  const hasErrors = errorMessages.length > 0;

  if (hasErrors) {
    return (
      <section
        aria-labelledby="emi-summary-heading"
        aria-live="polite"
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-center"
      >
        <div className="max-w-md">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-red-50 text-red-700 mb-4">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2
            id="emi-summary-heading"
            className="text-xl font-semibold tracking-tight text-slate-900"
          >
            Check your loan inputs
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            EMI calculation is paused because one or more input values are invalid. Fix the
            fields below and click Calculate EMI.
          </p>
          <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm text-red-700">
            {errorMessages.map((message, index) => (
              <li key={index} className="flex items-start gap-2">
                <span aria-hidden="true" className="select-none">
                  ·
                </span>
                <span>{message}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <section
        aria-labelledby="emi-summary-heading"
        aria-live="polite"
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-center"
      >
        <div className="max-w-md">
          <h2
            id="emi-summary-heading"
            className="text-xl font-semibold tracking-tight text-slate-900"
          >
            Repayment Summary
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Enter a loan amount, annual interest rate, and tenure on the left, then click{' '}
            <span className="font-medium text-slate-900">Calculate EMI</span> to view your
            monthly installment, total interest payable, and principal-to-interest breakdown.
          </p>
          <div className="mt-6 pt-5 border-t border-slate-100">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-800 transition-colors cursor-pointer focus:outline-none focus-visible:underline"
            >
              <span>Load a ₹10 Lakh sample loan</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  // SVG Donut Geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const principalStroke = (result.principalPercentage / 100) * circumference;
  const interestStroke = circumference - principalStroke;

  const tenureDescriptor =
    result.tenureUnit === 'years'
      ? `${result.tenureValue} ${result.tenureValue === 1 ? 'year' : 'years'} (${result.totalMonths} months)`
      : `${result.totalMonths} ${result.totalMonths === 1 ? 'month' : 'months'}`;

  return (
    <section
      aria-labelledby="emi-summary-heading"
      aria-live="polite"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between"
    >
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="emi-summary-heading"
            className="text-sm font-medium text-slate-500"
          >
            Monthly EMI
          </h2>
          <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
            <span>{result.annualRate}% p.a.</span>
            <span aria-hidden="true">·</span>
            <span>{tenureDescriptor}</span>
          </div>
        </div>

        {/* Dominant Focal Anchor Figure */}
        <div className="mt-2">
          <p className="text-3xl sm:text-4xl lg:text-[42px] leading-tight font-mono font-semibold tracking-tight tabular-nums text-slate-900">
            {formatINR(result.monthlyEmi)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Payable every month for {result.totalMonths}{' '}
            {result.totalMonths === 1 ? 'installment' : 'installments'}
          </p>
        </div>

        {isDirty && (
          <div className="mt-4 flex items-center gap-2 text-xs text-amber-800 bg-amber-50/80 border border-amber-200/80 rounded-lg px-3 py-2">
            <Info className="w-3.5 h-3.5 shrink-0 text-amber-700" aria-hidden="true" />
            <span>Inputs changed — click Calculate EMI to refresh these results.</span>
          </div>
        )}

        {/* Primary Output Breakdown Rows (Hairline Dividers, No Nested Cards) */}
        <dl className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6">
          <div>
            <dt className="text-xs font-medium text-slate-500">Total Interest Payable</dt>
            <dd className="mt-1 text-xl font-mono font-semibold tabular-nums text-slate-900">
              {formatINR(result.totalInterest)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Total Amount Payable</dt>
            <dd className="mt-1 text-xl font-mono font-semibold tabular-nums text-slate-900">
              {formatINR(result.totalPayment)}
            </dd>
          </div>
        </dl>

        {/* Principal vs. Interest Visual Composition */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <h3 className="text-sm font-medium text-slate-800 mb-4">
            Principal vs. Interest Breakdown
          </h3>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Donut SVG */}
            <div className="relative w-36 h-36 shrink-0">
              <svg
                viewBox="0 0 140 140"
                className="w-full h-full -rotate-90"
                role="img"
                aria-label={`Principal is ${result.principalPercentage.toFixed(1)}% and interest is ${result.interestPercentage.toFixed(1)}% of total repayment`}
              >
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="16"
                />
                {result.interestPercentage > 0 && (
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="16"
                    strokeDasharray={`${interestStroke} ${circumference}`}
                    strokeDashoffset={-principalStroke}
                    className="transition-all duration-300"
                  />
                )}
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="16"
                  strokeDasharray={`${principalStroke} ${circumference}`}
                  strokeDashoffset="0"
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-lg font-mono font-semibold tabular-nums text-slate-900">
                  {result.principalPercentage.toFixed(1)}%
                </span>
                <span className="text-[11px] text-slate-500">Principal</span>
              </div>
            </div>

            {/* Structured Legend Table */}
            <div className="w-full space-y-3.5">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                  <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                    <span
                      className="w-2.5 h-2.5 rounded-xs bg-teal-700 shrink-0"
                      aria-hidden="true"
                    />
                    Principal Amount
                  </span>
                  <span className="font-mono tabular-nums text-slate-500">
                    {result.principalPercentage.toFixed(1)}%
                  </span>
                </div>
                <p className="text-sm font-mono font-medium tabular-nums text-slate-900 pl-4.5">
                  {formatINR(result.principal)}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                  <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                    <span
                      className="w-2.5 h-2.5 rounded-xs bg-amber-600 shrink-0"
                      aria-hidden="true"
                    />
                    Total Interest
                  </span>
                  <span className="font-mono tabular-nums text-slate-500">
                    {result.interestPercentage.toFixed(1)}%
                  </span>
                </div>
                <p className="text-sm font-mono font-medium tabular-nums text-slate-900 pl-4.5">
                  {formatINR(result.totalInterest)}
                </p>
              </div>
            </div>
          </div>

          {/* Proportional Horizontal Bar */}
          <div className="mt-5">
            <div
              className="h-2 w-full rounded-full bg-slate-100 overflow-hidden flex"
              aria-hidden="true"
            >
              <div
                className="h-full bg-teal-700 transition-all duration-300"
                style={{ width: `${result.principalPercentage}%` }}
              />
              {result.interestPercentage > 0 && (
                <div
                  className="h-full bg-amber-600 transition-all duration-300"
                  style={{ width: `${result.interestPercentage}%` }}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Zero-Interest Explanation Footer */}
      {result.isZeroInterest && (
        <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-600">
          Zero-interest rate applied: 100% of each installment goes toward principal repayment (
          <span className="font-mono text-slate-800">EMI = P ÷ N</span>).
        </div>
      )}
    </section>
  );
}
