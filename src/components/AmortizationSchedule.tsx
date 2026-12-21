import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  EmiResult,
  formatINR,
  generateAmortizationSchedule,
} from '../utils/emiCalculator';

interface AmortizationScheduleProps {
  result: EmiResult | null;
}

type ScheduleView = 'yearly' | 'monthly';

const INITIAL_MONTHLY_ROWS = 24;

export function AmortizationSchedule({ result }: AmortizationScheduleProps) {
  const [view, setView] = useState<ScheduleView>('yearly');
  const [showAllMonths, setShowAllMonths] = useState(false);

  const schedule = useMemo(() => {
    if (!result) {
      return null;
    }
    return generateAmortizationSchedule(result);
  }, [result]);

  if (!result || !schedule) {
    return null;
  }

  const visibleMonthlyRows = showAllMonths
    ? schedule.monthly
    : schedule.monthly.slice(0, INITIAL_MONTHLY_ROWS);
  const hasHiddenMonths = schedule.monthly.length > INITIAL_MONTHLY_ROWS;

  return (
    <section
      id="schedule"
      aria-labelledby="schedule-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2
            id="schedule-heading"
            className="text-xl font-semibold tracking-tight text-slate-900"
          >
            Amortization Schedule
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Track how principal repayment and interest evolve over{' '}
            <span className="font-mono tabular-nums text-slate-700">
              {result.totalMonths}
            </span>{' '}
            {result.totalMonths === 1 ? 'month' : 'months'}.
          </p>
        </div>

        <div
          role="group"
          aria-label="Schedule grouping"
          className="inline-flex items-center self-start sm:self-auto p-1 rounded-lg bg-slate-100 border border-slate-200"
        >
          <button
            type="button"
            onClick={() => setView('yearly')}
            aria-pressed={view === 'yearly'}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
              view === 'yearly'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Yearly ({schedule.yearly.length})
          </button>
          <button
            type="button"
            onClick={() => setView('monthly')}
            aria-pressed={view === 'monthly'}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
              view === 'monthly'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Monthly ({schedule.monthly.length})
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        {view === 'yearly' ? (
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th scope="col" className="py-3 pr-4">
                  Year
                </th>
                <th scope="col" className="py-3 px-4 text-right">
                  Principal Paid
                </th>
                <th scope="col" className="py-3 px-4 text-right">
                  Interest Paid
                </th>
                <th scope="col" className="py-3 px-4 text-right">
                  Total Paid
                </th>
                <th scope="col" className="py-3 pl-4 text-right">
                  Ending Balance
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {schedule.yearly.map((row) => (
                <tr key={row.year} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 pr-4 font-medium text-slate-900 whitespace-nowrap">
                    Year {row.year}
                    {row.monthsCovered < 12 && (
                      <span className="ml-1.5 text-xs font-normal text-slate-500">
                        ({row.monthsCovered} {row.monthsCovered === 1 ? 'mo' : 'mos'})
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-teal-800">
                    {formatINR(row.principalPaid)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-amber-800">
                    {formatINR(row.interestPaid)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                    {formatINR(row.totalPaid)}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-600">
                    {formatINR(row.endingBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <>
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th scope="col" className="py-3 pr-4">
                    Month
                  </th>
                  <th scope="col" className="py-3 px-4 text-right">
                    EMI
                  </th>
                  <th scope="col" className="py-3 px-4 text-right">
                    Principal
                  </th>
                  <th scope="col" className="py-3 px-4 text-right">
                    Interest
                  </th>
                  <th scope="col" className="py-3 pl-4 text-right">
                    Balance
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {visibleMonthlyRows.map((row) => (
                  <tr key={row.month} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-900 whitespace-nowrap">
                      Month {row.month}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                      {formatINR(row.emi)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-teal-800">
                      {formatINR(row.principalPaid)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-amber-800">
                      {formatINR(row.interestPaid)}
                    </td>
                    <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-600">
                      {formatINR(row.closingBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {hasHiddenMonths && (
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  Showing {visibleMonthlyRows.length} of {schedule.monthly.length} months
                </p>
                <button
                  type="button"
                  onClick={() => setShowAllMonths((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                >
                  {showAllMonths ? (
                    <>
                      <span>Show First {INITIAL_MONTHLY_ROWS} Months</span>
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      <span>Show All {schedule.monthly.length} Months</span>
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
