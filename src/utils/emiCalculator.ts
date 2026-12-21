export type TenureUnit = 'years' | 'months';

export interface LoanInputs {
  principal: string;
  annualRate: string;
  tenure: string;
  tenureUnit: TenureUnit;
}

export interface ValidationErrors {
  principal?: string;
  annualRate?: string;
  tenure?: string;
}

export interface EmiResult {
  principal: number;
  annualRate: number;
  tenureValue: number;
  tenureUnit: TenureUnit;
  totalMonths: number;
  monthlyRate: number;
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
  principalPercentage: number;
  interestPercentage: number;
  isZeroInterest: boolean;
}

export interface MonthlyScheduleRow {
  month: number;
  openingBalance: number;
  emi: number;
  principalPaid: number;
  interestPaid: number;
  closingBalance: number;
}

export interface YearlyScheduleRow {
  year: number;
  monthsCovered: number;
  principalPaid: number;
  interestPaid: number;
  totalPaid: number;
  endingBalance: number;
}

export interface LoanPreset {
  id: string;
  label: string;
  summary: string;
  inputs: LoanInputs;
}

export const DEFAULT_LOAN_INPUTS: LoanInputs = {
  principal: '1000000',
  annualRate: '8.5',
  tenure: '10',
  tenureUnit: 'years',
};

export const EMPTY_LOAN_INPUTS: LoanInputs = {
  principal: '',
  annualRate: '',
  tenure: '',
  tenureUnit: 'years',
};

export const LOAN_PRESETS: LoanPreset[] = [
  {
    id: 'home-loan',
    label: 'Home Loan',
    summary: '₹50 Lakh · 8.5% · 20 yrs',
    inputs: {
      principal: '5000000',
      annualRate: '8.5',
      tenure: '20',
      tenureUnit: 'years',
    },
  },
  {
    id: 'car-loan',
    label: 'Car Loan',
    summary: '₹10 Lakh · 9.2% · 5 yrs',
    inputs: {
      principal: '1000000',
      annualRate: '9.2',
      tenure: '5',
      tenureUnit: 'years',
    },
  },
  {
    id: 'personal-loan',
    label: 'Personal Loan',
    summary: '₹3 Lakh · 11.5% · 36 mos',
    inputs: {
      principal: '300000',
      annualRate: '11.5',
      tenure: '36',
      tenureUnit: 'months',
    },
  },
  {
    id: 'zero-interest',
    label: 'No-Cost EMI (0%)',
    summary: '₹1.2 Lakh · 0% · 12 mos',
    inputs: {
      principal: '120000',
      annualRate: '0',
      tenure: '12',
      tenureUnit: 'months',
    },
  },
];

const STRICT_NUMBER_PATTERN = /^[+-]?(\d+\.?\d*|\.\d+)$/;

/**
 * Safely parses a numeric string, optionally stripping commas used in formatted numbers.
 */
export function parseNumericInput(raw: string, allowCommas = false): number | null {
  const cleaned = allowCommas ? raw.replace(/,/g, '').trim() : raw.trim();
  if (!cleaned || !STRICT_NUMBER_PATTERN.test(cleaned)) {
    return null;
  }
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Validates all Loan EMI Calculator inputs and returns field-specific error messages.
 */
export function validateLoanInputs(inputs: LoanInputs): {
  isValid: boolean;
  errors: ValidationErrors;
  parsed?: {
    principal: number;
    annualRate: number;
    tenure: number;
    tenureUnit: TenureUnit;
  };
} {
  const errors: ValidationErrors = {};

  const principal = parseNumericInput(inputs.principal, true);
  if (inputs.principal.trim() === '') {
    errors.principal = 'Loan amount is required.';
  } else if (principal === null) {
    errors.principal = 'Enter a valid numeric loan amount.';
  } else if (principal <= 0) {
    errors.principal = 'Loan amount must be greater than ₹0.';
  } else if (principal > 1_000_000_000_000) {
    errors.principal = 'Loan amount cannot exceed ₹1,00,000 Crore.';
  }

  const annualRate = parseNumericInput(inputs.annualRate, false);
  if (inputs.annualRate.trim() === '') {
    errors.annualRate = 'Annual interest rate is required.';
  } else if (annualRate === null) {
    errors.annualRate = 'Enter a valid numeric interest rate.';
  } else if (annualRate < 0) {
    errors.annualRate = 'Interest rate cannot be negative.';
  } else if (annualRate > 100) {
    errors.annualRate = 'Annual interest rate cannot exceed 100%.';
  }

  const tenure = parseNumericInput(inputs.tenure, false);
  if (inputs.tenure.trim() === '') {
    errors.tenure = 'Loan tenure is required.';
  } else if (tenure === null) {
    errors.tenure = 'Enter a valid numeric loan tenure.';
  } else if (tenure <= 0) {
    errors.tenure = 'Loan tenure must be greater than 0.';
  } else if (inputs.tenureUnit === 'months') {
    if (!Number.isInteger(tenure)) {
      errors.tenure = 'Tenure in months must be a whole number (at least 1).';
    } else if (tenure > 1200) {
      errors.tenure = 'Tenure cannot exceed 1,200 months (100 years).';
    }
  } else {
    const totalMonths = tenure * 12;
    if (totalMonths < 1) {
      errors.tenure = 'Tenure must be at least 1 month.';
    } else if (Math.abs(totalMonths - Math.round(totalMonths)) > 1e-6) {
      errors.tenure =
        'Tenure in years must equal a whole number of months (e.g., 1, 1.5, or 5 years).';
    } else if (Math.round(totalMonths) > 1200) {
      errors.tenure = 'Tenure cannot exceed 100 years.';
    }
  }

  const isValid = Object.keys(errors).length === 0;
  if (!isValid || principal === null || annualRate === null || tenure === null) {
    return { isValid: false, errors };
  }

  return {
    isValid: true,
    errors: {},
    parsed: {
      principal,
      annualRate,
      tenure,
      tenureUnit: inputs.tenureUnit,
    },
  };
}

/**
 * Calculates Monthly EMI, Total Interest Payable, and Total Amount Payable.
 * Formula: EMI = P × R × (1 + R)^N / ((1 + R)^N − 1)
 * Zero-interest case (R = 0): EMI = P / N
 */
export function calculateEmi(
  principal: number,
  annualRate: number,
  tenureValue: number,
  tenureUnit: TenureUnit
): EmiResult {
  const totalMonths =
    tenureUnit === 'years' ? Math.round(tenureValue * 12) : Math.round(tenureValue);

  if (annualRate === 0) {
    const monthlyEmi = principal / totalMonths;
    return {
      principal,
      annualRate: 0,
      tenureValue,
      tenureUnit,
      totalMonths,
      monthlyRate: 0,
      monthlyEmi,
      totalInterest: 0,
      totalPayment: principal,
      principalPercentage: 100,
      interestPercentage: 0,
      isZeroInterest: true,
    };
  }

  const monthlyRate = annualRate / 12 / 100;
  const compoundFactor = Math.pow(1 + monthlyRate, totalMonths);
  const monthlyEmi = (principal * monthlyRate * compoundFactor) / (compoundFactor - 1);
  const totalPayment = monthlyEmi * totalMonths;
  const totalInterest = Math.max(0, totalPayment - principal);
  const principalPercentage = (principal / totalPayment) * 100;
  const interestPercentage = 100 - principalPercentage;

  return {
    principal,
    annualRate,
    tenureValue,
    tenureUnit,
    totalMonths,
    monthlyRate,
    monthlyEmi,
    totalInterest,
    totalPayment,
    principalPercentage,
    interestPercentage,
    isZeroInterest: false,
  };
}

/**
 * Generates both monthly and yearly amortization schedules for a calculated EMI result.
 */
export function generateAmortizationSchedule(result: EmiResult): {
  monthly: MonthlyScheduleRow[];
  yearly: YearlyScheduleRow[];
} {
  const monthly: MonthlyScheduleRow[] = [];
  const yearly: YearlyScheduleRow[] = [];

  let balance = result.principal;
  let yearPrincipal = 0;
  let yearInterest = 0;
  let yearMonths = 0;

  for (let month = 1; month <= result.totalMonths; month++) {
    const openingBalance = balance;
    const interestPaid = result.isZeroInterest ? 0 : openingBalance * result.monthlyRate;
    let principalPaid = result.monthlyEmi - interestPaid;

    // Prevent floating-point residual balance on the final installment
    if (month === result.totalMonths || principalPaid > openingBalance) {
      principalPaid = openingBalance;
    }

    const closingBalance = Math.max(0, openingBalance - principalPaid);
    const actualEmi = principalPaid + interestPaid;

    monthly.push({
      month,
      openingBalance,
      emi: actualEmi,
      principalPaid,
      interestPaid,
      closingBalance,
    });

    yearPrincipal += principalPaid;
    yearInterest += interestPaid;
    yearMonths += 1;
    balance = closingBalance;

    if (month % 12 === 0 || month === result.totalMonths) {
      yearly.push({
        year: Math.ceil(month / 12),
        monthsCovered: yearMonths,
        principalPaid: yearPrincipal,
        interestPaid: yearInterest,
        totalPaid: yearPrincipal + yearInterest,
        endingBalance: closingBalance,
      });
      yearPrincipal = 0;
      yearInterest = 0;
      yearMonths = 0;
    }
  }

  return { monthly, yearly };
}

/**
 * Formats a number in Indian Rupees (₹) using the Indian numbering system (en-IN).
 */
export function formatINR(amount: number, decimals = 2): string {
  const safeAmount = Math.abs(amount) < 0.005 ? 0 : amount;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safeAmount);
}

/**
 * Returns a human-readable Indian unit helper (Thousands / Lakhs / Crores) for large amounts.
 */
export function formatIndianUnitHelper(rawPrincipal: string): string | null {
  const value = parseNumericInput(rawPrincipal, true);
  if (value === null || value <= 0) {
    return null;
  }
  if (value >= 10_000_000) {
    const crores = value / 10_000_000;
    return `${crores.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Crore`;
  }
  if (value >= 100_000) {
    const lakhs = value / 100_000;
    return `${lakhs.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Lakh`;
  }
  if (value >= 1_000) {
    const thousands = value / 1_000;
    return `${thousands.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Thousand`;
  }
  return formatINR(value, 0);
}
