/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SexType = 'male' | 'female';

export type SmokingType = 'never' | 'former' | 'current';

export type EducationType = 
  | 'under_9th' 
  | '9_11th' 
  | 'high_school' 
  | 'some_college' 
  | 'college_graduate';

export type IncomeLevelType = 'low' | 'middle' | 'high' | 'custom';

export interface ScreeningInputs {
  age: number;
  sex: SexType;
  heightCm: number;
  weightKg: number;
  waistCm: number;
  sbp: number; // Systolic Blood Pressure
  dbp: number; // Diastolic Blood Pressure
  smoking: SmokingType;
  activityModerateMinWeek: number;
  activityVigorousMinWeek: number;
  sittingHoursDay: number;
  education: EducationType;
  incomeLevel: IncomeLevelType;
  incomePovertyRatio: number; // 1.0 (low), 2.5 (middle), 4.0 (high) or custom
  kcal: number;
  sodiumMg: number;
  fiberG: number;
  // Optional diet inputs: if empty, NHANES means are used.
  sugarG: string; // Keep as string for empty input handling in form
  satFatG: string;
  potassiumMg: string;
}

export interface ContributionFactor {
  id: string;
  name: string; // Factor name in Korean
  valueText: string;
  thresholdText: string;
  isHighRisk: boolean;
  type: 'body' | 'bp' | 'lifestyle' | 'diet';
}

export interface Recommendation {
  id: string;
  title: string;
  desc: string;
  icon: string;
}

export interface ScreeningResult {
  riskPercentage: number;
  riskCategory: 'low' | 'moderate' | 'high';
  calculatedBmi: number;
  contributingFactors: ContributionFactor[];
  dietFeedback: ContributionFactor[];
  recommendations: Recommendation[];
  standardizedValues: { [key: string]: number };
  rawLogit: number;
  derivedVariables: {
    sugarPctKcal: number;
    satFatPctKcal: number;
    fiberGPer1000kcal: number;
    sodiumMgPer1000kcal: number;
  };
}

export interface DietPreset {
  name: string;
  description: string;
  kcal: number;
  sodiumMg: number;
  fiberG: number;
  sugarG: number;
  satFatG: number;
  potassiumMg: number;
}
