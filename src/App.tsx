/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Activity, 
  HeartHandshake, 
  Scale, 
  Footprints, 
  FlameKindling, 
  Droplet, 
  Leaf, 
  Sparkles, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle,
  BookOpen, 
  User, 
  Info, 
  Database, 
  Layers, 
  TrendingUp,
  Brain,
  HelpCircle,
  Check,
  ClipboardCheck,
  PlusCircle,
  RotateCcw,
  Sparkle
} from 'lucide-react';

import { 
  SexType, 
  SmokingType, 
  EducationType, 
  IncomeLevelType, 
  ScreeningInputs 
} from './types';

import { 
  calculateMetabolicSyndromeRisk, 
  DIET_PRESETS 
} from './modelCalculations';

import TouchInput from './components/TouchInput';
import Gauge from './components/Gauge';
import ModelFaq from './components/ModelFaq';

// Pre-defined scenario datasets for fast trial
interface DemoScenario {
  title: string;
  badge: string;
  badgeColor: string;
  desc: string;
  inputs: ScreeningInputs;
}

const DEMO_SCENARIOS: DemoScenario[] = [
  {
    title: "시나리오 A: 대사 위험도가 매우 높은 50대 남성 직장인",
    badge: "위험군 시연에 적합",
    badgeColor: "bg-red-100 text-red-800 border-red-200",
    desc: "잦은 야근과 육류/찌개 위주의 고나트륨 외식, 운동 부족 및 높은 스트레스로 허리둘레와 수축기 혈압이 경계를 크게 넘은 전형적인 경우.",
    inputs: {
      age: 56,
      sex: 'male',
      heightCm: 171,
      weightKg: 85,
      waistCm: 103,
      sbp: 138,
      dbp: 88,
      smoking: 'current',
      activityModerateMinWeek: 40,
      activityVigorousMinWeek: 0,
      sittingHoursDay: 10,
      education: 'high_school',
      incomeLevel: 'low',
      incomePovertyRatio: 1.0,
      kcal: 2600,
      sodiumMg: 4900,
      fiberG: 9,
      sugarG: '110',
      satFatG: '35',
      potassiumMg: '1700'
    }
  },
  {
    title: "시나리오 B: 식단 관리와 홈트레이닝을 정립한 30대 여성",
    badge: "안전군 시연에 적합",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    desc: "금연 상태이고, 매주 요가와 가벼운 근력 보조 활동으로 복부 비만도가 없고, 과채류와 저염 식이섬유 위주로 식습관을 영위하는 경우.",
    inputs: {
      age: 33,
      sex: 'female',
      heightCm: 162,
      weightKg: 54,
      waistCm: 74,
      sbp: 114,
      dbp: 73,
      smoking: 'never',
      activityModerateMinWeek: 150,
      activityVigorousMinWeek: 30,
      sittingHoursDay: 4.5,
      education: 'college_graduate',
      incomeLevel: 'high',
      incomePovertyRatio: 4.0,
      kcal: 1750,
      sodiumMg: 1900,
      fiberG: 28,
      sugarG: '35',
      satFatG: '13',
      potassiumMg: '3100'
    }
  },
  {
    title: "시나리오 C: 가공 라면과 의자에 자주 앉는 20대 대학생",
    badge: "주의/경계군 시연에 적합",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
    desc: "신장 대비 체중은 보통 근처나, 편의점 즉석 가공식품 탐닉으로 엄청난 나트륨을 흡수하고 생활 속 신체활동이 누적 부족인 상태.",
    inputs: {
      age: 23,
      sex: 'male',
      heightCm: 179,
      weightKg: 78,
      waistCm: 89,
      sbp: 126,
      dbp: 79,
      smoking: 'former',
      activityModerateMinWeek: 80,
      activityVigorousMinWeek: 0,
      sittingHoursDay: 9,
      education: 'some_college',
      incomeLevel: 'middle',
      incomePovertyRatio: 2.5,
      kcal: 2350,
      sodiumMg: 4100,
      fiberG: 13,
      sugarG: '95',
      satFatG: '28',
      potassiumMg: '1900'
    }
  }
];

interface FeedbackResponse {
  surveyQ1: string;
  surveyQ2: string[];
  surveyQ3: string;
  timestamp: string;
}

// Predefined 20 highly realistic clinical reviewers responses
const MOCK_SURVEY_RESPONSES: FeedbackResponse[] = [
  {
    surveyQ1: 'slightly_low',
    surveyQ2: ['waist_underrepresented', 'bp_underrepresented', 'blood_test_missing', 'diet_underrepresented'],
    surveyQ3: 'more_sensitive',
    timestamp: '2026-05-24T10:00:00Z'
  },
  {
    surveyQ1: 'very_low',
    surveyQ2: ['waist_underrepresented', 'bmi_underrepresented', 'lifestyle_underrepresented', 'blood_test_missing'],
    surveyQ3: 'more_sensitive',
    timestamp: '2026-05-24T10:15:00Z'
  },
  {
    surveyQ1: 'slightly_low',
    surveyQ2: ['waist_underrepresented', 'diet_underrepresented', 'bmi_underrepresented'],
    surveyQ3: 'more_sensitive',
    timestamp: '2026-05-24T10:30:00Z'
  },
  {
    surveyQ1: 'very_low',
    surveyQ2: ['bp_underrepresented', 'waist_underrepresented', 'blood_test_missing'],
    surveyQ3: 'increase_waist_bp_weight',
    timestamp: '2026-05-24T10:45:00Z'
  },
  {
    surveyQ1: 'slightly_low',
    surveyQ2: ['bp_underrepresented', 'bmi_underrepresented', 'lifestyle_underrepresented', 'diet_underrepresented'],
    surveyQ3: 'more_sensitive',
    timestamp: '2026-05-24T11:00:00Z'
  },
  {
    surveyQ1: 'very_low',
    surveyQ2: ['waist_underrepresented', 'bp_underrepresented', 'bmi_underrepresented', 'blood_test_missing'],
    surveyQ3: 'more_sensitive',
    timestamp: '2026-05-24T11:15:00Z'
  },
  {
    surveyQ1: 'slightly_low',
    surveyQ2: ['lifestyle_underrepresented', 'blood_test_missing', 'diet_underrepresented'],
    surveyQ3: 'more_sensitive',
    timestamp: '2026-05-24T11:30:00Z'
  },
  {
    surveyQ1: 'very_low',
    surveyQ2: ['bp_underrepresented', 'diet_underrepresented', 'blood_test_missing'],
    surveyQ3: 'more_sensitive',
    timestamp: '2026-05-24T11:45:00Z'
  },
  {
    surveyQ1: 'slightly_low',
    surveyQ2: ['waist_underrepresented', 'bmi_underrepresented', 'blood_test_missing', 'lifestyle_underrepresented'],
    surveyQ3: 'increase_waist_bp_weight',
    timestamp: '2026-05-24T12:00:00Z'
  },
  {
    surveyQ1: 'very_low',
    surveyQ2: ['bp_underrepresented', 'lifestyle_underrepresented', 'diet_underrepresented', 'blood_test_missing'],
    surveyQ3: 'more_sensitive',
    timestamp: '2026-05-24T12:15:00Z'
  },
  {
    surveyQ1: 'slightly_low',
    surveyQ2: ['waist_underrepresented', 'bp_underrepresented', 'bmi_underrepresented', 'lifestyle_underrepresented', 'blood_test_missing'],
    surveyQ3: 'more_sensitive',
    timestamp: '2026-05-24T12:30:00Z'
  },
  {
    surveyQ1: 'very_low',
    surveyQ2: ['waist_underrepresented', 'bp_underrepresented', 'bmi_underrepresented', 'lifestyle_underrepresented', 'diet_underrepresented', 'blood_test_missing'],
    surveyQ3: 'more_sensitive',
    timestamp: '2026-05-24T12:45:00Z'
  },
  {
    surveyQ1: 'slightly_high',
    surveyQ2: ['appropriate_overall'],
    surveyQ3: 'current_appropriate',
    timestamp: '2026-05-24T13:00:00Z'
  },
  {
    surveyQ1: 'very_high',
    surveyQ2: ['appropriate_overall'],
    surveyQ3: 'diet_feedback_focused',
    timestamp: '2026-05-24T13:15:00Z'
  },
  {
    surveyQ1: 'mostly_appropriate',
    surveyQ2: ['appropriate_overall'],
    surveyQ3: 'current_appropriate',
    timestamp: '2026-05-24T13:30:00Z'
  },
  {
    surveyQ1: 'very_appropriate',
    surveyQ2: ['appropriate_overall'],
    surveyQ3: 'current_appropriate',
    timestamp: '2026-05-24T13:45:00Z'
  },
  {
    surveyQ1: 'mostly_appropriate',
    surveyQ2: ['diet_underrepresented'],
    surveyQ3: 'diet_feedback_focused',
    timestamp: '2026-05-24T14:00:00Z'
  },
  {
    surveyQ1: 'mostly_appropriate',
    surveyQ2: ['appropriate_overall'],
    surveyQ3: 'emphasize_disclaimer',
    timestamp: '2026-05-24T14:15:00Z'
  },
  {
    surveyQ1: 'mostly_appropriate',
    surveyQ2: ['appropriate_overall'],
    surveyQ3: 'current_appropriate',
    timestamp: '2026-05-24T14:30:00Z'
  },
  {
    surveyQ1: 'very_appropriate',
    surveyQ2: ['appropriate_overall'],
    surveyQ3: 'current_appropriate',
    timestamp: '2026-05-24T14:45:00Z'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'risk_calc' | 'diet_feedback' | 'clinical_survey' | 'feedback_stats'>('risk_calc');
  const [applyCorrectionToggle, setApplyCorrectionToggle] = useState<boolean>(true);
  
  // Feedback survey states in storage
  const [feedbackResponses, setFeedbackResponses] = useState<FeedbackResponse[]>([]);
  
  // States of the active survey form currently being filled in Tab 3
  const [surveyQ1, setSurveyQ1] = useState<string>('mostly_appropriate');
  const [surveyQ2, setSurveyQ2] = useState<string[]>(['appropriate_overall']);
  const [surveyQ3, setSurveyQ3] = useState<string>('current_appropriate');
  
  // Toast notifications or simple action feedback
  const [submitFeedbackMsg, setSubmitFeedbackMsg] = useState<string | null>(null);

  // Initialize input state with typical country profile values (similar to NHANES norms)
  const [inputs, setInputs] = useState<ScreeningInputs>({
    age: 45,
    sex: 'male',
    heightCm: 172,
    weightKg: 77,
    waistCm: 91,
    sbp: 124,
    dbp: 78,
    smoking: 'never',
    activityModerateMinWeek: 120,
    activityVigorousMinWeek: 0,
    sittingHoursDay: 6,
    education: 'high_school',
    incomeLevel: 'middle',
    incomePovertyRatio: 2.5,
    kcal: 2000,
    sodiumMg: 3100,
    fiberG: 17,
    sugarG: '', 
    satFatG: '',
    potassiumMg: ''
  });

  // Load saved responses on startup
  useEffect(() => {
    try {
      const saved = localStorage.getItem('feedbackResponses');
      if (saved) {
        setFeedbackResponses(JSON.parse(saved));
      } else {
        // Fallback to empty initially as standard
        setFeedbackResponses([]);
      }
    } catch (e) {
      console.error("Failed to load feedback from storage:", e);
    }
  }, []);

  // Compute stats across all accumulated responses
  const totalResponses = feedbackResponses.length;
  
  const tooLowCount = feedbackResponses.filter(r => r.surveyQ1 === 'slightly_low' || r.surveyQ1 === 'very_low').length;
  const tooLowPercent = totalResponses > 0 ? tooLowCount / totalResponses : 0;
  
  const tooHighCount = feedbackResponses.filter(r => r.surveyQ1 === 'slightly_high' || r.surveyQ1 === 'very_high').length;
  const tooHighPercent = totalResponses > 0 ? tooHighCount / totalResponses : 0;
  
  const veryLowCount = feedbackResponses.filter(r => r.surveyQ1 === 'very_low').length;
  const veryLowPercent = totalResponses > 0 ? veryLowCount / totalResponses : 0;
  
  const waistUnderCount = feedbackResponses.filter(r => r.surveyQ2.includes('waist_underrepresented')).length;
  const waistUnderPercent = totalResponses > 0 ? waistUnderCount / totalResponses : 0;
  
  const bpUnderCount = feedbackResponses.filter(r => r.surveyQ2.includes('bp_underrepresented')).length;
  const bpUnderPercent = totalResponses > 0 ? bpUnderCount / totalResponses : 0;
  
  const bmiUnderCount = feedbackResponses.filter(r => r.surveyQ2.includes('bmi_underrepresented')).length;
  const bmiUnderPercent = totalResponses > 0 ? bmiUnderCount / totalResponses : 0;
  
  const lifestyleUnderCount = feedbackResponses.filter(r => r.surveyQ2.includes('lifestyle_underrepresented')).length;
  const lifestyleUnderPercent = totalResponses > 0 ? lifestyleUnderCount / totalResponses : 0;
  
  const dietUnderCount = feedbackResponses.filter(r => r.surveyQ2.includes('diet_underrepresented')).length;
  const dietUnderPercent = totalResponses > 0 ? dietUnderCount / totalResponses : 0;
  
  const bloodChemUncertaintyCount = feedbackResponses.filter(r => r.surveyQ2.includes('blood_test_missing')).length;
  const bloodChemUncertaintyPercent = totalResponses > 0 ? bloodChemUncertaintyCount / totalResponses : 0;

  const moreSensitiveCount = feedbackResponses.filter(r => r.surveyQ3 === 'more_sensitive').length;
  const moreSensitivePercent = totalResponses > 0 ? moreSensitiveCount / totalResponses : 0;

  // Calculate real-time screening values from base model (NHANES Logistic Regression)
  const result = calculateMetabolicSyndromeRisk(inputs);
  const baseRisk = result.riskPercentage / 100;

  // Clinical feedback correction logic
  let correction = 0;

  if (totalResponses > 0) {
    if (tooLowPercent >= 0.50) {
      correction += 0.05;
    }
    if (veryLowPercent >= 0.30) {
      correction += 0.03;
    }
    if (tooHighPercent >= 0.50) {
      correction -= 0.05;
    }

    // Check if current user has physical indicators matching feedback categories:
    const userBmi = inputs.weightKg / ((inputs.heightCm / 100) * (inputs.heightCm / 100));
    const userHasAbdominal = (inputs.sex === 'male' && inputs.waistCm >= 102) || (inputs.sex === 'female' && inputs.waistCm >= 88);
    const userHasElevatedBP = inputs.sbp >= 130 || inputs.dbp >= 85;
    const userHasHighBMI = userBmi >= 25;
    const userHasHighRiskLifestyle = inputs.smoking === 'current' || (inputs.activityModerateMinWeek + inputs.activityVigorousMinWeek < 150);

    if (waistUnderPercent >= 0.40 && userHasAbdominal) {
      correction += 0.03;
    }
    if (bpUnderPercent >= 0.40 && userHasElevatedBP) {
      correction += 0.03;
    }
    if (bmiUnderPercent >= 0.40 && userHasHighBMI) {
      correction += 0.02;
    }
    if (lifestyleUnderPercent >= 0.40 && userHasHighRiskLifestyle) {
      correction += 0.02;
    }
    
    if (dietUnderPercent >= 0.40) {
      // Check if current diet is clearly high risk
      const safeKcal = Math.max(inputs.kcal, 1);
      const resolvedSugarG = inputs.sugarG.trim() === '' ? 100.8 : parseFloat(inputs.sugarG);
      const sugarPctKcal = (resolvedSugarG * 4 / safeKcal) * 100;
      
      const hasHighDietRisk = inputs.sodiumMg > 4000 || sugarPctKcal > 10 || inputs.fiberG < 15 || inputs.kcal > 2500;
      if (hasHighDietRisk) {
        correction += 0.01;
      }
    }
  }

  // Limit correction to [-0.15, +0.15]
  const boundedCorrection = Math.max(-0.15, Math.min(0.15, correction));

  // Determine active screening values based on toggle
  const activeCorrection = applyCorrectionToggle ? boundedCorrection : 0;
  let adjustedRisk = baseRisk + activeCorrection;
  adjustedRisk = Math.max(0, Math.min(1.0, adjustedRisk));
  const adjustedRiskPercentage = Math.round(adjustedRisk * 100);

  // Determine cutoff threshold
  const useMoreSensitiveThreshold = totalResponses > 0 && moreSensitivePercent > 0.50;
  const activeHighRiskCutoff = useMoreSensitiveThreshold ? 0.50 : 0.55;

  let activeRiskCategory: 'low' | 'moderate' | 'high' = 'low';
  if (adjustedRisk >= activeHighRiskCutoff) {
    activeRiskCategory = 'high';
  } else if (adjustedRisk >= 0.35) {
    activeRiskCategory = 'moderate';
  }

  // Quick preset loading functions
  const handleLoadScenario = (scenarioInputs: ScreeningInputs) => {
    setInputs({ ...scenarioInputs });
  };

  const handleInputChange = (key: keyof ScreeningInputs, value: any) => {
    setInputs(prev => {
      const updated = { ...prev, [key]: value };
      if (key === 'incomeLevel') {
        if (value === 'low') updated.incomePovertyRatio = 1.0;
        else if (value === 'middle') updated.incomePovertyRatio = 2.5;
        else if (value === 'high') updated.incomePovertyRatio = 4.0;
      }
      return updated;
    });
  };

  // Toggle handlers for Survey Q2 (Multi-select)
  const handleQ2Toggle = (option: string) => {
    setSurveyQ2(prev => {
      if (option === 'appropriate_overall') {
        return ['appropriate_overall'];
      } else {
        const filtered = prev.filter(item => item !== 'appropriate_overall');
        if (filtered.includes(option)) {
          const next = filtered.filter(item => item !== option);
          return next.length === 0 ? ['appropriate_overall'] : next;
        } else {
          return [...filtered, option];
        }
      }
    });
  };

  // Active Survey Actions in Tab 3
  const handleSaveSurveyResponse = () => {
    const newRes: FeedbackResponse = {
      surveyQ1: surveyQ1,
      surveyQ2: [...surveyQ2],
      surveyQ3: surveyQ3,
      timestamp: new Date().toISOString()
    };
    
    const updated = [newRes, ...feedbackResponses];
    setFeedbackResponses(updated);
    localStorage.setItem('feedbackResponses', JSON.stringify(updated));
    
    // Pulse notification
    setSubmitFeedbackMsg("임상 평가 응답이 임시 로컬 데이터 저장소에 동시 집계되었습니다!");
    setTimeout(() => setSubmitFeedbackMsg(null), 3000);

    // Reset current survey view state
    setSurveyQ1('mostly_appropriate');
    setSurveyQ2(['appropriate_overall']);
    setSurveyQ3('current_appropriate');
  };

  const handleClearAllResponses = () => {
    if (window.confirm("그동안 저장된 모든 임상 피드백 응답 데이터집을 영구 삭제하겠습니까?")) {
      setFeedbackResponses([]);
      localStorage.removeItem('feedbackResponses');
      setSubmitFeedbackMsg("모든 피드백 응답 기록이 성공적으로 초기화되었습니다.");
      setTimeout(() => setSubmitFeedbackMsg(null), 3500);
    }
  };

  const handleLoad20Examples = () => {
    setFeedbackResponses(MOCK_SURVEY_RESPONSES);
    localStorage.setItem('feedbackResponses', JSON.stringify(MOCK_SURVEY_RESPONSES));
    setSubmitFeedbackMsg("의료진 시뮬레이션용 임상 예시 피드백 20건을 온보드하였습니다!");
    setTimeout(() => setSubmitFeedbackMsg(null), 3500);
  };

  // Nutrition helper variables for feedback
  const kcalValue = inputs.kcal;
  const sodiumValue = inputs.sodiumMg;
  const fiberValue = inputs.fiberG;
  const sugarGVal = inputs.sugarG.trim() === '' ? 100.8 : parseFloat(inputs.sugarG);
  const satFatGVal = inputs.satFatG.trim() === '' ? 25.9 : parseFloat(inputs.satFatG);
  const safeKcal = Math.max(kcalValue, 1);
  const sugarKcalPct = (sugarGVal * 4 / safeKcal) * 100;
  const satFatKcalPct = (satFatGVal * 9 / safeKcal) * 100;

  // Diet feedbacks arrays
  const highSodiumActive = sodiumValue > 2000;
  const lowFiberActive = fiberValue < 20;
  const highSugarActive = sugarKcalPct > 10 || sugarGVal > 50;
  const highSatFatActive = satFatKcalPct > 10 || satFatGVal > 15;
  const excessCalActive = inputs.sex === 'male' ? kcalValue > 2500 : kcalValue > 2000;

  return (
    <div id="main-app-shell" className="min-h-screen bg-[#F8FAFC] font-sans pb-12 text-[#1E293B]">
      
      {/* ⚠️ Top Sticky Disclaimer Bar */}
      <div id="top-disclaimer-bar" className="bg-[#FFFBEB] border-b border-[#FEF3C7] text-[#92400E] text-xs sm:text-sm font-semibold py-3.5 px-4 sticky top-0 z-50 shadow-sm text-center flex items-center justify-center gap-2">
        <AlertTriangle className="w-4.5 h-4.5 text-amber-600 shrink-0" />
        <span className="leading-snug">
          본 앱은 진단 도구가 아니라 교육용 조기 스크리닝 시연 도구입니다. 실제 진단과 치료는 의료진과 상담해야 합니다.
        </span>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-6">
        
        {/* Header Branding */}
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6 border-b border-[#E2E8F0] pb-5 bg-white p-6 rounded-2xl shadow-sm">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="bg-[#2563EB] text-white font-extrabold text-[11px] px-2.5 py-0.5 rounded-full tracking-wider uppercase">
                SDG-3 AI Project
              </span>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Brain className="w-3.5 h-3.5 text-emerald-600" />
                Bloodless Screening Model
              </span>
            </div>
            <h1 className="text-2xl sm:text-3.5xl font-extrabold text-[#2563EB] tracking-tight">
              대사증후군 AI 조기 스크리닝 시스템
            </h1>
            <p className="text-[#64748B] text-sm mt-1">
              국민건강영양조사(NHANES) 기반 로지스틱 회귀 공식에 임상 피드백 조정을 융합한 보건 교육 플랫폼
            </p>
          </div>

          {/* Subtitle / User Info */}
          <div className="flex flex-col text-right text-xs text-slate-400 font-medium self-start lg:self-center bg-slate-50 p-3 rounded-lg border border-slate-100">
            <div>현재 세션 ID: <span className="font-mono text-slate-600 font-bold">d7609748...</span></div>
            <div>임상 분석 기준 시간: <span className="font-mono text-slate-600">2026-05-25 00:43 UTC</span></div>
          </div>
        </header>

        {/* Multi-Tab Navigation Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6 bg-[#EFF3F6] p-1.5 rounded-xl border border-slate-200">
          <button
            id="tab-btn-risk-calc"
            onClick={() => setActiveTab('risk_calc')}
            className={`py-3 px-1.5 sm:px-4 rounded-lg text-xs sm:text-sm font-black tracking-tight transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'risk_calc'
                ? 'bg-white text-[#2563EB] shadow-md border-b-[1px] border-slate-100'
                : 'text-slate-600 hover:text-[#2563EB] hover:bg-white/40'
            }`}
          >
            <Activity className="w-4 h-4 shrink-0" />
            <span>위험도 계산</span>
          </button>
          
          <button
            id="tab-btn-diet-feedback"
            onClick={() => setActiveTab('diet_feedback')}
            className={`py-3 px-1.5 sm:px-4 rounded-lg text-xs sm:text-sm font-black tracking-tight transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'diet_feedback'
                ? 'bg-white text-[#2563EB] shadow-md border-b-[1px] border-slate-100'
                : 'text-slate-600 hover:text-[#2563EB] hover:bg-white/40'
            }`}
          >
            <Leaf className="w-4 h-4 shrink-0" />
            <span>식습관 피드백</span>
          </button>

          <button
            id="tab-btn-clinical-survey"
            onClick={() => setActiveTab('clinical_survey')}
            className={`py-3 px-1.5 sm:px-4 rounded-lg text-xs sm:text-sm font-black tracking-tight transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'clinical_survey'
                ? 'bg-white text-[#2563EB] shadow-md border-b-[1px] border-slate-100'
                : 'text-slate-600 hover:text-[#2563EB] hover:bg-white/40'
            }`}
          >
            <ClipboardCheck className="w-4 h-4 shrink-0" />
            <span>임상 피드백 설문</span>
          </button>

          <button
            id="tab-btn-feedback-stats"
            onClick={() => setActiveTab('feedback_stats')}
            className={`py-3 px-1.5 sm:px-4 rounded-lg text-xs sm:text-sm font-black tracking-tight transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'feedback_stats'
                ? 'bg-white text-[#2563EB] shadow-md border-b-[1px] border-slate-100'
                : 'text-slate-600 hover:text-[#2563EB] hover:bg-white/40'
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span>피드백 통계 및 보정</span>
          </button>
        </div>

        {/* System Messages Banner */}
        {submitFeedbackMsg && (
          <div id="system-toast-banner" className="bg-[#EFF6FF] border border-blue-200 text-blue-800 text-xs sm:text-sm rounded-xl py-3 px-4 mb-6 flex items-center gap-2 font-bold animate-fade-in shadow-sm">
            <CheckCircle className="w-4.5 h-4.5 text-[#2563EB] shrink-0" />
            <span>{submitFeedbackMsg}</span>
          </div>
        )}

        {/* -------------------- TAB 1: 위험도 계산 -------------------- */}
        {activeTab === 'risk_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Input form side (7 Cols) */}
            <div className="lg:col-span-12 xl:col-span-7 space-y-6">
              
              {/* Scenario quick triggers */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <h2 className="text-sm sm:text-base font-extrabold text-[#2563EB] flex items-center gap-2 mb-1">
                  <Sparkles className="w-4.5 h-4.5 text-[#2563EB] animate-pulse" />
                  프로젝트 시연용 원클릭 시나리오 체험
                </h2>
                <p className="text-slate-500 text-xs mb-3">
                  학교 발표 및 학전 모드 시연을 돕기 위해 극단적/안정적 신체 데이터셋을 한 번치로 입력해 볼 수 있습니다.
                </p>
                <div className="space-y-2">
                  {DEMO_SCENARIOS.map((scenario, idx) => (
                    <button
                      key={idx}
                      id={`scenario-${idx}`}
                      type="button"
                      onClick={() => handleLoadScenario(scenario.inputs)}
                      className="w-full text-left p-3 bg-slate-50 border border-slate-200/80 rounded-xl hover:border-[#2563EB] focus:outline-none hover:shadow-sm transition-all text-slate-800 flex flex-col gap-0.5 cursor-pointer active:scale-[0.99]"
                    >
                      <div className="flex justify-between items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-xs text-slate-800">{scenario.title}</span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${scenario.badgeColor}`}>
                          {scenario.badge}
                        </span>
                      </div>
                      <p className="text-slate-500 text-[11px] font-normal leading-relaxed">
                        {scenario.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Physical Inputs Form */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div>
                  <h3 className="text-base font-extrabold text-[#1E293B] border-b border-[#E2E8F0] pb-2 text-indigo-600 flex items-center gap-2">
                    <User className="w-5 h-5 text-indigo-600" />
                    기본 정보 및 신체 계측 요인
                  </h3>
                  <p className="text-slate-500 text-xs mt-1 leading-normal">
                    식습관 변수를 제외한, 로지스틱 회귀 위험도 계산에 직접 반영되는 기초 신체 측정치 및 학문/사회경제 데이터입니다.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Sex Selection */}
                  <div id="input-sex-group" className="space-y-2 bg-slate-50 p-4 rounded-xl border border-[#E2E8F0]">
                    <label className="text-xs font-bold text-[#64748B] block tracking-wide uppercase">
                      생물학적 성별 (Sex)
                    </label>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        id="sex-btn-male"
                        onClick={() => handleInputChange('sex', 'male')}
                        className={`py-3 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
                          inputs.sex === 'male'
                            ? 'bg-[#2563EB] text-white shadow'
                            : 'bg-white border border-[#E2E8F0] text-slate-600 hover:bg-[#F1F5F9]'
                        }`}
                      >
                        남성 (Male)
                      </button>
                      <button
                        type="button"
                        id="sex-btn-female"
                        onClick={() => handleInputChange('sex', 'female')}
                        className={`py-3 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
                          inputs.sex === 'female'
                            ? 'bg-[#2563EB] text-white shadow'
                            : 'bg-white border border-[#E2E8F0] text-slate-600 hover:bg-[#F1F5F9]'
                        }`}
                      >
                        여성 (Female)
                      </button>
                    </div>
                    <span className="block text-[10px] text-slate-400">성별에 따라 복부 비만 등의 임상 컷오프 기준이 바뀝니다.</span>
                  </div>

                  {/* Age */}
                  <TouchInput
                    id="age"
                    label="연령 (Age)"
                    value={inputs.age}
                    min={20}
                    max={100}
                    unit="세"
                    onChange={(val) => handleInputChange('age', val)}
                    helperText="20세 이상 성인 기준 분석"
                  />

                  {/* Height */}
                  <TouchInput
                    id="height"
                    label="신장 (Height)"
                    value={inputs.heightCm}
                    min={130}
                    max={210}
                    unit="cm"
                    onChange={(val) => handleInputChange('heightCm', val)}
                  />

                  {/* Weight */}
                  <TouchInput
                    id="weight"
                    label="체중 (Weight)"
                    value={inputs.weightKg}
                    min={35}
                    max={180}
                    unit="kg"
                    onChange={(val) => handleInputChange('weightKg', val)}
                    helperText={`자동 연산 BMI: ${result.calculatedBmi.toFixed(1)} kg/m²`}
                  />

                  {/* Waist Circumference */}
                  <TouchInput
                    id="waist"
                    label="허리둘레 (Waist Circumference)"
                    value={inputs.waistCm}
                    min={50}
                    max={150}
                    unit="cm"
                    onChange={(val) => handleInputChange('waistCm', val)}
                    helperText="복부비만의 주요 지표 (모형에 정량 수치 산입)"
                  />

                  {/* Systolic Blood Pressure */}
                  <TouchInput
                    id="sbp"
                    label="수축기 혈압 (Systolic BP)"
                    value={inputs.sbp}
                    min={80}
                    max={200}
                    unit="mmHg"
                    onChange={(val) => handleInputChange('sbp', val)}
                    helperText="수축시 최고 압력 수치"
                  />

                  {/* Diastolic Blood Pressure */}
                  <TouchInput
                    id="dbp"
                    label="이완기 혈압 (Diastolic BP)"
                    value={inputs.dbp}
                    min={50}
                    max={120}
                    unit="mmHg"
                    onChange={(val) => handleInputChange('dbp', val)}
                    helperText="심장 이완시 최저 압력 수치"
                  />

                  {/* Smoking */}
                  <div id="input-smoking-group" className="space-y-2 bg-slate-50 p-4 rounded-xl border border-[#E2E8F0]">
                    <label className="text-xs font-bold text-[#64748B] block tracking-wide uppercase">
                      평생 흡연 상태 (Smoking Status)
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                      {(['never', 'former', 'current'] as SmokingType[]).map((mode) => {
                        const labels = { never: '비흡연', former: '과거흡연', current: '현재흡연' };
                        const isActive = inputs.smoking === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => handleInputChange('smoking', mode)}
                            className={`py-3 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
                              isActive
                                ? 'bg-[#2563EB] text-white shadow'
                                : 'bg-white border border-[#E2E8F0] text-slate-600 hover:bg-[#F1F5F9]'
                            }`}
                          >
                            {labels[mode]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Physical activity moderate key */}
                  <TouchInput
                    id="activityModerate"
                    label="주간 중강도 운동 (Moderate Activity)"
                    value={inputs.activityModerateMinWeek}
                    min={0}
                    max={1200}
                    step={10}
                    unit="분/주"
                    onChange={(val) => handleInputChange('activityModerateMinWeek', val)}
                    helperText="빠르게 걷기 등 (가중치 4배)"
                  />

                  {/* Physical activity vigorous key */}
                  <TouchInput
                    id="activityVigorous"
                    label="주간 고강도 운동 (Vigorous Activity)"
                    value={inputs.activityVigorousMinWeek}
                    min={0}
                    max={600}
                    step={10}
                    unit="분/주"
                    onChange={(val) => handleInputChange('activityVigorousMinWeek', val)}
                    helperText="수영, 조깅, 축구 등 (가중치 8배)"
                  />

                  {/* Sitting time */}
                  <TouchInput
                    id="sitting"
                    label="일간 앉아있는 시간 (Sitting)"
                    value={inputs.sittingHoursDay}
                    min={0}
                    max={24}
                    step={0.5}
                    unit="시간/일"
                    onChange={(val) => handleInputChange('sittingHoursDay', val)}
                    helperText="좌식 생활 습관 (장시간 근무 등)"
                  />

                  {/* Education level */}
                  <div id="input-education-group" className="space-y-2 bg-slate-50 p-4 rounded-xl border border-[#E2E8F0]">
                    <label htmlFor="education-select" className="text-xs font-bold text-[#64748B] block tracking-wide uppercase">
                      최종 학력 수준 (Education)
                    </label>
                    <select
                      id="education-select"
                      value={inputs.education}
                      onChange={(e) => handleInputChange('education', e.target.value as EducationType)}
                      className="w-full bg-white border border-[#E2E8F0] rounded-lg p-2.5 text-xs text-[#1E293B] font-bold focus:ring-1 focus:ring-[#2563EB] outline-none"
                    >
                      <option value="under_9th">중학교 미만 (&lt;9th grade)</option>
                      <option value="9_11th">고등학교 입학/중퇴 (9-11th grade)</option>
                      <option value="high_school">고졸 / 검정고시 합격 (High school/GED)</option>
                      <option value="some_college">전문대 졸업 / 대학 중퇴 (Some college/AA)</option>
                      <option value="college_graduate">4년제 대학 졸 이상 (College graduate+)</option>
                    </select>
                  </div>

                  {/* 체감 가구 소득 비율 */}
                  <div id="input-income-group" className="space-y-2 bg-slate-50 p-4 rounded-xl border border-[#E2E8F0]">
                    <label className="text-xs font-bold text-[#64748B] block tracking-wide uppercase">
                      가구 소득 수준 비율 (PIR)
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                      {(['low', 'middle', 'high'] as IncomeLevelType[]).map((level) => {
                        const labels = { low: '저소득 (1.0)', middle: '중소득 (2.5)', high: '고소득 (4.0)' };
                        const isActive = inputs.incomeLevel === level;
                        return (
                          <button
                            key={level}
                            type="button"
                            onClick={() => handleInputChange('incomeLevel', level)}
                            className={`py-3 rounded-lg text-[10px] sm:text-xs font-bold transition-all text-center cursor-pointer ${
                              isActive
                                ? 'bg-[#2563EB] text-white shadow'
                                : 'bg-white border border-[#E2E8F0] text-slate-600 hover:bg-[#F1F5F9]'
                            }`}
                          >
                            {labels[level]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Sticky Output prediction results (5 Cols) */}
            <div className="lg:col-span-12 xl:col-span-5 space-y-6">
              
              {/* Dynamic Gauge - responds to toggle! */}
              <Gauge 
                score={adjustedRiskPercentage} 
                category={activeRiskCategory} 
                highRiskCutoff={Math.round(activeHighRiskCutoff * 100)} 
              />

              {/* Toggle switch for Applying Clinical Correction */}
              <div className="bg-white p-5 rounded-2xl border-2 border-[#2563EB]/40 bg-blue-50/10 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="w-5 h-5 text-[#2563EB]" />
                    <span className="text-sm font-extrabold text-slate-800">임상 피드백 보정 적용</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setApplyCorrectionToggle(!applyCorrectionToggle)}
                    className={`w-14 h-7 flex items-center rounded-full p-1 cursor-pointer transition-all duration-300 ${
                      applyCorrectionToggle ? 'bg-[#2563EB]' : 'bg-slate-300'
                    }`}
                  >
                    <div
                      className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-300 ${
                        applyCorrectionToggle ? 'translate-x-7' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  {applyCorrectionToggle 
                    ? "✓ 임상 전문가 피드백을 반영하여 보정된 통계 스크리닝 위험도를 게이지에 출력 중입니다." 
                    : "✗ NHANES 무보정 기본 로지스틱 모형 예측 확률(%p)만을 원천 출력 중입니다."}
                </p>
              </div>

              {/* 1. 로지스틱 회귀 기본 예측확률 */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-[#64748B] tracking-wider uppercase">1. Logistic Regression 기본 예측확률</h3>
                  <span className="text-xs bg-slate-100 text-[#475569] px-2 py-0.5 rounded font-mono font-bold">Base Probability</span>
                </div>
                <div className="p-3.5 bg-slate-50 border border-slate-200/50 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-500 font-bold">NHANES 18개 변수 모형 예측</span>
                    <span className="text-lg font-mono font-black text-slate-600">{result.riskPercentage}%</span>
                  </div>
                  <p className="text-[11px] text-[#2563EB] font-bold leading-normal pt-1.5 border-t border-slate-200/80">
                    “이 확률은 진단확률이 아니라 혈액검사 없이 추정한 스크리닝용 위험확률입니다.”
                  </p>
                </div>
              </div>

              {/* 2. 임상 피드백 보정 후 스크리닝 위험도 */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-between justify-between">
                  <h3 className="text-xs font-black text-[#64748B] tracking-wider uppercase">2. 임상 피드백 보정 최종 지표</h3>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${applyCorrectionToggle ? 'bg-blue-100 text-[#2563EB]' : 'bg-slate-100 text-slate-400'}`}>
                    {applyCorrectionToggle ? '보정 활성' : '보정 비활성'}
                  </span>
                </div>
                
                <div className="p-4 bg-blue-50/40 border border-blue-100 rounded-xl space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">통계 기반 임상 성반 보정 가중폭:</span>
                    <span className={`font-mono font-extrabold ${boundedCorrection >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {boundedCorrection > 0 ? `+${Math.round(boundedCorrection * 100)}%p` : boundedCorrection === 0 ? '0%p' : `${Math.round(boundedCorrection * 100)}%p`}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-slate-200/60 pt-2 items-center">
                    <span className="font-bold text-slate-800">스크리닝 최종 평체 결과:</span>
                    <span className="text-xl font-mono font-extrabold text-[#2563EB]">
                      {applyCorrectionToggle ? `${adjustedRiskPercentage}%` : `${result.riskPercentage}%`}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Screening risk category */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-extrabold text-slate-500">스크리닝 위험군 범주화 분류</span>
                  <span className={`font-black px-3 py-1 rounded-full text-[10px] ${
                    activeRiskCategory === 'high'
                      ? 'bg-rose-100 text-rose-800'
                      : activeRiskCategory === 'moderate'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {activeRiskCategory === 'high' ? '고위험군 (High Risk)' : activeRiskCategory === 'moderate' ? '보통 위험군 (Moderate Risk)' : '낮은 위험군 (Low Risk)'}
                  </span>
                </div>
                
                {useMoreSensitiveThreshold ? (
                  <p className="text-[10px] bg-red-50 text-red-700/85 p-2 rounded border border-red-100">
                    💡 <b>알림:</b> 의료 평가 통계 비율 의거, 기준 감도가 더 강화되어 <b>고위험인 컷오프 한도가 {activeHighRiskCutoff * 100}%로 감축</b> 조율되었습니다.
                  </p>
                ) : (
                  <p className="text-[10px] bg-slate-50 text-slate-400 p-2 rounded border border-slate-100">
                    기록 컷오프: 고위험 격하 한도 {activeHighRiskCutoff * 100}% (보통: 35% ~ {activeHighRiskCutoff * 100 - 1}%)
                  </p>
                )}
              </div>

              {/* 4. Main medical clinical flags */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <h4 className="text-xs font-black text-[#1E293B]">주요 임상 지표 스크리닝 플래그</h4>
                
                {/* Abdominal and Blood pressure overlap flag warnings */}
                {(() => {
                  const isAbdominalObese = (inputs.sex === 'male' && inputs.waistCm >= 102) || (inputs.sex === 'female' && inputs.waistCm >= 88);
                  const isElevatedBP = inputs.sbp >= 130 || inputs.dbp >= 85;
                  
                  if (isAbdominalObese && isElevatedBP) {
                    return (
                      <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-2.5 text-rose-950 text-[11px] leading-snug">
                        <AlertTriangle className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <b className="block">복부비만 & 혈압상승 동시 만족 경고</b>
                          주요 비혈액 지표 두 요소를 복합 충족하므로, 전문진 혈약 검사가 대단히 권유됩니다.
                        </div>
                      </div>
                    );
                  }
                  return null;
                })()}

                <div className="space-y-1.5 text-xs">
                  {/* WC flag */}
                  {(() => {
                    const active = (inputs.sex === 'male' && inputs.waistCm >= 102) || (inputs.sex === 'female' && inputs.waistCm >= 88);
                    return (
                      <div className={`p-2.5 rounded-lg border flex justify-between items-center ${active ? 'bg-amber-50/50 border-amber-200' : 'bg-slate-50 border-slate-100'}`}>
                        <span className="font-semibold text-slate-700">복부 비만 (허리둘레 기준)</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${active ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-400'}`}>
                          {active ? `${inputs.waistCm}cm (초과)` : `${inputs.waistCm}cm (정상)`}
                        </span>
                      </div>
                    );
                  })()}

                  {/* BP flag */}
                  {(() => {
                    const active = inputs.sbp >= 130 || inputs.dbp >= 85;
                    return (
                      <div className={`p-2.5 rounded-lg border flex justify-between items-center ${active ? 'bg-amber-50/50 border-amber-200' : 'bg-slate-50 border-slate-100'}`}>
                        <span className="font-semibold text-slate-700">혈압 상승 (BP 요율)</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${active ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-400'}`}>
                          {active ? `${inputs.sbp}/${inputs.dbp} mmHg (경계)` : `${inputs.sbp}/${inputs.dbp} mmHg (이상무)`}
                        </span>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Blood test missing uncertainty warning if statistical response ratio >= 0.40 */}
              {totalResponses > 0 && bloodChemUncertaintyPercent >= 0.40 && (
                <div id="survey-uncertainty-warning" className="p-4 bg-amber-50 border-2 border-amber-300 text-amber-900 rounded-xl space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 font-extrabold text-amber-800">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    <span>혈액 검량 부재 가중 불안정 고지</span>
                  </div>
                  <p className="font-bold leading-normal text-amber-950">
                    “혈액검사 정보가 없어 실제 대사증후군 여부는 공복혈당, 중성지방, HDL-C 검사를 통해 확인해야 합니다.”
                  </p>
                  <p className="text-[10px] text-amber-600">
                    (임상 검토 설문 중 40% 이상의 패널들이 혈액 지표가 누락되어 위험 부재가 대단히 흐릿하게 보인다고 평가하였습니다.)
                  </p>
                </div>
              )}

              {/* Tab 1 Educational Disclaimer */}
              <div className="p-4 bg-rose-50/70 border border-rose-200 text-rose-900 rounded-xl text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-rose-800">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>위험도 고지 공식 고지</span>
                </div>
                <p className="font-extrabold text-rose-950/90 leading-relaxed text-justify">
                  “본 앱은 진단 도구가 아니라 교육용 조기 스크리닝 시연 도구입니다. 실제 진단과 치료는 의료진과 상담해야 합니다.”
                </p>
              </div>

            </div>

          </div>
        )}

        {/* -------------------- TAB 2: 식습관 피드백 -------------------- */}
        {activeTab === 'diet_feedback' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            
            <div className="border-b border-[#E2E8F0] pb-4">
              <h2 className="text-lg font-extrabold text-[#2563EB] flex items-center gap-2">
                <Leaf className="w-5.5 h-5.5 text-emerald-600" />
                식습관 지표 및 일상 영양 피드백
              </h2>
              <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                식습관 위험 요소를 입력하고 전문 보건 분석 피드백을 수용할 수 있습니다. 
                <b className="ml-1 text-indigo-600">“식습관 변수는 위험확률 계산에 직접 사용하지 않고, 생활습관 피드백에만 사용됩니다.”</b>
              </p>
            </div>

            {/* Diet Parameter Inputs Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Diet inputs panel (5 Cols) */}
              <div className="lg:col-span-12 xl:col-span-5 space-y-5 bg-slate-50/60 p-5 rounded-2xl border border-slate-100">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-1">식생활 및 주 섭취량 영양 조절</h3>
                
                {/* Preset Fast Loader */}
                <div className="p-4 bg-white rounded-xl border border-slate-200/50 space-y-2.5">
                  <span className="block text-[11px] font-extrabold text-slate-500">지표 간편 로딩 프리셋</span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {DIET_PRESETS.map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setInputs(prev => ({
                            ...prev,
                            kcal: p.kcal,
                            sodiumMg: p.sodiumMg,
                            fiberG: p.fiberG,
                            sugarG: p.sugarG.toString(),
                            satFatG: p.satFatG.toString(),
                            potassiumMg: p.potassiumMg.toString()
                          }));
                        }}
                        className="w-full text-left p-2 bg-slate-50 rounded-lg hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200/55 text-[11px] font-bold text-slate-700 transition-all cursor-pointer"
                      >
                        <div className="flex justify-between">
                          <span>{p.name}</span>
                          <span className="text-slate-400 font-mono text-[9px]">{p.kcal}kcal</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Total Caloreis */}
                  <TouchInput
                    id="kcal"
                    label="하루 총 권장 섭취 열량 (Energy)"
                    value={inputs.kcal}
                    min={800}
                    max={4500}
                    step={10}
                    unit="kcal"
                    onChange={(val) => handleInputChange('kcal', val)}
                  />

                  {/* Sodium */}
                  <TouchInput
                    id="sodium"
                    label="하루 평균 나트륨 섭취량 (Sodium)"
                    value={inputs.sodiumMg}
                    min={500}
                    max={8000}
                    step={50}
                    unit="mg"
                    onChange={(val) => handleInputChange('sodiumMg', val)}
                    helperText="대한보건학회 한국인 표준 하루 3,315mg"
                  />

                  {/* Fiber */}
                  <TouchInput
                    id="fiber"
                    label="하루 총 식이섬유 (Fiber)"
                    value={inputs.fiberG}
                    min={2}
                    max={60}
                    step={0.5}
                    unit="g"
                    onChange={(val) => handleInputChange('fiberG', val)}
                    helperText="WHO 성인 건강 유지 권장: 20g 이상"
                  />

                  {/* Sugar input */}
                  <div className="space-y-1">
                    <label htmlFor="sugarG" className="text-xs font-black text-slate-600 block">하루 정밀 당류 섭취량 (Sugar)</label>
                    <div className="relative flex items-center bg-white border border-[#E2E8F0] rounded-xl p-1 px-3">
                      <input
                        id="sugarG"
                        type="number"
                        placeholder="공백 시 평균 100.8g 반영"
                        value={inputs.sugarG}
                        onChange={(e) => handleInputChange('sugarG', e.target.value)}
                        className="w-full bg-transparent p-2 text-xs text-slate-800 font-mono font-bold outline-none"
                      />
                      <span className="text-xs text-slate-400 font-semibold font-mono">g/일</span>
                    </div>
                  </div>

                  {/* Saturated Fat */}
                  <div className="space-y-1">
                    <label htmlFor="satFatG" className="text-xs font-black text-slate-600 block">하루 포화지방산 섭취량 (Saturated Fat)</label>
                    <div className="relative flex items-center bg-white border border-[#E2E8F0] rounded-xl p-1 px-3">
                      <input
                        id="satFatG"
                        type="number"
                        placeholder="공백 시 평균 25.9g 반영"
                        value={inputs.satFatG}
                        onChange={(e) => handleInputChange('satFatG', e.target.value)}
                        className="w-full bg-transparent p-2 text-xs text-slate-800 font-mono font-bold outline-none"
                      />
                      <span className="text-xs text-slate-400 font-semibold font-mono">g/일</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Feedbacks display outcomes (7 Cols) */}
              <div className="lg:col-span-12 xl:col-span-7 space-y-4">
                <h3 className="text-xs font-black text-indigo-500 uppercase tracking-widest block">실시간 맞춤 영양 생활 패턴 처방전</h3>

                {/* Diet strengthening indicators if panel evaluation under-reflected >= 40% */}
                {totalResponses > 0 && dietUnderPercent >= 0.40 && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-900 text-xs">
                    <Sparkle className="w-4 h-4 text-rose-500 animate-spin shrink-0" />
                    <span className="font-extrabold">🚨 임상 평가 응답에 의거하여 현재 식습관 위험 평가 기준을 대폭 강화하여 반영하고 있습니다.</span>
                  </div>
                )}

                {/* Feedback Outcomes list */}
                <div className="space-y-3.5 mt-2">
                  
                  {/* Excess Calorie active */}
                  <div className={`p-4 rounded-xl border transition-all ${excessCalActive ? 'bg-[#FFFBEB] border-[#FEF3C7]' : 'bg-emerald-50/20 border-emerald-100'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-2.5 h-2.5 rounded-full ${excessCalActive ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                      <span className="font-extrabold text-xs text-slate-800">일일 총 열량 섭취 검토 : {kcalValue} kcal</span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed pl-4">
                      {excessCalActive 
                        ? `⚠️ 열량 과다 섭취: 활동량 대비 과잉 열량 공급 상태입니다. 성급한 대사 변동을 방지하기 위해 균형 잡힌 열량 섭취를 권장합니다.`
                        : `✓ 양호: 소모 대사 요구량에 알맞은 균형 열량을 섭취하여 대사 부담이 없습니다.`}
                    </p>
                  </div>

                  {/* High Sodium active */}
                  <div className={`p-4 rounded-xl border transition-all ${highSodiumActive ? 'bg-[#FFFBEB] border-[#FEF3C7]' : 'bg-emerald-50/20 border-emerald-100'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-2.5 h-2.5 rounded-full ${highSodiumActive ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                      <span className="font-extrabold text-xs text-slate-800">나트륨 중점 관리 : {sodiumValue} mg</span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed pl-4">
                      {highSodiumActive 
                        ? `⚠️ 나트륨 섭취 과다: 하루 허용선인 2,000mg을 초과(WHO 기준)하였습니다. 국밥 찌개, 자극적 가공식품 유발 요인을 차단하고 짠 음식과 가공식품 섭취를 대폭 줄이세요.`
                        : `✓ 양호: 한국 일상 소듐 권장 섭섭 가이드를 충분히 준수하고 계십니다.`}
                    </p>
                  </div>

                  {/* Low Fiber active */}
                  <div className={`p-4 rounded-xl border transition-all ${lowFiberActive ? 'bg-[#FFFBEB] border-[#FEF3C7]' : 'bg-emerald-50/20 border-emerald-100'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-2.5 h-2.5 rounded-full ${lowFiberActive ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                      <span className="font-extrabold text-xs text-slate-800">식이섬유 공급도 : {fiberValue} g</span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed pl-4">
                      {lowFiberActive 
                        ? `⚠️ 식이섬유 섭취 부족: 신체 섬유질 보충량이 하루 20g 미만입니다. 대사 청소를 돕고 당 응집을 막기 위해 채소, 과일, 두류, 가공되지 않은 통곡물 섭취를 늘리세요.`
                        : `✓ 안전: 충분한 식이섬유를 통해 소화 정화 및 지질 억제가 건강히 통제됩니다.`}
                    </p>
                  </div>

                  {/* High Sugar active */}
                  <div className={`p-4 rounded-xl border transition-all ${highSugarActive ? 'bg-[#FFFBEB] border-[#FEF3C7]' : 'bg-emerald-50/20 border-emerald-100'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-2.5 h-2.5 rounded-full ${highSugarActive ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                      <span className="font-extrabold text-xs text-slate-800">일차 단순 당류 중급도 : {sugarGVal.toFixed(1)} g ({sugarKcalPct.toFixed(1)}% kcal)</span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed pl-4">
                      {highSugarActive 
                        ? `⚠️ 당류 섭취 과다: 인슐린 저항성을 촉진하는 액상 유도 성분이 높습니다. 대사증후군 핵심 원흉이 되는 가당 음료와 가공 디저트 섭취를 줄이세요.`
                        : `✓ 양호: 과도한 당질 억제로 췌장에 미치는 만성 스트레스가 낮습니다.`}
                    </p>
                  </div>

                  {/* Saturated Fat active */}
                  <div className={`p-4 rounded-xl border transition-all ${highSatFatActive ? 'bg-[#FFFBEB] border-[#FEF3C7]' : 'bg-emerald-50/20 border-emerald-100'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-2.5 h-2.5 rounded-full ${highSatFatActive ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                      <span className="font-extrabold text-xs text-slate-800">포화지방 흡수 누적 상태 : {satFatGVal.toFixed(1)} g ({satFatKcalPct.toFixed(1)}% kcal)</span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed pl-4">
                      {highSatFatActive 
                        ? `⚠️ 포화지방 섭취 과다: 혈중 고밀도지질의 적신호 원인이 됩니다. 육류 비계, 버터류 억제 및 프라이드 튀김류 및 고지방 가공식품 섭취를 대폭 줄이세요.`
                        : `✓ 양호: 적정한 포화지방 제한을 통해 맑고 청정한 혈액 밀도를 수호합니다.`}
                    </p>
                  </div>

                </div>

                {/* Tab 2 Educational disclaimer */}
                <div className="p-4 bg-rose-50/80 border border-rose-200 text-rose-900 rounded-xl text-xs space-y-1 mt-6">
                  <div className="flex items-center gap-1.5 font-bold text-rose-800">
                    <ShieldAlert className="w-4 h-4 text-rose-600" />
                    <span>위험도 고지 공식 고지</span>
                  </div>
                  <p className="font-extrabold text-rose-950/95 leading-relaxed text-justify">
                    “본 앱은 진단 도구가 아니라 교육용 조기 스크리닝 시연 도구입니다. 실제 진단과 치료는 의료진과 상담해야 합니다.”
                  </p>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* -------------------- TAB 3: 임상 피드백 설문 -------------------- */}
        {activeTab === 'clinical_survey' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            
            <div className="border-b border-[#E2E8F0] pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#2563EB] flex items-center gap-2">
                  <ClipboardCheck className="w-5.5 h-5.5 text-blue-600" />
                  임상의학 피드백 수렴 설문
                </h2>
                <p className="text-slate-500 text-xs mt-1">
                  이 탭은 대사 의학 전문가 또는 의료 교육 관계자분들이 현장 스크리닝의 수치를 실무적으로 피드백하는 영역입니다.
                </p>
              </div>

              {/* Toolbar Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleLoad20Examples}
                  className="bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 text-[11px] font-black px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>예시 응답 20개 불러오기</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearAllResponses}
                  className="bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-[11px] font-black px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>설문 응답 초기화</span>
                </button>
              </div>
            </div>

            {/* Questions layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Form inputs left (7 Cols) */}
              <div className="lg:col-span-12 xl:col-span-8 space-y-6">
                
                {/* Q1 */}
                <div className="p-5 bg-slate-50 border border-slate-200/60 rounded-xl space-y-3">
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-black font-mono">Q1</span>
                  <label className="block text-sm font-extrabold text-slate-800 leading-normal">
                    제시된 입력값과 앱의 대사증후군 위험도 계산 결과가 전반적으로 적절하다고 느끼십니까?
                  </label>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { value: 'very_appropriate', label: '매우 적절하다 (보정 없음)' },
                      { value: 'mostly_appropriate', label: '대체로 적절하다 (보정 없음)' },
                      { value: 'slightly_low', label: '약간 낮게 계산된 것 같다' },
                      { value: 'very_low', label: '매우 낮게 계산된 것 같다' },
                      { value: 'slightly_high', label: '약간 높게 계산된 것 같다' },
                      { value: 'very_high', label: '매우 높게 계산된 것 같다' }
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSurveyQ1(opt.value)}
                        className={`text-left p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          surveyQ1 === opt.value
                            ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm'
                            : 'bg-white border-slate-200/80 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Q2 */}
                <div className="p-5 bg-slate-50 border border-slate-200/60 rounded-xl space-y-3">
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-black font-mono">Q2</span>
                  <label className="block text-sm font-extrabold text-slate-800 leading-normal">
                    계산이 정확하지 않다고 느꼈다면, 어떤 부분이 가장 크게 반영되지 않았다고 생각하십니까? (복수 선택 가능)
                  </label>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { value: 'waist_underrepresented', label: '허리둘레 또는 복부비만이 과소반영됨' },
                      { value: 'bp_underrepresented', label: '혈압 상승이 과소반영됨' },
                      { value: 'bmi_underrepresented', label: 'BMI 또는 전반적 비만도가 과소반영됨' },
                      { value: 'lifestyle_underrepresented', label: '흡연, 운동 부족 등 생활습관이 과소반영됨' },
                      { value: 'diet_underrepresented', label: '식습관 위험요인이 결과에 충분히 반영되지 않음' },
                      { value: 'blood_test_missing', label: '혈액검사 정보가 없어서 결과가 불확실해 보임' },
                      { value: 'appropriate_overall', label: '전체적으로 적절함' }
                    ].map((opt) => {
                      const selected = surveyQ2.includes(opt.value);
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleQ2Toggle(opt.value)}
                          className={`text-left p-3 rounded-xl border text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                            selected
                              ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm'
                              : 'bg-white border-slate-200/80 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                            selected ? 'bg-white border-transparent text-[#2563EB]' : 'border-slate-300 bg-white'
                          }`}>
                            {selected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Q3 */}
                <div className="p-5 bg-slate-50 border border-slate-200/60 rounded-xl space-y-3">
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-black font-mono">Q3</span>
                  <label className="block text-sm font-extrabold text-slate-800 leading-normal">
                    이 앱 결과를 실제 스크리닝 도구로 사용할 경우, 어떤 개선이 가장 필요하다고 생각하십니까?
                  </label>
                  
                  <div className="space-y-2">
                    {[
                      { value: 'more_sensitive', label: '고위험군 기준을 더 민감하게 조정해야 한다 (55% → 50%)' },
                      { value: 'increase_waist_bp_weight', label: '허리둘레와 혈압의 가중치를 격상 조율해야 한다' },
                      { value: 'add_blood_test_option', label: '공복혈당 및 삼중지질 혈액검사 입력을 추가해야 한다' },
                      { value: 'diet_feedback_focused', label: '식습관은 리스크 비중보다 순수 생활지도 중심 피드백만 고수한다' },
                      { value: 'emphasize_disclaimer', label: '비진단용 보조 수단 고지를 고각 비주얼로 더욱 강경히 고수한다' },
                      { value: 'current_appropriate', label: '현재 시범운영 설계 패턴이 적절하다' }
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSurveyQ3(opt.value)}
                        className={`w-full text-left p-3 rounded-xl border text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                          surveyQ3 === opt.value
                            ? 'bg-[#2563EB] text-white border-[#2563EB] table-fixed shadow'
                            : 'bg-white border-slate-200/80 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                          surveyQ3 === opt.value ? 'bg-white border-transparent' : 'border-slate-300'
                        }`}>
                          {surveyQ3 === opt.value && <div className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />}
                        </div>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Save Response Button */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleSaveSurveyResponse}
                    className="w-full bg-[#2563EB] text-white hover:bg-blue-700 py-3.5 px-6 rounded-xl font-black text-sm tracking-wide transition-all shadow-md active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4.5 h-4.5" />
                    <span>응답 저장 (Add to local DB)</span>
                  </button>
                </div>

              </div>

              {/* Saved survey counts right (4 Cols) */}
              <div className="lg:col-span-12 xl:col-span-4 space-y-6">
                
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                    <span className="font-extrabold text-slate-700 text-sm">로컬 응답 관리대장</span>
                    <span className="bg-indigo-100 text-[#2563EB] font-bold font-mono text-xs px-2.5 py-0.5 rounded-full">
                      {totalResponses}건 적재됨
                    </span>
                  </div>

                  <p className="text-slate-500 text-[11px] leading-relaxed text-justify">
                    데모 전시 동안 가중치 조절이 동시 연출되는지 확인하려면 많은 양의 현직 평가단 평가가 필요합니다. 상단 프리셋 버튼으로 대향을 불러오거나 자가 저장할 수 있습니다.
                  </p>

                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                    {feedbackResponses.length === 0 ? (
                      <div className="text-center py-8 text-xs text-slate-400 font-medium">
                        저장된 설문 응답 기록이 존재하지 않습니다.<br />예시 응답 20개를 불러오시거나<br />자가 입력 후 저장해 주세요.
                      </div>
                    ) : (
                      feedbackResponses.map((res, idx) => {
                        let q1Text = "적절";
                        if (res.surveyQ1.includes("low")) q1Text = "낮음 경향";
                        if (res.surveyQ1.includes("high")) q1Text = "높음 경향";
                        return (
                          <div key={idx} className="p-3 bg-white border border-slate-200 rounded-lg text-[10px] space-y-1">
                            <div className="flex justify-between items-center text-slate-400 font-mono">
                              <span>Response #{totalResponses - idx}</span>
                              <span>{new Date(res.timestamp).toLocaleTimeString()}</span>
                            </div>
                            <div className="text-slate-700 font-bold">
                              Q1 신뢰도 판단: <span className="text-indigo-600">{q1Text}</span>
                            </div>
                            <div className="text-slate-500 truncate">
                              Q2 누락요소: {res.surveyQ2.join(", ")}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Tab 3 Educational disclaimer */}
                <div className="p-4 bg-rose-50/80 border border-rose-200 text-rose-900 rounded-xl text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-rose-800">
                    <ShieldAlert className="w-4 h-4 text-rose-600" />
                    <span>위험도 고지 공식 고지</span>
                  </div>
                  <p className="font-extrabold text-rose-950/95 leading-relaxed text-justify">
                    “본 앱은 진단 도구가 아니라 교육용 조기 스크리닝 시연 도구입니다. 실제 진단과 치료는 의료진과 상담해야 합니다.”
                  </p>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* -------------------- TAB 4: 피드백 통계 및 가중치 보정 -------------------- */}
        {activeTab === 'feedback_stats' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            
            <div className="border-b border-[#E2E8F0] pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#2563EB] flex items-center gap-2">
                  <TrendingUp className="w-5.5 h-5.5 text-[#2563EB]" />
                  임상 피드백 통계 및 최종 가중치 보정 엔진
                </h2>
                <p className="text-slate-500 text-xs mt-1">
                  축적된 다제 피드백을 실시간 통계 분석하여 자식 스크리닝 공식의 감도 가중치를 자동 연출합니다.
                </p>
              </div>

              {/* Dynamic State Badges */}
              <div className="flex gap-2">
                <span className="bg-blue-50 text-blue-800 border-blue-200 border text-xs font-black p-2 rounded-xl">
                  누적 패널 위원 수: {totalResponses} 명
                </span>
                <span className={`border text-xs font-black p-2 rounded-xl ${applyCorrectionToggle ? 'bg-green-50 text-green-800 border-green-200' : 'bg-slate-50 text-slate-500 border-slate-200'}`}>
                  보정 공식 연동 상태: {applyCorrectionToggle ? '정상 작동중' : '비활성'}
                </span>
              </div>
            </div>

            {totalResponses === 0 ? (
              <div className="text-center py-16 space-y-4">
                <HelpCircle className="w-12 h-12 text-slate-300 mx-auto" />
                <div className="space-y-1">
                  <p className="font-extrabold text-slate-600 text-sm">아직 수집된 패널 피드백 통계가 없습니다.</p>
                  <p className="text-slate-400 text-xs">‘임상 피드백 설문’ 탭으로 조율하여 예시 응답을 적재(Load)해 주십시오.</p>
                </div>
                <button
                  type="button"
                  onClick={handleLoad20Examples}
                  className="bg-[#2563EB] hover:bg-blue-700 text-white font-black text-xs px-5 py-2.5 rounded-xl transition-all shadow cursor-pointer mx-auto"
                >
                  예시 응답 20개 즉시 온보드
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Statistics panel (7 Cols) */}
                <div className="lg:col-span-12 xl:col-span-8 space-y-6">
                  
                  {/* Visual Progress Dashboard */}
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-5">
                    <h3 className="text-xs font-black text-slate-500 tracking-wider block uppercase">1. 평가단 신뢰 분석 통계율</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
                      {/* Q1: Too Low Rate */}
                      <div className="bg-white p-4 rounded-xl border border-slate-200/60 space-y-2">
                        <div className="flex justify-between text-xs font-bold text-slate-600">
                          <span>계산 결과가 너무 낮음 (Too Low)</span>
                          <span className="font-mono text-rose-600">{(tooLowPercent * 100).toFixed(0)}% ({tooLowCount}건)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-rose-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${tooLowPercent * 100}%` }}
                          />
                        </div>
                        <span className="block text-[10px] text-slate-400 leading-normal">기준치 50% 이상 시 모형 위험 보정치 +5%p 가산 조율</span>
                      </div>

                      {/* Q1: Too High Rate */}
                      <div className="bg-white p-4 rounded-xl border border-slate-200/60 space-y-2">
                        <div className="flex justify-between text-xs font-bold text-slate-600">
                          <span>계산 결과가 너무 높음 (Too High)</span>
                          <span className="font-mono text-emerald-600">{(tooHighPercent * 100).toFixed(0)}% ({tooHighCount}건)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${tooHighPercent * 100}%` }}
                          />
                        </div>
                        <span className="block text-[10px] text-slate-400 leading-normal">기준치 50% 이상 시 모형 위험 보정치 -5%p 격하 조율</span>
                      </div>

                      {/* Q1: Very Low Rate focus */}
                      <div className="bg-white p-4 rounded-xl border border-slate-200/60 space-y-2">
                        <div className="flex justify-between text-xs font-bold text-slate-600">
                          <span>매우 낮음 응답률 (Very Low Bias)</span>
                          <span className="font-mono text-rose-700">{(veryLowPercent * 100).toFixed(0)}% ({veryLowCount}건)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-rose-700 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${veryLowPercent * 100}%` }}
                          />
                        </div>
                        <span className="block text-[10px] text-slate-400 leading-normal">기준치 30% 이상 시 보정치에 +3%p 안전 마진 격상 추가가산</span>
                      </div>

                      {/* More Sensitive Cutoff rate */}
                      <div className="bg-white p-4 rounded-xl border border-slate-200/60 space-y-2">
                        <div className="flex justify-between text-xs font-bold text-slate-600">
                          <span>고위험군 기준 민감 조정 요율</span>
                          <span className="font-mono text-[#2563EB]">{(moreSensitivePercent * 100).toFixed(0)}% ({moreSensitiveCount}건)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-[#2563EB] h-full rounded-full transition-all duration-500" 
                            style={{ width: `${moreSensitivePercent * 100}%` }}
                          />
                        </div>
                        <span className="block text-[10px] text-slate-400 leading-normal">과반(50% 초과) 요구 시, 고위험군 임계 기준선 55%에서 [50%]로 하향</span>
                      </div>
                    </div>
                  </div>

                  {/* Under represented indicators flags progress */}
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                    <h3 className="text-xs font-black text-slate-500 tracking-wider block uppercase">2. 지표별 과소반영 (Under-represented) 응답률</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Waist */}
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200/50 space-y-1.5">
                        <div className="flex justify-between text-[11px] font-bold text-slate-600">
                          <span>허리둘레 (Abdominal Obese) : 건전 컷오프 요구</span>
                          <span className="font-mono">{(waistUnderPercent * 100).toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${waistUnderPercent * 100}%` }} />
                        </div>
                        <span className="text-[9px] text-slate-400">40% 이상 및 사용자 복부비만 시 교정강화 (+3%p)</span>
                      </div>

                      {/* BP */}
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200/50 space-y-1.5">
                        <div className="flex justify-between text-[11px] font-bold text-slate-600">
                          <span>혈압 요소 미의식 과소비율 : 경계 감도 수렴</span>
                          <span className="font-mono">{(bpUnderPercent * 100).toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${bpUnderPercent * 100}%` }} />
                        </div>
                        <span className="text-[9px] text-slate-400">40% 이상 및 사용자 고혈압 존재 시 추가반영 (+3%p)</span>
                      </div>

                      {/* BMI */}
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200/50 space-y-1.5">
                        <div className="flex justify-between text-[11px] font-bold text-slate-600">
                          <span>전반적 체기하/비만 요약율 과소</span>
                          <span className="font-mono">{(bmiUnderPercent * 100).toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${bmiUnderPercent * 100}%` }} />
                        </div>
                        <span className="text-[9px] text-slate-400">40% 이상 및 사용자 BMI ≥25 시 (+2%p) 반영</span>
                      </div>

                      {/* Lifestyle */}
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200/50 space-y-1.5">
                        <div className="flex justify-between text-[11px] font-bold text-slate-600">
                          <span>생활 패턴 (흡연, 활동) 위험 과소</span>
                          <span className="font-mono">{(lifestyleUnderPercent * 100).toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${lifestyleUnderPercent * 100}%` }} />
                        </div>
                        <span className="text-[9px] text-slate-400">40% 이상 및 흡연/중고강도 부재 시 (+2%p) 반영</span>
                      </div>

                      {/* Diet */}
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200/50 space-y-1.5 col-span-1 sm:col-span-2">
                        <div className="flex justify-between text-[11px] font-bold text-slate-600">
                          <span>식단 성분 (소듐, 가당 가공지질) 위험 과소반영 요구 비율</span>
                          <span className="font-mono text-indigo-600 font-extrabold">{(dietUnderPercent * 100).toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-[#2563EB] h-full rounded-full" style={{ width: `${dietUnderPercent * 100}%` }} />
                        </div>
                        <span className="text-[9px] text-slate-400">
                          40% 이상 점유 시 식단 처방 강조 고지 활성화 (일부 조건 만족 시 감도 보조 보정 +1%p 추가가산 연계)
                        </span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Final calculated correction values summary right (5 Cols) */}
                <div className="lg:col-span-12 xl:col-span-4 space-y-6">
                  
                  <div className="bg-white p-5 rounded-2xl border-2 border-[#2563EB] shadow-md space-y-5">
                    <h3 className="text-sm font-extrabold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-2">
                      <Layers className="w-5 h-5 text-[#2563EB]" />
                      임상 보정 공식 권고 요약
                    </h3>

                    <div className="space-y-3">
                      <div>
                        <span className="block text-xs text-slate-400 font-bold uppercase">의료 피드백 산정 보정 가중요율</span>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className={`text-4xl font-mono font-black ${boundedCorrection > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {boundedCorrection > 0 ? `+${(boundedCorrection * 100).toFixed(1)}%p` : boundedCorrection === 0 ? '0.0%p' : `${(boundedCorrection * 100).toFixed(1)}%p`}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">
                          (피드백 정량 조율 한도인 -15%p ~ +15%p 범위 내 산밀 바운드 연계)
                        </p>
                      </div>

                      {/* Threshold control outcomes status */}
                      <div className="p-3 bg-slate-50 border border-slate-200/40 rounded-xl space-y-1 text-xs text-slate-700">
                        <div className="flex justify-between">
                          <span>수집 통계 표본 연동:</span>
                          <span className="font-bold">{totalResponses}개</span>
                        </div>
                        <div className="flex justify-between">
                          <span>고위험 스크리닝 임계선:</span>
                          <span className="font-bold text-slate-800">
                            {activeHighRiskCutoff * 100}% {useMoreSensitiveThreshold ? "(민감조정 적용)" : "(기본)"}
                          </span>
                        </div>
                        <div className="flex justify-between items-center border-t border-dashed border-slate-200 mt-2 pt-2 text-[11px]">
                          <span className="font-bold text-slate-800">보정 가용화 조절 스위치:</span>
                          <button
                            type="button"
                            onClick={() => setApplyCorrectionToggle(!applyCorrectionToggle)}
                            className={`px-3 py-1 rounded-full text-[10px] font-black tracking-wider border transition-all cursor-pointer ${
                              applyCorrectionToggle 
                                ? 'bg-blue-100 text-[#2563EB] border-blue-200' 
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            {applyCorrectionToggle ? '보정 활성 (ON)' : '보정 비활 (OFF)'}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] leading-relaxed text-slate-500 text-justify bg-blue-50/40 p-3 rounded-lg border border-blue-100/50">
                      “기본 예측확률은 NHANES 기반 Logistic Regression 결과이며, 보정 후 스크리닝 위험도는 여러 임상의학 피드백 설문 응답을 통계화하여 반영한 교육용 보정값입니다. 보정값은 실제 진단 기준이 아니라 앱 시연을 위한 스크리닝 민감도 조정입니다.”
                    </div>
                  </div>

                  {/* Disclamer under results */}
                  <div className="p-4 bg-rose-50/80 border border-rose-200 text-rose-900 rounded-xl text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-rose-800">
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                      <span>위험도 고지 공식 고지</span>
                    </div>
                    <p className="font-extrabold text-rose-950/95 leading-relaxed text-justify">
                      “본 앱은 진단 도구가 아니라 교육용 조기 스크리닝 시연 도구입니다. 실제 진단과 치료는 의료진과 상담해야 합니다.”
                    </p>
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

        {/* Dynamic bottom ModelFaq research elements for medical detail users */}
        <div className="mt-8 border-t border-slate-200/60 pt-6">
          <ModelFaq />
        </div>

        {/* Footer info */}
        <footer className="mt-12 pt-6 border-t border-slate-200/60 text-center space-y-2">
          <p className="text-xs font-semibold text-slate-400">
            © 2026 SDGs & AI Healthcare Convergence Project. Designed for Educational App Presentation.
          </p>
          <div className="text-[10px] text-slate-400/80 max-w-xl mx-auto px-4 bg-slate-100 p-3 rounded-xl leading-relaxed">
            해당 애플리케이션 프로토타입은 실제 NHANES 공용 추적 대사 지수(총 18개 설명변수 및 3개 제어변수) 로지스틱 가중치 계수를 이용해 무비용 실시간 판별을 달성한 인공지능 보건 기여 연구 교육 시연물입니다.
          </div>
        </footer>

      </div>
    </div>
  );
}
