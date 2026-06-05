/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ScreeningInputs, ScreeningResult, ContributionFactor, Recommendation, DietPreset } from './types';

// Intercept
const INTERCEPT = -0.0278833808;

// Continuous Variables lookup (Excluding diet variables from risk probability calculation)
export const CONTINUOUS_VARIABLES = {
  age: { mean: 51.132, sd: 17.516, coeff: 0.156, label: '연령 (Age)' },
  bmi: { mean: 29.656, sd: 7.116, coeff: -0.400, label: '체질량지수 (BMI)' },
  waist_cm: { mean: 100.516, sd: 16.915, coeff: 1.504, label: '허리둘레 (Waist)' },
  sbp: { mean: 126.168, sd: 20.059, coeff: 0.661, label: '수축기 혈압 (SBP)' },
  dbp: { mean: 72.342, sd: 12.822, coeff: 0.202, label: '이완기 혈압 (DBP)' },
  met_min_week: { mean: 4306.370, sd: 7099.552, coeff: -0.026, label: '신체활동량 (Physical Activity)' },
  sitting_min_day: { mean: 330.886, sd: 197.737, coeff: -0.003, label: '앉아있는 시간 (Sitting Time)' },
  income_poverty_ratio: { mean: 2.571, sd: 1.599, coeff: -0.066, label: '소득 대비 빈곤 비율 (PIR)' }
};

// Categorical coefficients
export const CATEGORICAL_COEFFICIENTS = {
  sex: {
    male: -0.415,
    female: 0.192
  },
  education: {
    under_9th: 0.259,
    '9_11th': 0.422,
    high_school: -0.305,
    some_college: -0.361,
    college_graduate: -0.238
  },
  smoking: {
    current: 0.077,
    former: -0.086,
    never: -0.214
  }
};

// Standard dietary presets in Korea to help users enter values easily
export const DIET_PRESETS: DietPreset[] = [
  {
    name: "🥩 패스트푸드 및 가공식품 위주 식단",
    description: "햄버거, 라면, 짜장면, 가공육 위주로 식이섬유는 부족하고 당류 및 나트륨 함량이 강한 일반적 서구식 식질환 유형.",
    kcal: 2500,
    sodiumMg: 4900,
    fiberG: 9.5,
    sugarG: 115,
    satFatG: 38,
    potassiumMg: 1700
  },
  {
    name: "🍛 전형적인 현대 한국식 식단 (K-급식/외식)",
    description: "찌개류, 김치, 가벼운 육류 반찬과 흰 쌀밥 중심. 나트륨이 다소 높고 식이섬유 및 칼륨은 보통 수준.",
    kcal: 2000,
    sodiumMg: 3600,
    fiberG: 15.0,
    sugarG: 65,
    satFatG: 22,
    potassiumMg: 2300
  },
  {
    name: "🥗 SDG 지향 친환경·저염 고식이섬유 식단",
    description: "잡곡밥, 과채류, 콩류, 저염 반찬 중심. 식이섬유와 칼륨이 풍부하고 포화지방과 나트륨을 이상적으로 최소화한 구성.",
    kcal: 1800,
    sodiumMg: 1800,
    fiberG: 28.5,
    sugarG: 32,
    satFatG: 11,
    potassiumMg: 3200
  },
  {
    name: "📊 국민건강영양조사(NHANES) 평균 프로필",
    description: "기초 데이터셋 성인 집단(NHANES 2017-2018)의 통계적 평균 식생활 지표값 적용.",
    kcal: 2019,
    sodiumMg: 3315,
    fiberG: 16.5,
    sugarG: 100.8,
    satFatG: 25.9,
    potassiumMg: 2498
  }
];

// Helper to standardize continuous variable
function getStandardizedValue(value: number, key: keyof typeof CONTINUOUS_VARIABLES): number {
  const config = CONTINUOUS_VARIABLES[key];
  return (value - config.mean) / config.sd;
}

/**
 * Calculates the metabolic syndrome risk using the logistic regression model
 */
export function calculateMetabolicSyndromeRisk(inputs: ScreeningInputs): ScreeningResult {
  const {
    age,
    sex,
    heightCm,
    weightKg,
    waistCm,
    sbp,
    dbp,
    smoking,
    activityModerateMinWeek,
    activityVigorousMinWeek,
    sittingHoursDay,
    education,
    incomeLevel,
    incomePovertyRatio,
    kcal,
    sodiumMg,
    fiberG,
    sugarG,
    satFatG,
    potassiumMg
  } = inputs;

  // 1. Calculate BMI
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);

  // 2. Resolve optional diet values (use mean if not entered or empty)
  const resolvedSugarG = sugarG.trim() === '' ? 100.8 : parseFloat(sugarG);
  const resolvedSatFatG = satFatG.trim() === '' ? 25.9 : parseFloat(satFatG);
  const resolvedPotassiumMg = potassiumMg.trim() === '' ? 2498 : parseFloat(potassiumMg);

  // 3. Derive variables with zero calorie guard
  const safeKcal = Math.max(kcal, 1);
  const sugarPctKcal = (resolvedSugarG * 4 / safeKcal) * 100;
  const satFatPctKcal = (resolvedSatFatG * 9 / safeKcal) * 100;
  const fiberGPer1000kcal = fiberG / safeKcal * 1000;
  const sodiumMgPer1000kcal = sodiumMg / safeKcal * 1000;

  // 4. Convert sitting hours to sitting minutes per day
  const sittingMinDay = sittingHoursDay * 60;

  // 5. Convert moderate and vigorous exercise to MET minutes per week as instructed
  // met_min_week = moderate_minutes_per_week * 4 + vigorous_minutes_per_week * 8
  const metMinWeek = activityModerateMinWeek * 4 + activityVigorousMinWeek * 8;

  // 6. Standardize continuous values used in prediction model
  const stdValues: { [key: string]: number } = {
    age: getStandardizedValue(age, 'age'),
    bmi: getStandardizedValue(bmi, 'bmi'),
    waist_cm: getStandardizedValue(waistCm, 'waist_cm'),
    sbp: getStandardizedValue(sbp, 'sbp'),
    dbp: getStandardizedValue(dbp, 'dbp'),
    met_min_week: getStandardizedValue(metMinWeek, 'met_min_week'),
    sitting_min_day: getStandardizedValue(sittingMinDay, 'sitting_min_day'),
    income_poverty_ratio: getStandardizedValue(incomePovertyRatio, 'income_poverty_ratio'),
  };

  // 7. Compute log-odds sum (z) using updated weights [STRICTLY EXCLUDING DIET VARIABLES]
  let z = INTERCEPT;

  z += CONTINUOUS_VARIABLES.age.coeff * stdValues.age;
  z += CONTINUOUS_VARIABLES.bmi.coeff * stdValues.bmi;
  z += CONTINUOUS_VARIABLES.waist_cm.coeff * stdValues.waist_cm;
  z += CONTINUOUS_VARIABLES.sbp.coeff * stdValues.sbp;
  z += CONTINUOUS_VARIABLES.dbp.coeff * stdValues.dbp;
  z += CONTINUOUS_VARIABLES.met_min_week.coeff * stdValues.met_min_week;
  z += CONTINUOUS_VARIABLES.sitting_min_day.coeff * stdValues.sitting_min_day;
  z += CONTINUOUS_VARIABLES.income_poverty_ratio.coeff * stdValues.income_poverty_ratio;

  // Categorical coefficients integration
  const sexCoeff = CATEGORICAL_COEFFICIENTS.sex[sex];
  const eduCoeff = CATEGORICAL_COEFFICIENTS.education[education];
  const smokeCoeff = CATEGORICAL_COEFFICIENTS.smoking[smoking];

  z += sexCoeff;
  z += eduCoeff;
  z += smokeCoeff;

  // 8. Compute probability
  const riskProbability = 1 / (1 + Math.exp(-z));
  const riskPercentage = Math.round(riskProbability * 100);

  // Choose risk category based on low-cost screening thresholds without blood chemistry
  let riskCategory: 'low' | 'moderate' | 'high' = 'low';
  if (riskProbability >= 0.55) {
    riskCategory = 'high';
  } else if (riskProbability >= 0.35) {
    riskCategory = 'moderate';
  }

  // 9. Find contributing factors for CLINICAL & LIFESTYLE MODEL ONLY (Used in regression)
  const contributingFactors: ContributionFactor[] = [];

  // - waist circumference high (Using male >= 102 cm, female >= 88 cm)
  const isWaistHigh = (sex === 'male' && waistCm >= 102) || (sex === 'female' && waistCm >= 88);
  contributingFactors.push({
    id: 'waist',
    name: '복부 비만 (허리둘레)',
    valueText: `${waistCm} cm`,
    thresholdText: sex === 'male' ? '남성 기준 ≥102 cm 상회' : '여성 기준 ≥88 cm 상회',
    isHighRisk: isWaistHigh,
    type: 'body'
  });

  // - blood pressure high
  const isBPHigh = sbp >= 130 || dbp >= 85;
  contributingFactors.push({
    id: 'bp',
    name: '높은 혈압 (BP)',
    valueText: `${sbp}/${dbp} mmHg`,
    thresholdText: '수축기 ≥130 mmHg 또는 이완기 ≥85 mmHg',
    isHighRisk: isBPHigh,
    type: 'bp'
  });

  // - BMI high
  const isBmiHigh = bmi >= 25;
  contributingFactors.push({
    id: 'bmi',
    name: '높은 체질량지수 (BMI)',
    valueText: `${bmi.toFixed(1)} kg/m²`,
    thresholdText: '과체중/비만 기준 ≥25 kg/m²',
    isHighRisk: isBmiHigh,
    type: 'body'
  });

  // - current smoker
  const isSmoker = smoking === 'current';
  contributingFactors.push({
    id: 'smoking',
    name: '흡연 유무 (Smoking)',
    valueText: smoking === 'current' ? '현재 흡연 중' : smoking === 'former' ? '과거 흡연' : '비흡연',
    thresholdText: '현재 흡연자 여부',
    isHighRisk: isSmoker,
    type: 'lifestyle'
  });

  // - physical activity low (moderate + vigorous < 150 minutes per week)
  const totalActivityMin = activityModerateMinWeek + activityVigorousMinWeek;
  const isActivityLow = totalActivityMin < 150;
  contributingFactors.push({
    id: 'activity',
    name: '신체 활동 부족',
    valueText: `${totalActivityMin} 분/주`,
    thresholdText: '주간 중고강도 운동량 합산 <150 분/주',
    isHighRisk: isActivityLow,
    type: 'lifestyle'
  });

  // - sitting time high
  const isSittingHigh = sittingHoursDay >= 8;
  contributingFactors.push({
    id: 'sitting',
    name: '장시간 좌식 일상 (Sitting)',
    valueText: `${sittingHoursDay} 시간/일`,
    thresholdText: '일일 앉아있는 시간 ≥8 시간',
    isHighRisk: isSittingHigh,
    type: 'lifestyle'
  });

  // 10. Generate Separate Dietary Feedbacks list (These MUST NOT change calculated risk probability)
  const dietFeedback: ContributionFactor[] = [];

  // - high sodium intake (> 2000mg)
  const isSodiumHigh = sodiumMg > 2000;
  dietFeedback.push({
    id: 'sodium_diet',
    name: '나트륨 조절',
    valueText: `${sodiumMg.toLocaleString()} mg/일`,
    thresholdText: '일일 권장값 2,000 mg 초과 우려',
    isHighRisk: isSodiumHigh,
    type: 'diet'
  });

  // - low fiber intake (< 20g)
  const isFiberLow = fiberG < 20;
  dietFeedback.push({
    id: 'fiber_diet',
    name: '식이섬유 조절',
    valueText: `${fiberG} g/일`,
    thresholdText: '식이섬유 일일 최소 권장 기준인 20 g 미만',
    isHighRisk: isFiberLow,
    type: 'diet'
  });

  // - high calorie intake (male > 2500, female > 2000)
  const calorieThreshold = sex === 'male' ? 2500 : 2000;
  const isCalorieHigh = kcal > calorieThreshold;
  dietFeedback.push({
    id: 'calorie_diet',
    name: '칼로리 조절',
    valueText: `${kcal.toLocaleString()} kcal/일`,
    thresholdText: `${sex === 'male' ? '남성' : '여성'} 상장 권역: ${calorieThreshold.toLocaleString()} kcal`,
    isHighRisk: isCalorieHigh,
    type: 'diet'
  });

  // - high sugar intake (> 50g)
  const isSugarHigh = resolvedSugarG > 50;
  dietFeedback.push({
    id: 'sugar_diet',
    name: '당류 조절',
    valueText: `${resolvedSugarG.toFixed(1)} g/일`,
    thresholdText: '권장 안전 기준 상한 50 g 초과 우려',
    isHighRisk: isSugarHigh,
    type: 'diet'
  });

  // - high saturated fat intake (> 20g)
  const isSatFatHigh = resolvedSatFatG > 20;
  dietFeedback.push({
    id: 'satfat_diet',
    name: '포화지방 조절',
    valueText: `${resolvedSatFatG.toFixed(1)} g/일`,
    thresholdText: '일일 권장 상한선 20 g 초과 우려',
    isHighRisk: isSatFatHigh,
    type: 'diet'
  });

  // 11. Formulate educational recommendations list based on clinical indicators and dietary feedback
  const recommendations: Recommendation[] = [];

  // Diet feedbacks (only for recommendations)
  if (isSodiumHigh) {
    recommendations.push({
      id: 'rec_sodium_diet',
      title: '나트륨 조절',
      desc: '추천: 짠 음식과 가공식품의 섭취량을 줄이십시오. 일상식 국물 섭취량을 최소한으로 조절하고 나트륨 배출을 유도하십시오.',
      icon: 'Droplet'
    });
  }

  if (isFiberLow) {
    recommendations.push({
      id: 'rec_fiber_diet',
      title: '식이섬유 조절',
      desc: '추천: 채소, 과일, 콩류, 통곡물의 섭취량을 늘릴 것을 권장합니다. 현미밥이나 잡곡밥을 기초 공급원으로 대안하십시오.',
      icon: 'Leaf'
    });
  }

  if (isCalorieHigh) {
    recommendations.push({
      id: 'rec_calorie_diet',
      title: '칼로리 조절',
      desc: '추천: 적절하고 균형 잡힌 하루 칼로리 섭취가 권장됩니다. 대사 에너지 과부하를 예방하고 영양소 비율을 최적화하세요.',
      icon: 'Scale'
    });
  }

  if (isSugarHigh) {
    recommendations.push({
      id: 'rec_sugar_diet',
      title: '당류 조절',
      desc: '추천: 가당 음료 및 디저트류 섭취를 제한할 것을 권장합니다. 당뇨 및 지질 대사 안정을 위해 복합 탄수화물로 전환하세요.',
      icon: 'FlameKindling'
    });
  }

  if (isSatFatHigh) {
    recommendations.push({
      id: 'rec_satfat_diet',
      title: '포화지방 조절',
      desc: '추천: 튀긴 음식 및 지방 함량이 높은 가공육 등 가공식품 섭취를 축소하세요. 대체 지방원이나 양질의 생선오일 섭취가 좋습니다.',
      icon: 'Activity'
    });
  }

  // Clinical/Lifestyle recommendations (Direct model results)
  if (isWaistHigh) {
    recommendations.push({
      id: 'rec_waist',
      title: '복부 비만 집중 제어 관리',
      desc: '신화화된 내장지방 축적은 혈관 염증 유발 및 세포 인슐린 자가 수용을 전방위 방해합니다. 가벼운 속보 운동과 야채 비축량을 고양하십시오.',
      icon: 'Activity'
    });
  }

  if (isBPHigh) {
    recommendations.push({
      id: 'rec_bp',
      title: '경계성 또는 고혈압 모니터링',
      desc: '130/85 mmHg 이상인 경우 대사 혈류 장벽 유발 인자로 지목됩니다. 규칙적인 저염 관리와 유산소 스트레칭 요법을 추천합니다.',
      icon: 'HeartHandshake'
    });
  }

  if (isBmiHigh) {
    recommendations.push({
      id: 'rec_bmi',
      title: '체질량지수 개선 계획',
      desc: 'BMI 25 kg/m² 이상인 경우 대사 연쇄 증후군 발병 감수성을 전적으로 배가시킵니다. 전체 영양은 지탱하면서 체강 에너지를 낮추십시오.',
      icon: 'Scale'
    });
  }

  if (isActivityLow) {
    recommendations.push({
      id: 'rec_activity',
      title: '중고강도 신체 피트니스 활발 개시',
      desc: '주당 최소 운동 합산량이 150분 미만의 경우 인체 지질 회전 및 포도당 인출 효율이 감퇴하므로 가벼운 등산 또는 조깅을 보강하십시오.',
      icon: 'Footprints'
    });
  }

  if (isSmoker) {
    recommendations.push({
      id: 'rec_smoke',
      title: '혈관 산화 예방 금연 행동 지향',
      desc: '직간접 전방위 흡연은 혈관 세포 인슐린 호환성을 교란하고, LDL 콜레스테롤 산화를 뿜어 혈류 안정성을 완전히 훼손하는 강력 지표입니다.',
      icon: 'FlameKindling'
    });
  }

  if (isSittingHigh) {
    recommendations.push({
      id: 'rec_sitting',
      title: '장시간 좌식 방지 움직임 루틴 리셋',
      desc: '하루 8시간 초과의 지속 앉아 지내기는 중심부 대사 동맥 소강을 조장하므로, 50분마다 일어서서 다리와 허리 전신 스트레칭을 실현하세요.',
      icon: 'Footprints'
    });
  }

  // Fallback if everything is optimal
  if (recommendations.length === 0) {
    recommendations.push({
      id: 'rec_optimal',
      title: '매우 양호한 에너지 신진대사',
      desc: '현재 종합 대사 분석상 위험 요소가 없고 안전 지표에 깊숙이 안주해 있습니다. 보편화된 건강 지도를 지금처럼 지탱하십시오.',
      icon: 'Sparkles'
    });
  }

  return {
    riskPercentage,
    riskCategory,
    calculatedBmi: bmi,
    contributingFactors,
    dietFeedback,
    recommendations,
    standardizedValues: stdValues,
    rawLogit: z,
    derivedVariables: {
      sugarPctKcal,
      satFatPctKcal,
      fiberGPer1000kcal,
      sodiumMgPer1000kcal
    }
  };
}
