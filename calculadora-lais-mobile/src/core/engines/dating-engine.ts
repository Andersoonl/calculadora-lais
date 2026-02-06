/**
 * Dating calculation engine.
 *
 * Converted from Python backend/app/core/dating_engine.py
 */

import { addDays, differenceInDays, parseISO, format } from 'date-fns';
import {
  GestationalAge,
  Measurement,
  DatingInput,
  DatingOutput,
  PreviousExam,
  GestationalMilestone,
  gestationalAgeToTotalDays,
  totalDaysToGestationalAge,
  measurementToMm,
} from '../../lib/types';
import { estimateGaFromCrl } from '../formulas/crl';

/**
 * Gestational milestones with clinical significance
 */
const GESTATIONAL_MILESTONES = [
  { name: 'Fim do 1o trimestre', weeks: 14 },
  { name: 'Morfológico', weeks: 20 },
  { name: 'Viabilidade fetal', weeks: 24 },
  { name: 'Fim do 2o trimestre', weeks: 28 },
  { name: 'Termo precoce', weeks: 37 },
  { name: 'Termo completo', weeks: 39 },
  { name: 'Termo', weeks: 40 },
  { name: 'Pós-termo', weeks: 42 },
];

/**
 * Calculate gestational age and expected delivery date.
 *
 * Supports dating by:
 * - LMP (Last Menstrual Period / DUM)
 * - EDD (Expected Delivery Date / DPP)
 * - Previous exam (data de exame anterior + IG)
 * - CRL (Crown-Rump Length / CCN)
 * - Manual GA input (IG informada diretamente)
 */
export function calculateDating(input: DatingInput): DatingOutput {
  const examDate = parseISO(input.exam_date);
  let method: string;
  let gaDays: number;
  let lmpDate: Date | undefined;

  if (input.lmp) {
    // Calculate by LMP
    lmpDate = parseISO(input.lmp);
    gaDays = differenceInDays(examDate, lmpDate);
    method = 'DUM';
  } else if (input.edd) {
    // Calculate by EDD (back-calculate LMP)
    // EDD = LMP + 280 days, so LMP = EDD - 280 days
    const eddDate = parseISO(input.edd);
    lmpDate = addDays(eddDate, -280);
    gaDays = differenceInDays(examDate, lmpDate);
    method = 'DPP';
  } else if (input.previous_exam) {
    // Calculate from previous exam
    const prev = input.previous_exam;
    const prevGaDays = gestationalAgeToTotalDays(prev.gestational_age);
    const prevDate = parseISO(prev.date);
    const daysElapsed = differenceInDays(examDate, prevDate);
    gaDays = prevGaDays + daysElapsed;
    // Back-calculate LMP
    lmpDate = addDays(examDate, -gaDays);
    method = 'Exame anterior';
  } else if (input.gestational_age) {
    // Manual GA input
    gaDays = gestationalAgeToTotalDays(input.gestational_age);
    // Back-calculate LMP
    lmpDate = addDays(examDate, -gaDays);
    method = 'IG informada';
  } else if (input.crl) {
    // Calculate by CRL
    const crlMm = measurementToMm(input.crl);
    gaDays = estimateGaFromCrl(crlMm);
    // Back-calculate LMP
    lmpDate = addDays(examDate, -gaDays);
    method = 'CCN';
  } else {
    throw new Error('Nenhum método de datação fornecido');
  }

  // Validate gestational age range
  if (gaDays < 0) {
    throw new Error('Idade gestacional não pode ser negativa');
  }
  if (gaDays > 44 * 7) {
    throw new Error('Idade gestacional muito avançada (>44 semanas)');
  }

  // Calculate EDD (Expected Delivery Date / DPP)
  // EDD = LMP + 280 days (Naegele's rule)
  let edd: Date;
  if (lmpDate) {
    edd = addDays(lmpDate, 280);
  } else {
    // Fallback: 40 weeks - current GA
    const remainingDays = 280 - gaDays;
    edd = addDays(examDate, remainingDays);
  }

  // Calculate conception date (approximately 14 days after LMP)
  let conceptionDate: Date | undefined;
  if (lmpDate) {
    conceptionDate = addDays(lmpDate, 14);
  }

  const gestationalAge = totalDaysToGestationalAge(gaDays);

  // Calculate trimester
  const trimester = getTrimester(gestationalAge);
  const trimesterLabels: Record<1 | 2 | 3, string> = {
    1: '1o Trimestre',
    2: '2o Trimestre',
    3: '3o Trimestre',
  };

  // Calculate months (gestational months are 4 weeks each)
  const months = Math.floor(gaDays / 28);
  const monthsLabel = getMonthsLabel(months);

  // Calculate milestones
  const milestones = calculateMilestones(gestationalAge, examDate, lmpDate);

  // Calculate confidence range for CRL method
  let confidenceRange: DatingOutput['confidence_range'];
  if (input.crl) {
    // CRL dating has ±3-5 days margin in first trimester
    const marginDays = gestationalAge.weeks < 10 ? 3 : 5;
    confidenceRange = {
      min_days: gaDays - marginDays,
      max_days: gaDays + marginDays,
      label: `±${marginDays} dias`,
    };
  }

  return {
    gestational_age: gestationalAge,
    edd: format(edd, 'yyyy-MM-dd'),
    method,
    lmp_date: lmpDate ? format(lmpDate, 'yyyy-MM-dd') : undefined,
    conception_date: conceptionDate ? format(conceptionDate, 'yyyy-MM-dd') : undefined,
    exam_date: input.exam_date,
    trimester,
    trimester_label: trimesterLabels[trimester],
    months,
    months_label: monthsLabel,
    milestones,
    confidence_range: confidenceRange,
  };
}

/**
 * Calculate gestational age from LMP.
 */
export function calculateGaFromLmp(lmp: Date, examDate: Date): GestationalAge {
  if (lmp >= examDate) {
    throw new Error('DUM deve ser anterior à data do exame');
  }

  const days = differenceInDays(examDate, lmp);

  if (days < 0) {
    throw new Error('Idade gestacional não pode ser negativa');
  }

  return totalDaysToGestationalAge(days);
}

/**
 * Calculate expected delivery date from LMP using Naegele's rule.
 * EDD = LMP + 280 days
 */
export function calculateEddFromLmp(lmp: Date): Date {
  return addDays(lmp, 280);
}

/**
 * Back-calculate LMP from EDD.
 * LMP = EDD - 280 days
 */
export function calculateLmpFromEdd(edd: Date): Date {
  return addDays(edd, -280);
}

/**
 * Format gestational age as string.
 */
export function formatGestationalAge(ga: GestationalAge): string {
  return `${ga.weeks}s ${ga.days}d`;
}

/**
 * Calculate trimester from gestational age.
 */
export function getTrimester(ga: GestationalAge): 1 | 2 | 3 {
  const totalWeeks = ga.weeks + ga.days / 7;
  if (totalWeeks < 14) return 1;
  if (totalWeeks < 28) return 2;
  return 3;
}

/**
 * Get months label in Portuguese.
 */
export function getMonthsLabel(months: number): string {
  if (months === 0) return 'Menos de 1 mês';
  if (months === 1) return '1 mês';
  return `${months} meses`;
}

/**
 * Calculate gestational milestones status.
 */
export function calculateMilestones(
  ga: GestationalAge,
  examDate: Date,
  lmpDate?: Date
): GestationalMilestone[] {
  const currentDays = gestationalAgeToTotalDays(ga);

  return GESTATIONAL_MILESTONES.map((milestone) => {
    const milestoneDays = milestone.weeks * 7;
    const daysUntil = milestoneDays - currentDays;

    let status: GestationalMilestone['status'];
    if (daysUntil < -7) {
      status = 'passed';
    } else if (daysUntil <= 7) {
      status = 'current';
    } else {
      status = 'upcoming';
    }

    // Calculate date if LMP is available
    let date: string | undefined;
    if (lmpDate && status === 'upcoming') {
      const milestoneDate = addDays(lmpDate, milestoneDays);
      date = format(milestoneDate, 'yyyy-MM-dd');
    }

    return {
      name: milestone.name,
      weeks: milestone.weeks,
      status,
      days_until: status === 'upcoming' ? daysUntil : undefined,
      date,
    };
  });
}

/**
 * Get trimester color for UI display.
 */
export function getTrimesterColor(trimester: 1 | 2 | 3): string {
  switch (trimester) {
    case 1:
      return '#8B5CF6'; // Purple
    case 2:
      return '#0EA5E9'; // Blue
    case 3:
      return '#10B981'; // Green
  }
}

/**
 * Convert weeks to approximate months of pregnancy.
 * Uses the common approximation where each month is ~4.3 weeks.
 */
export function weeksToMonths(weeks: number, days: number = 0): number {
  const totalWeeks = weeks + days / 7;
  return Math.floor(totalWeeks / 4.3);
}
