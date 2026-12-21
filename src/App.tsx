import React, { useRef, useState } from 'react';
import { AmortizationSchedule } from './components/AmortizationSchedule';
import { EmiSummaryCard } from './components/EmiSummaryCard';
import { FormulaReference } from './components/FormulaReference';
import { LoanForm } from './components/LoanForm';
import {
  calculateEmi,
  DEFAULT_LOAN_INPUTS,
  EmiResult,
  EMPTY_LOAN_INPUTS,
  LoanInputs,
  LoanPreset,
  TenureUnit,
  validateLoanInputs,
  ValidationErrors,
} from './utils/emiCalculator';

function computeInitialResult(): EmiResult | null {
  const check = validateLoanInputs(DEFAULT_LOAN_INPUTS);
  if (!check.isValid || !check.parsed) {
    return null;
  }
  return calculateEmi(
    check.parsed.principal,
    check.parsed.annualRate,
    check.parsed.tenure,
    check.parsed.tenureUnit
  );
}

export default function App() {
  const [inputs, setInputs] = useState<LoanInputs>(DEFAULT_LOAN_INPUTS);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [result, setResult] = useState<EmiResult | null>(computeInitialResult);
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const principalInputRef = useRef<HTMLInputElement | null>(null);

  const handleFieldChange = (
    field: keyof Omit<LoanInputs, 'tenureUnit'>,
    value: string
  ) => {
    const nextInputs: LoanInputs = { ...inputs, [field]: value };
    setInputs(nextInputs);
    setIsDirty(true);
    setActivePresetId(null);

    if (errors[field]) {
      const validation = validateLoanInputs(nextInputs);
      setErrors((prev) => ({
        ...prev,
        [field]: validation.errors[field],
      }));
    }
  };

  const handleTenureUnitChange = (unit: TenureUnit) => {
    if (unit === inputs.tenureUnit) {
      return;
    }
    const nextInputs: LoanInputs = { ...inputs, tenureUnit: unit };
    setInputs(nextInputs);
    setIsDirty(true);
    setActivePresetId(null);

    if (errors.tenure) {
      const validation = validateLoanInputs(nextInputs);
      setErrors((prev) => ({
        ...prev,
        tenure: validation.errors.tenure,
      }));
    }
  };

  const handleCalculate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateLoanInputs(inputs);

    if (!validation.isValid || !validation.parsed) {
      setErrors(validation.errors);
      setResult(null);
      setIsDirty(false);
      return;
    }

    const computed = calculateEmi(
      validation.parsed.principal,
      validation.parsed.annualRate,
      validation.parsed.tenure,
      validation.parsed.tenureUnit
    );
    setErrors({});
    setResult(computed);
    setIsDirty(false);
  };

  const handleReset = () => {
    setInputs(EMPTY_LOAN_INPUTS);
    setErrors({});
    setResult(null);
    setIsDirty(false);
    setActivePresetId(null);
  };

  const handleNewCalculation = () => {
    handleReset();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      principalInputRef.current?.focus();
    }, 100);
  };

  const handleSelectPreset = (preset: LoanPreset) => {
    const nextInputs = { ...preset.inputs };
    setInputs(nextInputs);
    setActivePresetId(preset.id);

    const validation = validateLoanInputs(nextInputs);
    if (validation.isValid && validation.parsed) {
      setErrors({});
      setResult(
        calculateEmi(
          validation.parsed.principal,
          validation.parsed.annualRate,
          validation.parsed.tenure,
          validation.parsed.tenureUnit
        )
      );
      setIsDirty(false);
    }
  };

  const handleLoadSample = () => {
    const nextInputs = { ...DEFAULT_LOAN_INPUTS };
    setInputs(nextInputs);
    setActivePresetId(null);
    setErrors({});
    setResult(computeInitialResult());
    setIsDirty(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#calculator"
            className="text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus:outline-none focus-visible:underline"
          >
            Loan EMI Calculator
          </a>

          <nav
            aria-label="Page sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#calculator"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Calculator
            </a>
            <a
              href="#presets"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Presets
            </a>
            <a
              href="#schedule"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Schedule
            </a>
            <a
              href="#formula"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Formula
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleNewCalculation}
              className="px-4 py-2 min-h-[40px] rounded-lg bg-slate-900 text-white text-xs sm:text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
            >
              New Calculation
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main id="calculator" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Page Heading */}
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 [text-wrap:balance]">
            Plan your monthly loan repayments in Indian Rupees
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Compute your exact monthly EMI, total interest cost, and full repayment schedule
            with instant validation and Indian Rupee formatting.
          </p>
        </div>

        {/* Two-Column Calculator Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 flex">
            <div className="w-full flex flex-col [&>section]:flex-1">
              <LoanForm
                inputs={inputs}
                errors={errors}
                activePresetId={activePresetId}
                principalInputRef={principalInputRef}
                onFieldChange={handleFieldChange}
                onTenureUnitChange={handleTenureUnitChange}
                onCalculate={handleCalculate}
                onReset={handleReset}
                onSelectPreset={handleSelectPreset}
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="w-full flex flex-col [&>section]:flex-1">
              <EmiSummaryCard
                result={result}
                errors={errors}
                isDirty={isDirty}
                onLoadSample={handleLoadSample}
              />
            </div>
          </div>
        </div>

        {/* Amortization Breakdown Table */}
        <AmortizationSchedule result={result} />

        {/* EMI Formula Reference */}
        <FormulaReference result={result} />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>Loan EMI Calculator · Indian Rupee (₹) Reducing-Balance Schedule</p>
          <p>Figures are for financial planning estimates; confirm final terms with your lender.</p>
        </div>
      </footer>
    </div>
  );
}
