/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CONTINUOUS_VARIABLES, CATEGORICAL_COEFFICIENTS } from '../modelCalculations';

export default function ModelFaq() {
  return (
    <div id="model-faq-section" className="space-y-8">
      {/* Overview Block */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <h3 className="text-xl font-bold text-slate-800 mb-3 flex items-center gap-2">
          <span className="p-1 px-2.5 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-bold">SDG Target 3.4</span>
          인공지능 기반 예방 의료 및 조기 진단 연구
        </h3>
        <p className="text-slate-600 leading-relaxed text-base pt-2">
          본 프로토타입은 유엔 장기 지속가능 개발목표(SDG)의 <b>3번 목표 (건강과 웰빙 - Good Health and Well-being)</b>의 하위 목표 3.4
          <i>'비감염성 질환으로 인한 조기 사망률의 3분의 1 감소 및 정신건강 증진'</i>을 인공지능 보건 의료 모델을 통해 실현하는 학술 교내 프로젝트 연구물입니다.
        </p>
        <p className="text-slate-600 leading-relaxed text-base mt-3">
          대사증후군은 초기 무증상이 대부분이지만, 조기에 선제적으로 다스리지 않을 경우 치명적인 심혈관 질환, 수명 단축, 제2형 당뇨병 등의 2차 재앙으로 진화합니다.
          기존 스크리닝 방식은 혈액 채취(공복혈당, 중성지방 등)를 수반하므로 저개발 국가나 일상 가정 환경에서의 간편 검사가 까다로웠습니다.
          이에 본 프로젝트는 공공 데이터셋을 통해 <b>혈액 성분 검사 없이 (Bloodless / Low-cost Assessment) 일차 신체지수와 식이 습관만으로 대사증후군 위험도를 고정밀 예측하고 행동 교정을 처방하는 AI 의사결정 보조 시스템</b>을 구현했습니다.
        </p>
      </div>

      {/* Model Performance Panel */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">📊 예측 알고리즘 성능 정보 (Model Metrics)</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-50 p-4 rounded-xl text-center">
            <span className="block text-xs font-bold text-slate-400">Test AUC</span>
            <span className="text-2xl font-black text-indigo-600 font-display">0.842</span>
            <p className="text-[11px] text-slate-400 mt-1">우수한 판별 분류 성능</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl text-center">
            <span className="block text-xs font-bold text-slate-400">모델 정확도 (Accuracy)</span>
            <span className="text-2xl font-black text-indigo-600 font-display">77.2%</span>
            <p className="text-[11px] text-slate-400 mt-1">예측 분류의 강건성</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl text-center">
            <span className="block text-xs font-bold text-slate-400">민감도 (Sensitivity)</span>
            <span className="text-2xl font-black text-indigo-600 font-display">72.1%</span>
            <p className="text-[11px] text-slate-400 mt-1">실제 대상자 감지 능력</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl text-center">
            <span className="block text-xs font-bold text-slate-400">특이도 (Specificity)</span>
            <span className="text-2xl font-black text-indigo-600 font-display">80.5%</span>
            <p className="text-[11px] text-slate-400 mt-1">비진단자 식별능력</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl text-center">
            <span className="block text-xs font-bold text-slate-400">F1 Score</span>
            <span className="text-2xl font-black text-indigo-600 font-display">0.713</span>
            <p className="text-[11px] text-slate-400 mt-1">데이터 비대칭 해결성</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl text-center">
            <span className="block text-xs font-bold text-slate-400">5-Fold CV AUC</span>
            <span className="text-2xl font-black text-indigo-600 font-display">0.829 ±0.025</span>
            <p className="text-[11px] text-slate-400 mt-1">과적합 방지 검증 완료</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 p-4 bg-indigo-50/40 text-sm leading-relaxed text-indigo-950 space-y-2">
          <p className="font-semibold">🔬 연구 배경 및 학습 데이터 설계의 차별성</p>
          <p className="text-slate-600 text-xs text-justify">
            미국 <b>NHANES 2017-2018</b> 연령 20세 이상의 성인 실제 표본 데이터를 대상으로 전처리·매칭하여 학습했으며, 임상 실험실 분석을 수반하는 혈액 생화학 수치들을 전면 제외해 고가의 진단 검사가 불필요한 일상 맞춤 구조입니다.
          </p>
          <p className="text-slate-600 text-xs text-justify">
            <b>인종 정보 배제 (Race-Blind Modeling):</b> 글로벌 전 세계 어디서든 소수자와 소외계층 모두 차별 없이 평등하게 조기 위험을 탐지함으로써 SDG 10(불평등 해소) 가치도 반영하고 있습니다.
          </p>
        </div>
      </div>

      {/* Critical Note on Negative BMI */}
      <div className="bg-amber-50/60 p-5 rounded-2xl border border-amber-200/50">
        <h4 className="font-bold text-amber-900 text-base mb-1 flex items-center gap-1.5">
          ⚠️ 중요 수학적 통찰: 체질량지수(BMI) 음수 계수 특성 (-0.400)
        </h4>
        <p className="text-amber-950 text-sm leading-relaxed">
          모델 가중치 테이블을 보면, <b>BMI의 계수가 -0.400으로 음수(Negative)</b>로 추정되었습니다. 이는 BMI가 대사증후군에 방어적(안전)이라는 해석이 전혀 아닙니다. 이 현상은 대사증후군의 가장 핵심 지표인 <b>허리둘레(Waist circumference, 계수 1.504)와 BMI 사이의 높은 상관과 다중공선성(Multicollinearity)</b> 때문입니다.
        </p>
        <p className="text-amber-950 text-xs leading-relaxed mt-2 text-justify">
          이 예측방정식에서 지방 축적으로 인한 대사 유해 효과는 강력한 <b>허리둘레(복부 비만 중심성 비만) 변수</b>에 주로 일괄 흡수 및 투영되며, 동일 모델 내 잔인한 질량 대비인 BMI는 반대로 신장/골격계 체질량 성향을 나타내는 수학적 보정제 역할을 담당하기 때문으로 파악해야 올바른 해석법입니다.
        </p>
      </div>

      {/* Tables of Coefficients */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Continuous Coefficients */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <h4 className="font-bold text-slate-800 mb-3 text-sm">연속형 변수 가중치 및 통계셋 ({Object.keys(CONTINUOUS_VARIABLES).length}개 변수)</h4>
          <div className="overflow-x-auto max-h-96 text-xs">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold subtitle bg-slate-50/50">
                  <th className="p-2">요소명</th>
                  <th className="p-2 text-right">평균 (Mean)</th>
                  <th className="p-2 text-right">표준편차 (SD)</th>
                  <th className="p-2 text-right">가중치 (Beta)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-mono">
                {Object.entries(CONTINUOUS_VARIABLES).map(([key, item]) => {
                  const isPositive = item.coeff > 0;
                  return (
                    <tr key={key} className="hover:bg-slate-50 text-slate-600">
                      <td className="p-2 font-sans text-slate-800 font-semibold">{item.label}</td>
                      <td className="p-2 text-right">{item.mean.toFixed(2)}</td>
                      <td className="p-2 text-right">{item.sd.toFixed(2)}</td>
                      <td className={`p-2 text-right font-bold ${isPositive ? 'text-rose-500' : 'text-emerald-600'}`}>
                        {item.coeff > 0 ? '+' : ''}{item.coeff}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Categorical Coefficients */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-800 text-sm">범주형 변수 승수 보정 (Categorical Weights)</h4>
          
          <div className="space-y-3.5">
            <div>
              <span className="block text-xs font-bold text-slate-400 mb-1">성별 (Sex)</span>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 bg-slate-50 rounded-lg flex justify-between">
                  <span className="font-sans text-slate-700">남성 (Male)</span>
                  <span className="text-emerald-600 font-bold">{CATEGORICAL_COEFFICIENTS.sex.male}</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg flex justify-between">
                  <span className="font-sans text-slate-700">여성 (Female)</span>
                  <span className="text-rose-500 font-bold">+{CATEGORICAL_COEFFICIENTS.sex.female}</span>
                </div>
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold text-slate-400 mb-1">흡연 습관 (Smoking)</span>
              <div className="grid grid-cols-3 gap-1.5 text-xs font-mono">
                <div className="p-1.5 bg-slate-50 rounded-lg flex flex-col items-center">
                  <span className="font-sans text-slate-500 text-[10px]">비흡연</span>
                  <span className="text-emerald-600 font-bold">{CATEGORICAL_COEFFICIENTS.smoking.never}</span>
                </div>
                <div className="p-1.5 bg-slate-50 rounded-lg flex flex-col items-center">
                  <span className="font-sans text-slate-500 text-[10px]">과거흡연</span>
                  <span className="text-slate-500 font-bold">{CATEGORICAL_COEFFICIENTS.smoking.former}</span>
                </div>
                <div className="p-1.5 bg-slate-50 rounded-lg flex flex-col items-center">
                  <span className="font-sans text-slate-500 text-[10px]">현재흡연</span>
                  <span className="text-rose-500 font-bold">+{CATEGORICAL_COEFFICIENTS.smoking.current}</span>
                </div>
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold text-slate-400 mb-1">최종 학력 (Education Level)</span>
              <div className="space-y-1 font-mono text-xs text-slate-700">
                <div className="p-1.5 bg-slate-50 rounded-lg flex justify-between items-center">
                  <span className="font-sans">중학교 미만 (&lt;9th Grade)</span>
                  <span className="text-rose-500 font-bold">+{CATEGORICAL_COEFFICIENTS.education.under_9th}</span>
                </div>
                <div className="p-1.5 bg-slate-50 rounded-lg flex justify-between items-center">
                  <span className="font-sans">고등학교 중퇴 (9-11th Grade)</span>
                  <span className="text-rose-500 font-bold">+{CATEGORICAL_COEFFICIENTS.education['9_11th']}</span>
                </div>
                <div className="p-1.5 bg-slate-50 rounded-lg flex justify-between items-center">
                  <span className="font-sans">고등학교 졸업 / 검정고시 (GED)</span>
                  <span className="text-emerald-600 font-bold">{CATEGORICAL_COEFFICIENTS.education.high_school}</span>
                </div>
                <div className="p-1.5 bg-slate-50 rounded-lg flex justify-between items-center">
                  <span className="font-sans">대학 중퇴 / 전문대 (Some College / AA)</span>
                  <span className="text-emerald-600 font-bold">{CATEGORICAL_COEFFICIENTS.education.some_college}</span>
                </div>
                <div className="p-1.5 bg-slate-50 rounded-lg flex justify-between items-center">
                  <span className="font-sans">4년제 대졸 이상 (College Graduate+)</span>
                  <span className="text-emerald-600 font-bold">{CATEGORICAL_COEFFICIENTS.education.college_graduate}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
