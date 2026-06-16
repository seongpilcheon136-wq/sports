import React, { useState, useEffect, useRef } from 'react';
import { BiometricStats, WorkoutRecord } from '../types';
import { Play, Pause, Square, Flame, Heart, Sparkles, Plus, Calendar, Dumbbell, History, Trash2 } from 'lucide-react';

interface ActivityProps {
  biometrics: BiometricStats;
  workouts: WorkoutRecord[];
  onAddWorkout: (workout: WorkoutRecord) => void;
  onRemoveWorkout: (id: string) => void;
  onUpdateBiometrics: (stats: Partial<BiometricStats>) => void;
}

export default function Activity({ biometrics, workouts, onAddWorkout, onRemoveWorkout, onUpdateBiometrics }: ActivityProps) {
  // Manual Workout Logger Form
  const [workoutType, setWorkoutType] = useState<WorkoutRecord['type']>('Running');
  const [duration, setDuration] = useState(30);
  const [avgHr, setAvgHr] = useState(135);

  // Live Workout Session simulator
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [isLivePaused, setIsLivePaused] = useState(false);
  const [liveDuration, setLiveDuration] = useState(0);
  const [liveCalories, setLiveCalories] = useState(0);
  const [liveHeartRate, setLiveHeartRate] = useState(72);
  const [liveWorkoutType, setLiveWorkoutType] = useState<WorkoutRecord['type']>('Running');
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Simulation parameters depending on workout types
  const getWorkoutCoefficients = (type: WorkoutRecord['type']) => {
    switch (type) {
      case 'Running': return { calPerMin: 11.5, targetHr: 155 };
      case 'Cycling': return { calPerMin: 9.2, targetHr: 142 };
      case 'Strength': return { calPerMin: 6.8, targetHr: 130 };
      case 'Yoga': return { calPerMin: 4.2, targetHr: 108 };
      case 'Swimming': return { calPerMin: 10.5, targetHr: 148 };
    }
  };

  // Run the real-time simulation interval
  useEffect(() => {
    if (isLiveActive && !isLivePaused) {
      timerRef.current = setInterval(() => {
        setLiveDuration(prev => prev + 1);
        
        const coef = getWorkoutCoefficients(liveWorkoutType);
        
        // Calories accumulation
        setLiveCalories(prev => prev + parseFloat((coef.calPerMin / 60).toFixed(2)));
        
        // Heart rate fluctuation towards target Hr
        setLiveHeartRate(prev => {
          const diff = coef.targetHr - prev;
          const shift = diff > 0 ? Math.random() * 3 : (Math.random() * 2) - 1.5;
          const nextHr = prev + shift;
          return Math.round(nextHr);
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isLiveActive, isLivePaused, liveWorkoutType]);

  // Sync simulated heart rate to general biometrics during live workout
  useEffect(() => {
    if (isLiveActive && !isLivePaused) {
      onUpdateBiometrics({ currentHeartRate: liveHeartRate });
    }
  }, [liveHeartRate, isLiveActive, isLivePaused]);

  // Start Live Workout
  const handleStartLive = (type: WorkoutRecord['type']) => {
    setLiveWorkoutType(type);
    setIsLiveActive(true);
    setIsLivePaused(false);
    setLiveDuration(0);
    setLiveCalories(0);
    setLiveHeartRate(78);
  };

  // Stop & Save Live Workout
  const handleStopLiveAndSave = () => {
    if (liveDuration < 5) {
      // Too short to log
      setIsLiveActive(false);
      return;
    }

    const durationMinutes = Math.round(liveDuration / 60) || 1;
    const finalCalories = Math.round(liveCalories);
    
    const record: WorkoutRecord = {
      id: Math.random().toString(36).substring(7),
      type: liveWorkoutType,
      durationMins: durationMinutes,
      calories: finalCalories,
      avgHr: liveHeartRate,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    };

    onAddWorkout(record);

    // Update daily figures
    onUpdateBiometrics({
      caloriesBurned: biometrics.caloriesBurned + finalCalories,
      activeMinutes: biometrics.activeMinutes + durationMinutes,
      maxHeartRate: Math.max(biometrics.maxHeartRate, liveHeartRate)
    });

    setIsLiveActive(false);
  };

  // Submit manual log
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const estCalories = Math.round(duration * getWorkoutCoefficients(workoutType).calPerMin);
    
    const record: WorkoutRecord = {
      id: Math.random().toString(36).substring(7),
      type: workoutType,
      durationMins: duration,
      calories: estCalories,
      avgHr: avgHr,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    };

    onAddWorkout(record);

    // Update cumulative metrics
    onUpdateBiometrics({
      caloriesBurned: biometrics.caloriesBurned + estCalories,
      activeMinutes: biometrics.activeMinutes + duration,
      maxHeartRate: Math.max(biometrics.maxHeartRate, avgHr)
    });
  };

  // Format active stopwatch time (MM:SS)
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Generate SVG points based on today's workouts output trends
  // Let's create a beautiful Area Chart showing cumulative minutes logged over the week
  const weekdaysChartData = [
    { day: '월', minutes: 25 },
    { day: '화', minutes: 40 },
    { day: '수', minutes: 15 },
    { day: '목', minutes: biometrics.activeMinutes }, // Active dynamic binding!
    { day: '금', minutes: 30 },
    { day: '토', minutes: 55 },
    { day: '일', minutes: 20 },
  ];

  // SVG Chart Dimensions
  const width = 450;
  const height = 150;
  const padding = 25;

  const maxVal = Math.max(...weekdaysChartData.map(d => d.minutes), 60);
  const points = weekdaysChartData.map((d, i) => {
    const x = padding + (i * (width - padding * 2)) / (weekdaysChartData.length - 1);
    const y = height - padding - (d.minutes / maxVal) * (height - padding * 2);
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = linePath ? `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z` : '';

  return (
    <div id="activity-tracking-section" className="space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          운동 갱신 & 카디오 스펙트럼 <Sparkles className="w-5 h-5 text-brand-primary animate-pulse" />
        </h2>
        <p className="text-sm text-[#bcc9cd]">
          실시간 신체 활성 세션을 측정하고 교감신경 임계점을 관찰합니다.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Column 1: Live Simulation Workout (stops watch, real-time pulse) */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="glass-panel p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[350px]">
            {/* Top glass edge glow */}
            <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-brand-primary/50 to-transparent" />
            
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs text-brand-primary tracking-widest font-mono uppercase select-none">
                Live Session Simulator • 실시간 심폐 훈련
              </h3>
              {isLiveActive && (
                <span className="px-3 py-0.5 bg-brand-primary/20 border border-brand-primary/30 text-brand-primary rounded-full text-xs font-mono animate-pulse">
                  {liveWorkoutType} RECORDING
                </span>
              )}
            </div>

            {/* Simulated Live Interface */}
            {isLiveActive ? (
              <div className="text-center py-4 space-y-5">
                {/* Timer Clock */}
                <div className="space-y-1">
                  <span className="text-6xl font-mono font-extrabold text-white tracking-widest">
                    {formatTime(liveDuration)}
                  </span>
                  <div className="text-xs text-brand-primary font-mono select-none">DURATION ACTIVATED</div>
                </div>

                {/* Simulated Stats metrics */}
                <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
                  <div className="p-3 bg-brand-bg/40 border border-white/5 rounded-xl flex flex-col items-center">
                    <Flame className="w-5 h-5 text-pink-400 mb-1 animate-bounce" />
                    <span className="text-2xl font-display font-bold text-white">
                      {Math.round(liveCalories)}
                    </span>
                    <span className="text-[10px] font-mono text-[#869397]">KCAL BURNED</span>
                  </div>

                  <div className="p-3 bg-brand-bg/40 border border-white/5 rounded-xl flex flex-col items-center">
                    <Heart className="w-5 h-5 text-rose-400 mb-1 animate-pulse" />
                    <span className="text-2xl font-display font-bold text-rose-300">
                      {liveHeartRate}
                    </span>
                    <span className="text-[10px] font-mono text-[#869397]">CURRENT HR</span>
                  </div>
                </div>

                {/* Control buttons */}
                <div className="flex items-center justify-center gap-4">
                  <button
                    id="pause-live-workout-btn"
                    onClick={() => setIsLivePaused(!isLivePaused)}
                    className="p-3 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-300 rounded-full cursor-pointer"
                  >
                    {isLivePaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                  </button>
                  <button
                    id="stop-live-workout-btn"
                    onClick={handleStopLiveAndSave}
                    className="p-4 bg-red-600 hover:bg-red-700 text-white rounded-full cursor-pointer ring-4 ring-red-600/20 shadow-lg glow-btn"
                  >
                    <Square className="w-6 h-6 fill-current" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center bg-brand-bg/20 rounded-xl border border-white/5 p-4">
                <Dumbbell className="w-12 h-12 text-[#869397]/40 mb-3" />
                <h4 className="font-display font-semibold text-white mb-1">세션 인터렉티브 훈련 개시</h4>
                <p className="text-xs text-[#bcc9cd] max-w-sm mb-6">
                  수동으로 지표 기록을 제출하거나, 아래의 실시간 생체 시뮬레이터 옵션 중 하나를 가동해보세요.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 w-full max-w-md">
                  {(['Running', 'Cycling', 'Strength', 'Yoga', 'Swimming'] as WorkoutRecord['type'][]).map(type => (
                    <button
                      key={type}
                      id={`start-type-${type}-btn`}
                      onClick={() => handleStartLive(type)}
                      className="px-3 py-2 bg-brand-primary/10 hover:bg-brand-primary/20 border border-brand-primary/20 text-brand-primary font-mono text-xs font-semibold rounded-lg transition-all cursor-pointer"
                    >
                      🚀 {type === 'Strength' ? '웨이트' : type === 'Yoga' ? '요가' : type === 'Running' ? '러닝' : type === 'Cycling' ? '사이클' : '수영'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between font-mono text-[10px] text-[#869397]">
              <span>자율교감신경 가중치 공식:</span>
              <span>LSD / VO2MAX SPECTRUM</span>
            </div>
          </div>

          {/* SVG Custom Area Chart */}
          <div className="glass-panel p-5 rounded-2xl">
            <h3 className="text-xs text-brand-secondary tracking-widest font-mono uppercase select-none mb-4">
              Weekly Cardiovascular Loads • 주간 심폐 부하량 (분)
            </h3>

            <div className="w-full relative py-2">
              <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`}>
                {/* Horizontal grid lines */}
                {[0, 0.5, 1].map((ratio, index) => {
                  const y = padding + ratio * (height - padding * 2);
                  return (
                    <line
                      key={index}
                      x1={padding}
                      y1={y}
                      x2={width - padding}
                      y2={y}
                      stroke="rgba(255, 255, 255, 0.05)"
                      strokeWidth="1"
                      strokeDasharray="4"
                    />
                  );
                })}

                {/* Area Gradient fill */}
                <defs>
                  <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.30" />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.00" />
                  </linearGradient>
                </defs>
                <path d={areaPath} fill="url(#chartGlow)" />

                {/* Trend line */}
                <path d={linePath} fill="none" stroke="#4cd7f6" strokeWidth="2.5" />

                {/* Dots on points */}
                {points.map((p, i) => (
                  <g key={i} className="group cursor-pointer">
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="4"
                      className="fill-brand-bg stroke-brand-primary stroke-2"
                    />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="8"
                      className="fill-brand-primary opacity-0 hover:opacity-20 transition-opacity"
                    />
                    <text
                      x={p.x}
                      y={p.y - 10}
                      textAnchor="middle"
                      className="font-mono text-[9px] fill-brand-primary font-bold hidden group-hover:block"
                    >
                      {p.minutes}분
                    </text>
                  </g>
                ))}

                {/* X labels */}
                {points.map((p, i) => (
                  <text
                    key={i}
                    x={p.x}
                    y={height - 5}
                    textAnchor="middle"
                    className="font-display text-[10px] fill-[#869397] font-medium"
                  >
                    {p.day}
                  </text>
                ))}
              </svg>
            </div>
          </div>

        </div>

        {/* Column 2: Manual workout adder + Historic lists */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Form */}
          <div className="glass-panel p-5 rounded-2xl">
            <h3 className="text-xs text-brand-primary tracking-widest font-mono uppercase select-none mb-4">
              Log Custom Workout • 수동 운동 기입
            </h3>

            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#bcc9cd] mb-1.5 uppercase select-none">
                  훈련 카테고리
                </label>
                <select
                  id="form-workout-type"
                  value={workoutType}
                  onChange={(e) => setWorkoutType(e.target.value as WorkoutRecord['type'])}
                  className="w-full bg-brand-bg/60 border border-white/10 rounded-lg py-2 px-3 text-xs font-medium text-white focus:outline-none focus:border-brand-primary transition-colors cursor-pointer"
                >
                  <option value="Running">🏃 러닝 (아웃도어)</option>
                  <option value="Cycling">🚴 사이클 (유산소)</option>
                  <option value="Strength">🏋️ 웨이트 트레이닝 (동화)</option>
                  <option value="Yoga">🧘 코어/요가 (부교감)</option>
                  <option value="Swimming">🏊 실내 수영 (전신)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-[#bcc9cd] mb-1.5 uppercase select-none">
                    수행 시간 (분)
                  </label>
                  <input
                    id="form-workout-duration"
                    type="number"
                    min="1"
                    max="300"
                    value={duration}
                    onChange={(e) => setDuration(parseInt(e.target.value) || 30)}
                    className="w-full bg-brand-bg/60 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-primary transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-[#bcc9cd] mb-1.5 uppercase select-none">
                    평균 심박 (BPM)
                  </label>
                  <input
                    id="form-workout-avghr"
                    type="number"
                    min="40"
                    max="220"
                    value={avgHr}
                    onChange={(e) => setAvgHr(parseInt(e.target.value) || 120)}
                    className="w-full bg-brand-bg/60 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-primary transition-colors"
                  />
                </div>
              </div>

              <button
                id="log-workout-submit-btn"
                type="submit"
                className="w-full py-2 bg-brand-primary text-brand-bg hover:opacity-95 font-display font-medium text-xs rounded-lg transition-all glow-btn flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> 운동 지표 등록
              </button>
            </form>
          </div>

          {/* History */}
          <div className="glass-panel p-5 rounded-2xl flex flex-col min-h-[295px]">
            <h3 className="text-xs text-[#869397] tracking-widest font-mono uppercase select-none mb-3 flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" /> Recent Sessions Logs • 오늘 기록 리스트
            </h3>

            <div className="flex-1 overflow-y-auto max-h-[280px] space-y-2 pr-1 no-scrollbar">
              {workouts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center py-12 text-center">
                  <p className="text-xs text-[#869397] font-mono">가동된 세션 데이터 파일이 비어 있습니다.</p>
                </div>
              ) : (
                [...workouts].reverse().map((w) => (
                  <div
                    key={w.id}
                    className="p-3 bg-brand-bg/40 border border-white/5 rounded-xl flex items-center justify-between gap-3 text-xs relative"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-base">
                        {w.type === 'Running' ? '🏃' : w.type === 'Cycling' ? '🚴' : w.type === 'Strength' ? '🏋️' : w.type === 'Yoga' ? '🧘' : '🏊'}
                      </div>
                      <div>
                        <div className="font-display font-semibold text-white">
                          {w.type === 'Strength' ? '웨이트 트레이닝' : w.type === 'Yoga' ? '코어 요가' : w.type === 'Running' ? '심폐 야외 러닝' : w.type === 'Cycling' ? '사이클 트랙' : '전신 수영'}
                        </div>
                        <div className="text-[10px] text-[#bcc9cd] font-mono">
                          {w.timestamp} • {w.durationMins}분 활동
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-mono text-xs font-bold text-brand-primary">
                          {w.calories} kcal
                        </div>
                        <div className="text-[9px] text-[#869397] font-mono flex items-center gap-0.5 justify-end">
                          <Heart className="w-2.5 h-2.5 text-rose-400" /> {w.avgHr} bpm
                        </div>
                      </div>

                      <button
                        id={`delete-workout-${w.id}-btn`}
                        onClick={() => onRemoveWorkout(w.id)}
                        className="p-1 hover:text-red-400 text-gray-500 transition-colors cursor-pointer"
                        title="로그 지우기"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
