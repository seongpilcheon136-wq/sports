import React, { useState, useEffect } from 'react';
import { BiometricStats, WorkoutRecord, SleepSegment } from '../types';
import { Heart, Activity, Flame, Droplet, Moon, Brain, Plus, Minus, Footprints, Clock, Volume2, Sparkles } from 'lucide-react';
import InsightsPanel from './InsightsPanel';

interface HomeProps {
  biometrics: BiometricStats;
  workouts: WorkoutRecord[];
  sleepSegment: SleepSegment;
  onUpdateBiometrics: (stats: Partial<BiometricStats>) => void;
}

export default function Home({ biometrics, workouts, sleepSegment, onUpdateBiometrics }: HomeProps) {
  const [pulseHr, setPulseHr] = useState(biometrics.currentHeartRate);
  const [heartAnimSpeed, setHeartAnimSpeed] = useState(1); // pulse frequency factor

  // Handle dynamic heart rate fluctuations in real-time
  useEffect(() => {
    const interval = setInterval(() => {
      // Gentle biological rhythm fluctuation
      setPulseHr(prev => {
        const variance = Math.floor(Math.random() * 5) - 2; // -2 to +2 bpm
        const base = biometrics.currentHeartRate;
        const next = prev + variance;
        
        // clamp around the current heart rate state set by the profile/activity
        const maxLimit = Math.min(biometrics.maxHeartRate, base + 10);
        const minLimit = Math.max(biometrics.restingHeartRate - 5, base - 10);
        
        const clamped = Math.max(minLimit, Math.min(maxLimit, next));
        
        // set heart pulse rate animation speed
        const speed = clamped > 120 ? 0.45 : clamped > 90 ? 0.7 : 1.1; 
        setHeartAnimSpeed(speed);
        
        return clamped;
      });
    }, 2800);

    return () => clearInterval(interval);
  }, [biometrics.currentHeartRate, biometrics.restingHeartRate, biometrics.maxHeartRate]);

  // Sync back state
  useEffect(() => {
    onUpdateBiometrics({ currentHeartRate: pulseHr });
  }, [pulseHr]);

  // Circular progress helper
  const renderProgressCircle = (value: number, goal: number, colorStart: string, colorEnd: string, radius: number, strokeWidth: number, icon: React.ReactNode) => {
    const pct = Math.min(100, Math.max(0, Math.round((value / goal) * 100)));
    const normalizedRadius = radius - strokeWidth * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (pct / 100) * circumference;

    return (
      <div className="relative flex items-center justify-center" style={{ width: radius * 2, height: radius * 2 }}>
        <svg className="absolute -rotate-90 transform" width={radius * 2} height={radius * 2}>
          {/* Track */}
          <circle
            className="text-white/5"
            stroke="currentColor"
            fill="transparent"
            strokeWidth={strokeWidth}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          {/* Interactive glow ring */}
          <circle
            style={{
              strokeDasharray: `${circumference} ${circumference}`,
              strokeDashoffset: strokeDashoffset,
              transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
            className="opacity-20"
            stroke={colorStart}
            fill="transparent"
            strokeWidth={strokeWidth + 4}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          {/* Active progress */}
          <circle
            style={{
              strokeDasharray: `${circumference} ${circumference}`,
              strokeDashoffset: strokeDashoffset,
              transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
            stroke={colorStart}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>
        <div className="flex flex-col items-center justify-center text-center absolute">
          <div className="mb-0.5">{icon}</div>
          <span className="font-display font-bold text-base text-white">{pct}%</span>
        </div>
      </div>
    );
  };

  const stepsPercent = Math.round((biometrics.stepsCount / biometrics.stepsGoal) * 100);
  const caloriesPercent = Math.round((biometrics.caloriesBurned / biometrics.caloriesGoal) * 100);
  const minutesPercent = Math.round((biometrics.activeMinutes / biometrics.activeMinutesGoal) * 100);

  const handleAdjustHydration = (amount: number) => {
    const nextHyd = Math.max(0, biometrics.hydrationMl + amount);
    onUpdateBiometrics({ hydrationMl: nextHyd });
  };

  return (
    <div id="home-dashboard" className="space-y-6">
      {/* Dynamic Header Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 pt-0">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            실시간 바이오 매트릭스 <Sparkles className="w-5 h-5 text-brand-primary animate-pulse" />
          </h2>
          <p className="text-sm text-[#bcc9cd] font-sans">
            체내 대사 활성 지표 및 생체 시계를 정밀 진단합니다.
          </p>
        </div>
        <div className="p-2 px-3 glass-panel rounded-xl flex items-center gap-2 select-none self-start">
          <div className="w-2 h-2 rounded-full bg-brand-primary animate-ping" />
          <span className="text-xs font-mono font-bold tracking-wider text-brand-primary">TELEM-ACTIVE: ONLINE</span>
        </div>
      </div>

      {/* Primary Biometrics Hub - Combined concentric layout or visual grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* concentric card progress info */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between min-h-[310px] relative overflow-hidden">
          <h3 className="text-xs text-brand-primary tracking-widest font-mono select-none mb-4 uppercase">
            Metabolic Ring Metrics • 신체 에너지 순환
          </h3>
          
          <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
            {/* Steps ring */}
            <div className="flex flex-col items-center">
              {renderProgressCircle(
                biometrics.stepsCount,
                biometrics.stepsGoal,
                '#06b6d4',
                '#4cd7f6',
                44,
                6,
                <Footprints className="w-4 h-4 text-brand-primary" />
              )}
              <span className="text-xs text-[#dae2fd] mt-2 font-display font-medium">걸음 지수</span>
              <span className="text-[11px] font-mono text-[#869397] mt-0.5">{biometrics.stepsCount} / {biometrics.stepsGoal}보</span>
            </div>

            {/* Calories Ring */}
            <div className="flex flex-col items-center">
              {renderProgressCircle(
                biometrics.caloriesBurned,
                biometrics.caloriesGoal,
                '#ec4899',
                '#f43f5e',
                44,
                6,
                <Flame className="w-4 h-4 text-pink-400" />
              )}
              <span className="text-xs text-[#dae2fd] mt-2 font-display font-medium">칼로리 소모</span>
              <span className="text-[11px] font-mono text-[#869397] mt-0.5">{biometrics.caloriesBurned} / {biometrics.caloriesGoal} kcal</span>
            </div>

            {/* Active minutes index card */}
            <div className="flex flex-col items-center">
              {renderProgressCircle(
                biometrics.activeMinutes,
                biometrics.activeMinutesGoal,
                '#a855f7',
                '#d0bcff',
                44,
                6,
                <Activity className="w-4 h-4 text-brand-tertiary" />
              )}
              <span className="text-xs text-[#dae2fd] mt-2 font-display font-medium">활성 시간</span>
              <span className="text-[11px] font-mono text-[#869397] mt-0.5">{biometrics.activeMinutes} / {biometrics.activeMinutesGoal}분</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between font-mono text-[11px] text-[#bcc9cd]">
            <span>종합 대사율 효율성:</span>
            <span className="text-brand-primary font-bold">
              {Math.min(100, Math.round((stepsPercent + caloriesPercent + minutesPercent) / 3))}% 최적성
            </span>
          </div>
        </div>

        {/* Electrocardiogram Cardiac Pulse Card */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between min-h-[310px] relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs text-rose-400 tracking-widest font-mono select-none uppercase">
                Cardiac Live Monitor • 실시간 심박
              </h3>
              <div className="flex items-center gap-1.5 font-mono text-[10px] bg-rose-500/10 border border-rose-500/20 text-rose-300 px-2 py-0.5 rounded-full select-none">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                <span>DYNAMIC</span>
              </div>
            </div>

            {/* Heart BPM display */}
            <div className="flex items-baseline justify-between mt-4">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-display font-extrabold text-white tracking-tight">
                  {pulseHr}
                </span>
                <span className="text-sm font-mono text-rose-300 uppercase">BPM</span>
              </div>
              <div className="text-right font-mono text-xs text-[#869397]">
                <div>Rest: {biometrics.restingHeartRate} bpm</div>
                <div>Peak Today: {biometrics.maxHeartRate} bpm</div>
              </div>
            </div>
          </div>

          {/* Simulated wave line */}
          <div className="h-20 w-full relative flex items-center my-4 overflow-hidden bg-brand-bg/40 border border-white/5 rounded-xl">
            <svg className="w-full h-full text-rose-500" viewBox="0 0 300 60" preserveAspectRatio="none">
              <pattern id="heart-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,100,100,0.03)" strokeWidth="1" />
              </pattern>
              <rect width="100%" height="100%" fill="url(#heart-grid)" />
              <path
                d="M 0 30 Q 30 30 60 30 L 70 30 L 75 10 L 80 50 L 85 30 L 95 30 Q 150 30 180 30 L 190 30 L 195 12 L 200 48 L 205 30 L 215 30 Q 260 30 300 30"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="heart-beat-svg"
                style={{
                  strokeDasharray: '400',
                  strokeDashoffset: '400',
                  animation: `pulse-beat-svg-anim ${heartAnimSpeed}s infinite linear`,
                }}
              />
            </svg>
            <style>{`
              @keyframes pulse-beat-svg-anim {
                0% {
                  strokeDashoffset: 400;
                }
                100% {
                  strokeDashoffset: 0;
                }
              }
            `}</style>
          </div>

          {/* Blood Pressure check */}
          <div className="pt-2 border-t border-white/5 flex items-center justify-between font-mono text-xs text-[#bcc9cd]">
            <span className="flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              혈압 스펙트럼:
            </span>
            <span className="text-white font-bold">
              {biometrics.systolicBP} / {biometrics.diastolicBP} <span className="text-[9px] text-[#bcc9cd]">mmHg</span>
            </span>
          </div>
        </div>

        {/* Cellular Hydration & Intrinsic Volatility Tracker */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between min-h-[310px] relative overflow-hidden">
          <div>
            <h3 className="text-xs text-blue-400 tracking-widest font-mono select-none uppercase mb-2">
              Cellular Hydration • 세포 수분 관리
            </h3>

            <div className="flex items-baseline gap-2 mt-4">
              <span className="text-5xl font-display font-extrabold text-white tracking-tight">
                {biometrics.hydrationMl}
              </span>
              <span className="text-sm font-mono text-blue-400 uppercase">ML</span>
              <span className="font-mono text-xs text-[#869397] ml-auto">
                익일 목표: {biometrics.hydrationGoal} ml
              </span>
            </div>

            {/* Simulated Water Cylinder container */}
            <div className="w-full h-20 bg-brand-bg/40 border border-white/5 rounded-xl mt-4 relative overflow-hidden flex items-end">
              {/* Dynamic wave overlay */}
              <div 
                style={{ 
                  height: `${Math.min(100, Math.round((biometrics.hydrationMl / biometrics.hydrationGoal) * 100))}%`,
                  transition: 'height 0.4s ease-out' 
                }} 
                className="w-full bg-gradient-to-t from-blue-700/60 to-blue-400/40 relative flex items-center justify-center"
              >
                {/* Bubble details */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-blue-500/20 via-transparent to-transparent opacity-80" />
                
                {/* Water Level text */}
                <span className="text-xs font-mono font-bold text-white z-10 select-none">
                  {Math.round((biometrics.hydrationMl / biometrics.hydrationGoal) * 100)}%
                </span>
              </div>
            </div>
          </div>

          {/* Quick Increment Controls */}
          <div className="mt-4 flex gap-2">
            <button
              id="water-add-250-btn"
              onClick={() => handleAdjustHydration(250)}
              className="flex-1 bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/30 text-blue-300 font-mono text-[11px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer select-none"
            >
              <Plus className="w-3.5 h-3.5" /> 250ml
            </button>
            <button
              id="water-add-500-btn"
              onClick={() => handleAdjustHydration(500)}
              className="flex-1 bg-blue-600/30 hover:bg-blue-600/45 border border-blue-500/40 text-blue-200 font-mono text-[11px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer select-none"
            >
              <Plus className="w-3.5 h-3.5" /> 500ml
            </button>
            <button
              id="water-subtract-250-btn"
              onClick={() => handleAdjustHydration(-250)}
              className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-300 p-1.5 rounded-lg transition-colors cursor-pointer select-none"
              title="감소"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Main Integrated Insights Hub with coach */}
      <InsightsPanel
        biometrics={biometrics}
        workouts={workouts}
        sleepSegment={sleepSegment}
      />

      {/* Bio-System Stats Subgrid (Sleep Summaries & Workouts indicators in Home) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Sleep Micro card */}
        <div className="glass-panel p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden">
          <div className="p-3 bg-brand-tertiary/10 rounded-xl">
            <Moon className="w-6 h-6 text-brand-tertiary" />
          </div>
          <div>
            <h4 className="text-xs font-mono text-brand-tertiary uppercase select-none">Sleep Efficiency • 수면 결집도</h4>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-display font-bold text-white">{biometrics.sleepHours} hrs</span>
              <span className="text-xs text-[#869397] font-mono">/ {biometrics.sleepGoal} hrs 목표</span>
            </div>
            <p className="text-xs text-[#bcc9cd] mt-0.5">
              총 {sleepSegment.deepSleepMins}분 심층 수면 상태가 감지되었습니다. (품질수치: {biometrics.sleepQuality}점)
            </p>
          </div>
        </div>

        {/* Workout micro summary */}
        <div className="glass-panel p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden">
          <div className="p-3 bg-brand-primary/10 rounded-xl">
            <Activity className="w-6 h-6 text-brand-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-mono text-brand-primary uppercase select-none">Workout Session • 오늘 수행 운동</h4>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-display font-bold text-white">
                {workouts.length} 세션 완수
              </span>
              <span className="text-xs text-[#869397] font-mono">
                {workouts.reduce((acc, w) => acc + w.durationMins, 0)}분 총시간
              </span>
            </div>
            <p className="text-xs text-[#bcc9cd] mt-0.5 truncate">
              {workouts.length > 0 
                ? `최근 활동: [${workouts[workouts.length-1].type}] ${workouts[workouts.length-1].calories} kcal 소모`
                : "오늘 아직 운동 세션 활동이 등록되지 않았습니다."
              }
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
