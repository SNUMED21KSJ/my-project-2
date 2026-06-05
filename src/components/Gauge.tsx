/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';

interface GaugeProps {
  score: number; // 0 to 100
  category: 'low' | 'moderate' | 'high';
  highRiskCutoff?: number; // e.g. 50 or 55 (defaults to 55)
}

export default function Gauge({ score, category, highRiskCutoff = 55 }: GaugeProps) {
  // Determine color theme based on category
  let colorClass = 'text-green-500';
  let trackColor = 'stroke-green-500';
  let bgColor = 'bg-green-50';
  let badgeText = '낮은 위험 (Low Risk)';
  let descText = '대사 요인들이 비교적 잘 통제되고 있으며, 스크리닝 기준 통계적 위험도가 낮습니다.';

  if (category === 'moderate') {
    colorClass = 'text-amber-500';
    trackColor = 'stroke-amber-500';
    bgColor = 'bg-amber-50';
    badgeText = '보통 위험 (Moderate Risk)';
    descText = '대사 위험 요인 일부가 경계선 부근에 있어 일상 건강습관 교정 관리가 적극 권장됩니다.';
  } else if (category === 'high') {
    colorClass = 'text-rose-500';
    trackColor = 'stroke-rose-500';
    bgColor = 'bg-rose-50';
    badgeText = '고위험군 (High Risk)';
    descText = '다양한 대사 관련 지표가 위험 상태이거나 높은 예측 위험확률을 보이고 있습니다.';
  }

  // Circle path parameters for gauge path
  const radius = 80;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  // Calculate percentage around 270-degree arc
  // Let's draw a beautiful semi-circle gauge (180 degrees) or 240 degrees arc.
  // We'll do a 240-degree gauge.
  const angleRange = 240;
  const strokeDashoffset = circumference - ((score / 100) * angleRange / 360) * circumference;

  return (
    <div id="risk-gauge-container" className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm transition-all">
      <h3 className="text-xl font-black text-[#1E293B] font-display mb-2">대사증후군 예측 위험도</h3>
      
      <div className="relative w-56 h-48 flex items-center justify-center mt-3">
        {/* SVG Arc Gauge */}
        <svg className="w-full h-full transform -rotate-210" viewBox="0 0 200 200">
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" /> {/* Accent/Emerald */}
              <stop offset="50%" stopColor="#F59E0B" /> {/* Warning */}
              <stop offset="100%" stopColor="#EF4444" /> {/* Danger/Rose */}
            </linearGradient>
          </defs>
          
          {/* Background Track Arc */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="transparent"
            stroke="#f1f5f9"
            strokeWidth={strokeWidth}
            className="stroke-slate-100"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - (angleRange / 360) * circumference}
            strokeLinecap="round"
          />

          {/* Active Color Block overlay */}
          <motion.circle
            cx="100"
            cy="100"
            r={radius}
            fill="transparent"
            stroke="url(#gaugeGradient)"
            strokeWidth={strokeWidth + 1}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>

        {/* Center Display text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-6">
          <motion.span 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            key={score}
            transition={{ duration: 0.5 }}
            className="text-5xl font-black tracking-tight font-display text-[#1E293B]"
          >
            {score}%
          </motion.span>
          <span className={`text-sm font-bold mt-2 px-3.5 py-1 rounded-full ${bgColor} ${colorClass}`}>
            {badgeText}
          </span>
        </div>
      </div>

      <div className="text-center max-w-sm mt-1">
        <p className="text-[#64748B] text-xs font-semibold leading-relaxed">{descText}</p>
      </div>

      {/* Grid range meters */}
      <div className="grid grid-cols-3 gap-1 w-full mt-6 pt-5 border-t border-[#E2E8F0] text-center text-[11px] text-[#64748B] font-medium">
        <div>
          <span className="block text-emerald-500 font-bold">0% ~ 34%</span>
          <span>낮은 위험</span>
        </div>
        <div>
          <span className="block text-amber-500 font-bold">35% ~ {highRiskCutoff - 1}%</span>
          <span>보통 위험</span>
        </div>
        <div>
          <span className="block text-rose-500 font-bold">{highRiskCutoff}% ~ 100%</span>
          <span>고위험군</span>
        </div>
      </div>
    </div>
  );
}
