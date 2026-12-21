import React from 'react';
import { AlertCircle, Calculator, RotateCcw } from 'lucide-react';
import {
  formatIndianUnitHelper,
  LOAN_PRESETS,
  LoanInputs,
  LoanPreset,
  TenureUnit,
  ValidationErrors,
} from '../utils/emiCalculator';

interface LoanFormProps {
  inputs: LoanInputs;
  errors: ValidationErrors;
  activePresetId: string | null;
  principalInputRef: React.RefObject<HTMLInputElement | null>;
  onFieldChange: (field: keyof Omit<LoanInputs, 'tenureUnit'>, value: string) => void;
  onTenureUnitChange: (unit: TenureUnit) => void;
  onCalculate: (event: React.FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
  onSelectPreset: (preset: LoanPreset) => void;
}

export function LoanForm({
  inputs,
  errors,
  activePresetId,
  principalInputRef,
  onFieldChange,
  onTenureUnitChange,
  onCalculate,
  onReset,
  onSelectPreset,
}: LoanFormProps) {
  const unitHelper = formatIndianUnitHelper(inputs.principal);

  return (
    <section
      aria-labelledby="loan-inputs-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between"
    >
      <div>
        <div className="mb-6">
          <h2
            id="loan-inputs-heading"
            className="text-xl font-semibold tracking-tight text-slate-900"
          >
            Loan Details
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter your principal, annual interest rate, and repayment tenure to compute your
            monthly installment.
          </p>
        </div>

        <form onSubmit={onCalculate} noValidate className="space-y-5">
          {/* Loan Amount Field */}
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <label
                htmlFor="loan-principal"
                className="block text-sm font-medium text-slate-800"
              >
                Loan Amount (₹)
              </label>
              {unitHelper && !errors.principal && (
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {unitHelper}
                </span>
              )}
            </div>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-mono font-medium text-slate-500"
              >
                ₹
              </span>
              <input
                ref={principalInputRef}
                id="loan-principal"
                name="principal"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="e.g. 1000000"
                value={inputs.principal}
                onChange={(e) => onFieldChange('principal', e.target.value)}
                aria-invalid={Boolean(errors.principal)}
                aria-describedby={errors.principal ? 'principal-error' : 'principal-hint'}
                className={`block w-full min-h-[44px] rounded-lg border pl-8 pr-3.5 py-2.5 text-base font-mono tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
                  errors.principal
                    ? 'border-red-500 bg-red-50/40 focus-visible:ring-red-500'
                    : 'border-slate-300 bg-white hover:border-slate-400 focus-visible:border-teal-700 focus-visible:ring-teal-700/30'
                }`}
              />
            </div>
            {errors.principal ? (
              <p
                id="principal-error"
                role="alert"
                className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{errors.principal}</span>
              </p>
            ) : (
              <p id="principal-hint" className="mt-1.5 text-xs text-slate-500">
                Enter the principal amount borrowed in Indian Rupees.
              </p>
            )}
          </div>

          {/* Annual Interest Rate Field */}
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <label
                htmlFor="annual-interest-rate"
                className="block text-sm font-medium text-slate-800"
              >
                Annual Interest Rate (%)
              </label>
              <span className="text-xs text-slate-500">p.a. · 0% allowed</span>
            </div>
            <div className="relative">
              <input
                id="annual-interest-rate"
                name="annualRate"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="e.g. 8.5"
                value={inputs.annualRate}
                onChange={(e) => onFieldChange('annualRate', e.target.value)}
                aria-invalid={Boolean(errors.annualRate)}
                aria-describedby={errors.annualRate ? 'rate-error' : 'rate-hint'}
                className={`block w-full min-h-[44px] rounded-lg border pl-3.5 pr-9 py-2.5 text-base font-mono tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
                  errors.annualRate
                    ? 'border-red-500 bg-red-50/40 focus-visible:ring-red-500'
                    : 'border-slate-300 bg-white hover:border-slate-400 focus-visible:border-teal-700 focus-visible:ring-teal-700/30'
                }`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-sm font-mono font-medium text-slate-500"
              >
                %
              </span>
            </div>
            {errors.annualRate ? (
              <p
                id="rate-error"
                role="alert"
                className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{errors.annualRate}</span>
              </p>
            ) : (
              <p id="rate-hint" className="mt-1.5 text-xs text-slate-500">
                Use 0 for interest-free or no-cost EMI plans.
              </p>
            )}
          </div>

          {/* Loan Tenure Field + Unit Segmented Toggle */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <label
                htmlFor="loan-tenure"
                className="block text-sm font-medium text-slate-800"
              >
                Loan Tenure
              </label>
              <div
                role="group"
                aria-label="Loan tenure unit"
                className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200"
              >
                <button
                  type="button"
                  onClick={() => onTenureUnitChange('years')}
                  aria-pressed={inputs.tenureUnit === 'years'}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                    inputs.tenureUnit === 'years'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Years
                </button>
                <button
                  type="button"
                  onClick={() => onTenureUnitChange('months')}
                  aria-pressed={inputs.tenureUnit === 'months'}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                    inputs.tenureUnit === 'months'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Months
                </button>
              </div>
            </div>

            <div className="relative">
              <input
                id="loan-tenure"
                name="tenure"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder={inputs.tenureUnit === 'years' ? 'e.g. 10' : 'e.g. 120'}
                value={inputs.tenure}
                onChange={(e) => onFieldChange('tenure', e.target.value)}
                aria-invalid={Boolean(errors.tenure)}
                aria-describedby={errors.tenure ? 'tenure-error' : 'tenure-hint'}
                className={`block w-full min-h-[44px] rounded-lg border pl-3.5 pr-20 py-2.5 text-base font-mono tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
                  errors.tenure
                    ? 'border-red-500 bg-red-50/40 focus-visible:ring-red-500'
                    : 'border-slate-300 bg-white hover:border-slate-400 focus-visible:border-teal-700 focus-visible:ring-teal-700/30'
                }`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-xs font-medium text-slate-500"
              >
                {inputs.tenureUnit === 'years' ? 'Years' : 'Months'}
              </span>
            </div>
            {errors.tenure ? (
              <p
                id="tenure-error"
                role="alert"
                className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{errors.tenure}</span>
              </p>
            ) : (
              <p id="tenure-hint" className="mt-1.5 text-xs text-slate-500">
                {inputs.tenureUnit === 'years'
                  ? 'Converted automatically into monthly installments (Years × 12).'
                  : 'Total number of monthly EMI installments.'}
              </p>
            )}
          </div>

          {/* Primary & Secondary Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            >
              <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Calculate EMI</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 hover:text-slate-900 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </form>
      </div>

      {/* Quick Presets Section */}
      <div id="presets" className="mt-7 pt-6 border-t border-slate-100">
        <div className="flex items-baseline justify-between gap-2 mb-3">
          <h3 className="text-sm font-medium text-slate-800">Sample Loan Scenarios</h3>
          <span className="text-xs text-slate-500">Click to apply</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {LOAN_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                  isSelected
                    ? 'border-teal-700 bg-teal-50/50 text-slate-900'
                    : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/70 hover:border-slate-300 text-slate-800'
                }`}
              >
                <div className="text-xs font-semibold text-slate-900 truncate">
                  {preset.label}
                </div>
                <div className="mt-0.5 text-xs font-mono tabular-nums text-slate-500 truncate">
                  {preset.summary}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
