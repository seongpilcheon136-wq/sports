import React, { useState } from 'react';
import { BiometricStats, SleepSegment } from '../types';
import { Moon, Sparkles, Brain, Clock, Plus, Minus, Bell, ShieldCheck, HelpCircle, Activity } from 'lucide-react';

interface SleepProps {
  biometrics: BiometricStats;
  sleepSegment: SleepSegment;
  onUpdateBiometrics: (stats: Partial<BiometricStats>) => void;
  onUpdateSleepSegment: (segment: Partial<SleepSegment>) => void;
}

export default function Sleep({ biometrics, sleepSegment, onUpdateBiometrics, onUpdateSleepSegment }: SleepProps) {
  const [alarmEnabled, setAlarmEnabled] = useState(false);
  const [wakeHour, setWakeHour] = useState(6);
  const [wakeMinute, setWakeMinute] = useState(30);

  // Totals calculated from deep, rem, light segments in proportion
  const totalSleepMins = sleepSegment.deepSleepMins + sleepSegment.remSleepMins + sleepSegment.lightSleepMins + sleepSegment.awakeMins;
  const totalSleepHrs = parseFloat((totalSleepMins / 60).toFixed(1));

  // Handle segment modifications (simulates real-time editing of sleep details)
  const adjustMins = (type: 'deep' | 'rem' | 'light' | 'awake', offset: number) => {
    if (type === 'deep') {
      const next = Math.max(0, sleepSegment.deepSleepMins + offset);
      onUpdateSleepSegment({ deepSleepMins: next });
    } else if (type === 'rem') {
      const next = Math.max(0, sleepSegment.remSleepMins + offset);
      onUpdateSleepSegment({ remSleepMins: next });
    } else if (type === 'light') {
      const next = Math.max(0, sleepSegment.lightSleepMins + offset);
      onUpdateSleepSegment({ lightSleepMins: next });
    } else if (type === 'awake') {
      const next = Math.max(0, sleepSegment.awakeMins + offset);
      onUpdateSleepSegment({ awakeMins: next });
    }

    // Recalculate sleep hours and quality dynamically
    const nextTotalHrs = parseFloat(((sleepSegment.deepSleepMins + sleepSegment.remSleepMins + sleepSegment.lightSleepMins + (type === 'awake' ? sleepSegment.awakeMins + offset : sleepSegment.awakeMins)) / 60).toFixed(1));
    const qualityFactor = Math.min(100, Math.round((sleepSegment.deepSleepMins * 1.5 + sleepSegment.remSleepMins * 1.2 + sleepSegment.lightSleepMins * 0.8) / 6.5));
    
    onUpdateBiometrics({
      sleepHours: nextTotalHrs,
      sleepQuality: qualityFactor
    });
  };

  // Circadian Cycle Bedtime calculation (sleep cycle is ~90 minutes)
  const calculateCircadianBedtime = () => {
    // calculate backward from wake hour/minute 5 cycles (7.5 hrs) or 6 cycles (9 hrs)
    let totalMinutesFromMidnight = wakeHour * 60 + wakeMinute;
    let bedtimeInMinutes = totalMinutesFromMidnight - 5 * 90; // 7.5 hrs
    
    if (bedtimeInMinutes < 0) {
      bedtimeInMinutes += 24 * 60; // wrap over midnight
    }

    const hr = Math.floor(bedtimeInMinutes / 60);
    const mn = bedtimeInMinutes % 60;
    const period = hr >= 12 ? '오후' : '오전';
    const displayHr = hr > 12 ? hr - 12 : hr === 0 ? 12 : hr;
    
    return `${period} ${displayHr}시 ${mn.toString().padStart(2, '0')}분`;
  };

  return (
    <div id="sleep-optimizing-section" className="space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          수면 아키텍처 분석 <Sparkles className="w-5 h-5 text-brand-tertiary animate-pulse" />
        </h2>
        <p className="text-sm text-[#bcc9cd]">
          글림프 순환 세척율과 주간 기억의 장기 강화를 유기적으로 증명합니다.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sleeping Dial & State Proportions */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="glass-panel p-5 rounded-2xl relative overflow-hidden">
            {/* Top glass edge glow */}
            <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-brand-tertiary/50 to-transparent" />
            
            <h3 className="text-xs text-brand-tertiary tracking-widest font-mono uppercase select-none mb-6">
              Sleep Quality Score • 수면 아키텍처 효율성
            </h3>

            <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-4">
              
              {/* Radial Dial score */}
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="absolute -rotate-90 transform" width="160" height="160">
                  <circle
                    className="text-white/5"
                    stroke="currentColor"
                    fill="transparent"
                    strokeWidth="10"
                    r="65"
                    cx="80"
                    cy="80"
                  />
                  <circle
                    style={{
                      strokeDasharray: `${2 * Math.PI * 65}`,
                      strokeDashoffset: `${2 * Math.PI * 65 * (1 - biometrics.sleepQuality / 100)}`,
                      transition: 'stroke-dashoffset 1s ease-out',
                    }}
                    stroke="url(#purpleGlowGrad)"
                    fill="transparent"
                    strokeWidth="10"
                    strokeLinecap="round"
                    r="65"
                    cx="80"
                    cy="80"
                  />
                  <defs>
                    <linearGradient id="purpleGlowGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#d0bcff" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                </svg>

                <div className="text-center">
                  <span className="text-4xl font-display font-extrabold text-white">
                    {biometrics.sleepQuality}
                  </span>
                  <span className="text-xs text-[#bcc9cd] font-mono block">점</span>
                </div>
              </div>

              {/* Proportional breakdown metrics explanation */}
              <div className="space-y-3 font-mono text-xs w-full sm:w-auto">
                <div className="flex items-center justify-between gap-6">
                  <span className="flex items-center gap-1.5 text-indigo-300">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    심층 수면 (Deep)
                  </span>
                  <span className="text-white font-bold">{sleepSegment.deepSleepMins}분</span>
                </div>
                
                <div className="flex items-center justify-between gap-6">
                  <span className="flex items-center gap-1.5 text-fuchsia-300">
                    <span className="w-2 h-2 rounded-full bg-fuchsia-500" />
                    렘 수면 (REM)
                  </span>
                  <span className="text-white font-bold">{sleepSegment.remSleepMins}분</span>
                </div>

                <div className="flex items-center justify-between gap-6">
                  <span className="flex items-center gap-1.5 text-purple-300">
                    <span className="w-2 h-2 rounded-full bg-purple-400" />
                    얕은 수면 (Light)
                  </span>
                  <span className="text-white font-bold">{sleepSegment.lightSleepMins}분</span>
                </div>

                <div className="flex items-center justify-between gap-6">
                  <span className="flex items-center gap-1.5 text-amber-300">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    각성 빈도 (Awake)
                  </span>
                  <span className="text-white font-bold">{sleepSegment.awakeMins}분</span>
                </div>
              </div>
            </div>

            {/* Horizontal Split Proportional Stack Bar */}
            <div className="mt-6">
              <h4 className="text-[10px] text-[#869397] font-mono uppercase tracking-widest select-none mb-2">
                Macro Sleep Segment Stack • 기저 매크로 타임라인 분배
              </h4>
              <div className="w-full h-4 bg-brand-bg/50 rounded-lg overflow-hidden flex">
                <div 
                  style={{ width: `${(sleepSegment.deepSleepMins / totalSleepMins) * 100}%` }} 
                  className="bg-indigo-600/80 transition-all" 
                  title="심층 서파" 
                />
                <div 
                  style={{ width: `${(sleepSegment.remSleepMins / totalSleepMins) * 100}%` }} 
                  className="bg-fuchsia-600/80 transition-all" 
                  title="역설 수면 렘" 
                />
                <div 
                  style={{ width: `${(sleepSegment.lightSleepMins / totalSleepMins) * 100}%` }} 
                  className="bg-purple-500/80 transition-all" 
                  title="동면 얕은잠" 
                />
                <div 
                  style={{ width: `${(sleepSegment.awakeMins / totalSleepMins) * 100}%` }} 
                  className="bg-amber-500/80 transition-all" 
                  title="각성 및 미세 각성" 
                />
              </div>
            </div>
          </div>

          {/* Micro calibration inputs for prototype interactions */}
          <div className="glass-panel p-5 rounded-2xl">
            <h3 className="text-xs text-[#869397] tracking-widest font-mono uppercase select-none mb-4">
              Micro Sleep Segment Calibrator • 수면 시나리오 변경 검증
            </h3>
            <p className="text-xs text-[#bcc9cd] mb-4 leading-normal">
              세부 수면 분배량을 수동 조절하여, 전반적인 수면 품질 평가지수의 즉각적인 생화학적 수식 변화를 시뮬레이션하십시오.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-xl flex flex-col justify-between h-20 text-center">
                <span className="text-[10px] font-mono text-indigo-300 font-bold">심층 Deep</span>
                <div className="flex items-center justify-around">
                  <button id="deep-mins-minus" onClick={() => adjustMins('deep', -15)} className="text-indigo-400 p-1 bg-white/5 rounded text-xs select-none cursor-pointer font-bold">-15</button>
                  <button id="deep-mins-plus" onClick={() => adjustMins('deep', 15)} className="text-indigo-400 p-1 bg-white/5 rounded text-xs select-none cursor-pointer font-bold">+15</button>
                </div>
              </div>
              
              <div className="p-3 bg-fuchsia-950/20 border border-fuchsia-500/20 rounded-xl flex flex-col justify-between h-20 text-center">
                <span className="text-[10px] font-mono text-fuchsia-300 font-bold">렘 REM</span>
                <div className="flex items-center justify-around">
                  <button id="rem-mins-minus" onClick={() => adjustMins('rem', -15)} className="text-fuchsia-400 p-1 bg-white/5 rounded text-xs select-none cursor-pointer font-bold">-15</button>
                  <button id="rem-mins-plus" onClick={() => adjustMins('rem', 15)} className="text-fuchsia-400 p-1 bg-white/5 rounded text-xs select-none cursor-pointer font-bold">+15</button>
                </div>
              </div>

              <div className="p-3 bg-purple-950/20 border border-purple-500/20 rounded-xl flex flex-col justify-between h-20 text-center">
                <span className="text-[10px] font-mono text-purple-300 font-bold">얕은 Light</span>
                <div className="flex items-center justify-around">
                  <button id="light-mins-minus" onClick={() => adjustMins('light', -15)} className="text-purple-400 p-1 bg-white/5 rounded text-xs select-none cursor-pointer font-bold">-15</button>
                  <button id="light-mins-plus" onClick={() => adjustMins('light', 15)} className="text-purple-400 p-1 bg-white/5 rounded text-xs select-none cursor-pointer font-bold">+15</button>
                </div>
              </div>

              <div className="p-3 bg-amber-950/20 border border-amber-500/20 rounded-xl flex flex-col justify-between h-20 text-center">
                <span className="text-[10px] font-mono text-amber-300 font-bold">깨어남 Awake</span>
                <div className="flex items-center justify-around">
                  <button id="awake-mins-minus" onClick={() => adjustMins('awake', -5)} className="text-amber-400 p-1 bg-white/5 rounded text-xs select-none cursor-pointer font-bold">-5</button>
                  <button id="awake-mins-plus" onClick={() => adjustMins('awake', 5)} className="text-amber-400 p-1 bg-white/5 rounded text-xs select-none cursor-pointer font-bold">+5</button>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Circadian Cycle Optimizer & Smart Alarms */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between min-h-[300px]">
            <div>
              <h3 className="text-xs text-brand-tertiary tracking-widest font-mono uppercase select-none mb-4">
                Circadian Synchronizer • 일주기 동기화 장치
              </h3>

              {/* Set wake time */}
              <div className="space-y-3">
                <p className="text-xs text-[#bcc9cd] leading-normal font-sans">
                  기상 희망 시간을 구성하십시오. 전정 자극 리듬에 따른 최적화된 수면 및 동화 작용 취침 예정 지수를 도출합니다.
                </p>

                <div className="flex items-center justify-start gap-3 py-2 bg-brand-bg/50 border border-white/5 rounded-xl px-4">
                  <Clock className="w-5 h-5 text-brand-tertiary" />
                  <div className="flex items-center gap-1 font-mono text-lg text-white font-bold">
                    <span>{wakeHour.toString().padStart(2, '0')}</span>
                    <span>:</span>
                    <span>{wakeMinute.toString().padStart(2, '0')}</span>
                    <span className="text-xs text-brand-tertiary ml-2">AM 기상</span>
                  </div>

                  <div className="flex gap-1 ml-auto">
                    <button
                      id="wake-hour-up"
                      onClick={() => setWakeHour(prev => (prev === 23 ? 0 : prev + 1))}
                      className="p-1.5 bg-white/5 hover:bg-white/10 text-white rounded text-xs cursor-pointer select-none font-bold"
                      title="시 증가"
                    >
                      H+
                    </button>
                    <button
                      id="wake-minute-up" 
                      onClick={() => setWakeMinute(prev => (prev >= 45 ? 0 : prev + 15))}
                      className="p-1.5 bg-white/5 hover:bg-white/10 text-white rounded text-xs cursor-pointer select-none font-bold"
                      title="분 증가 (15분간격)"
                    >
                      M+
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Generated Bedtime suggestions */}
            <div className="mt-4 p-4 bg-purple-900/10 border border-purple-500/20 rounded-xl text-xs space-y-2">
              <div className="flex items-center gap-2 text-brand-tertiary font-display font-medium">
                <Brain className="w-4 h-4" />
                일주기 추천 일체화 권장안
              </div>
              
              <div className="space-y-1.5 text-xs text-[#dae2fd]">
                <div className="flex items-center justify-between">
                  <span className="text-[#bcc9cd] font-sans">최상 적합 취침 시각 (5사이클):</span>
                  <span className="font-mono font-bold text-brand-tertiary">{calculateCircadianBedtime()}</span>
                </div>
                <p className="text-[10px] text-[#869397] font-sans leading-relaxed">
                  인장 강도가 높은 깊은 서파 수면 5주기(7시간 30분)를 확보하여, 신경계 시냅스 피로도를 완전히 소거합니다.
                </p>
              </div>
            </div>

            {/* Smart Alarm toggle trigger component */}
            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-brand-tertiary" />
                <span className="text-xs font-display font-medium text-white select-none">바이오-햅틱 지능형 진동 알람</span>
              </div>
              <button
                id="toggle-alarm-btn"
                onClick={() => setAlarmEnabled(!alarmEnabled)}
                className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                  alarmEnabled ? 'bg-brand-tertiary' : 'bg-white/10'
                }`}
              >
                <div
                  className={`bg-brand-bg w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    alarmEnabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Glympathetic Brain Recovery index metrics bar */}
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h3 className="text-xs text-brand-tertiary tracking-widest font-mono uppercase select-none flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Glymphatic Fluid Flux • 글림프 지표 안전성
            </h3>

            <div className="space-y-3 font-mono text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#bcc9cd]">신경 자원 전이율 (LTP):</span>
                  <span className="text-white font-bold">
                    {Math.min(100, Math.round(sleepSegment.remSleepMins * 0.7 + sleepSegment.deepSleepMins * 0.1))}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    style={{ width: `${Math.min(100, Math.round(sleepSegment.remSleepMins * 0.7 + sleepSegment.deepSleepMins * 0.1))}%` }} 
                    className="h-full bg-fuchsia-500 rounded-full" 
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#bcc9cd]">대사 노폐물 청소 효율 (Gly):</span>
                  <span className="text-white font-bold">
                    {Math.min(100, Math.round(sleepSegment.deepSleepMins * 0.85 - sleepSegment.awakeMins * 0.5))}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    style={{ width: `${Math.min(100, Math.round(sleepSegment.deepSleepMins * 0.85 - sleepSegment.awakeMins * 0.5))}%` }} 
                    className="h-full bg-indigo-500 rounded-full" 
                  />
                </div>
              </div>
            </div>
            
            <p className="text-[10px] text-[#869397] font-sans leading-normal">
              * LTP(장기강화율)는 단기기억의 대뇌 피질 전이를 증명하며, Gly(글림프 배출율)는 노폐물 아밀로이드 베타 플라크 축적의 억제를 정기적으로 대조합니다.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
