import React, { useState } from 'react';
import { BiometricStats } from '../types';
import { User, Shield, Target, Award, Save, Settings, Bell, Info, CheckCircle2, ChevronRight, VolumeX, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProfileProps {
  biometrics: BiometricStats;
  onUpdateBiometrics: (stats: Partial<BiometricStats>) => void;
  userEmail?: string;
  onOpenSettingsMenu: () => void;
  onOpenNotificationsMenu: () => void;
}

export default function Profile({ biometrics, onUpdateBiometrics, userEmail, onOpenSettingsMenu, onOpenNotificationsMenu }: ProfileProps) {
  // Local edit states
  const [formData, setFormData] = useState({
    bodyWeightKg: biometrics.bodyWeightKg,
    bodyHeightCm: biometrics.bodyHeightCm,
    ageYears: biometrics.ageYears,
    stepsGoal: biometrics.stepsGoal,
    caloriesGoal: biometrics.caloriesGoal,
    sleepGoal: biometrics.sleepGoal,
    hydrationGoal: biometrics.hydrationGoal,
    systolicBP: biometrics.systolicBP,
    diastolicBP: biometrics.diastolicBP,
  });

  const [savedSuccessAlert, setSavedSuccessAlert] = useState(false);

  const handleInputChange = (field: keyof typeof formData, value: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveBio = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateBiometrics({
      ...formData
    });
    setSavedSuccessAlert(true);
    setTimeout(() => {
      setSavedSuccessAlert(false);
    }, 3000);
  };

  // Badge list with unlock states
  const badges = [
    {
      id: 'cardio',
      icon: '⚡',
      title: 'Zone 5 개척자',
      desc: '심박수 Peak 175bpm 이상 도달 완료.',
      unlocked: biometrics.maxHeartRate >= 175
    },
    {
      id: 'steps',
      icon: '🏔️',
      title: '산소 도보 극대화',
      desc: '단일 세션 10,000 걸음 이상 목표 성취.',
      unlocked: biometrics.stepsCount >= 10000
    },
    {
      id: 'hydration',
      icon: '💧',
      title: '혈장 촉진 항상성',
      desc: '일일 물 흡수 전해질 지수 2,000ml 돌파.',
      unlocked: biometrics.hydrationMl >= 2000
    },
    {
      id: 'sleep',
      icon: '🌌',
      title: '심층 델타 마스터',
      desc: '동화 아키텍처 수면 품질 지수 90점 돌파.',
      unlocked: biometrics.sleepQuality >= 90
    }
  ];

  return (
    <div id="profile-management-screen" className="space-y-6">
      
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">동화 프로필 & 세팅</h2>
          <p className="text-sm text-[#bcc9cd]">
            골격 매개변수와 유전적 칼로리 목표치를 상시 교정합니다.
          </p>
        </div>
      </div>

      <AnimatePresence>
        {savedSuccessAlert && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-4 bg-brand-primary/10 border border-brand-primary/30 rounded-xl text-[#dae2fd] text-xs flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-primary" />
              <span>생체 측정 목표와 신체 매개변수 데이터가 중앙 클라우드 원격지에 정상 저장되었습니다.</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Avatar, membership tier, Achievements Cabinet */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel p-6 rounded-2xl flex flex-col items-center text-center relative overflow-hidden">
            {/* Visual background grid effect */}
            <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-brand-primary/10 to-transparent" />
            
            {/* Holographic Avatar outline */}
            <div className="relative w-24 h-24 rounded-full p-[3px] bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-tertiary shadow-xl card-glow mb-4 mt-2">
              <div className="w-full h-full rounded-full bg-brand-bg flex items-center justify-center overflow-hidden">
                <User className="w-12 h-12 text-brand-primary" />
              </div>
              <div className="absolute bottom-0 right-0 p-1.5 bg-brand-primary text-brand-bg rounded-full border border-brand-bg">
                <Shield className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="font-display font-medium text-lg text-white">성필 (Seongpil)</h3>
              <p className="text-xs text-brand-primary font-mono select-all">
                {userEmail || 'seongpil1000@gmail.com'}
              </p>
              <span className="inline-block mt-2 px-3 py-0.5 bg-brand-primary/10 border border-brand-primary/20 rounded-full text-[10px] font-mono tracking-widest text-brand-primary select-none uppercase">
                Active Member • Kinetic Advanced Tier
              </span>
            </div>

            <div className="w-full mt-6 pt-4 border-t border-white/5 grid grid-cols-3 gap-3 font-mono text-center">
              <div>
                <div className="text-[10px] text-[#bcc9cd]">AGE</div>
                <div className="text-base font-bold text-white mt-1">{biometrics.ageYears}세</div>
              </div>
              <div>
                <div className="text-[10px] text-[#bcc9cd]">HEIGHT</div>
                <div className="text-base font-bold text-white mt-1">{biometrics.bodyHeightCm}cm</div>
              </div>
              <div>
                <div className="text-[10px] text-[#bcc9cd]">WEIGHT</div>
                <div className="text-base font-bold text-white mt-1">{biometrics.bodyWeightKg}kg</div>
              </div>
            </div>
          </div>

          {/* Achievements badge showcase cabinet */}
          <div className="glass-panel p-5 rounded-2xl">
            <h3 className="text-xs text-brand-secondary tracking-widest font-mono uppercase select-none mb-4 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-brand-primary" /> Achievements • 획득 생체 업적
            </h3>

            <div className="space-y-3">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className={`p-3 rounded-xl border flex items-center gap-3 transition-colors ${
                    b.unlocked 
                      ? 'bg-brand-bg/40 border-brand-primary/20' 
                      : 'bg-brand-bg/10 border-white/5 opacity-50'
                  }`}
                >
                  <span className="text-2xl">{b.icon}</span>
                  <div>
                    <h4 className="font-display font-bold text-xs text-white">
                      {b.title}
                    </h4>
                    <p className="text-[11px] text-[#bcc9cd] mt-0.5">
                      {b.desc}
                    </p>
                  </div>
                  {b.unlocked && (
                    <span className="ml-auto px-2 py-0.5 bg-brand-primary/20 text-[9px] font-mono font-bold text-brand-primary rounded">
                      SECURED
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Editable Parameter Fields and high-tech inputs */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSaveBio} className="glass-panel p-6 rounded-2xl h-full flex flex-col justify-between">
            <div className="space-y-6">
              
              {/* Biological skeletal parameters */}
              <div>
                <h3 className="text-xs text-brand-primary tracking-widest font-mono uppercase select-none mb-3 flex items-center gap-2">
                  <User className="w-4 h-4" /> Physical Biometrics • 신체 유전 매개변수
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#bcc9cd] mb-1.5 select-none text-left">
                      체중 (kg)
                    </label>
                    <input
                      id="edit-weight-input"
                      type="number"
                      step="0.1"
                      min="30"
                      max="250"
                      value={formData.bodyWeightKg}
                      onChange={(e) => handleInputChange('bodyWeightKg', parseFloat(e.target.value) || 72)}
                      className="w-full bg-brand-bg/60 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-primary transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#bcc9cd] mb-1.5 select-none text-left">
                      신장 (cm)
                    </label>
                    <input
                      id="edit-height-input"
                      type="number"
                      min="100"
                      max="250"
                      value={formData.bodyHeightCm}
                      onChange={(e) => handleInputChange('bodyHeightCm', parseInt(e.target.value) || 175)}
                      className="w-full bg-brand-bg/60 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-primary transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#bcc9cd] mb-1.5 select-none text-left">
                      나이 (세)
                    </label>
                    <input
                      id="edit-age-input"
                      type="number"
                      min="1"
                      max="120"
                      value={formData.ageYears}
                      onChange={(e) => handleInputChange('ageYears', parseInt(e.target.value) || 28)}
                      className="w-full bg-brand-bg/60 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-primary transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Cardiovascular Parameters setting */}
              <div>
                <h3 className="text-xs text-rose-400 tracking-widest font-mono uppercase select-none mb-3 flex items-center gap-2">
                  🩸 Cardiovascular Pressure • 동맥 혈압 모사
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#bcc9cd] mb-1.5 select-none text-left">
                      수축기 최고압 (Systolic BP) - mmHg
                    </label>
                    <input
                      id="edit-systolic-bp-input"
                      type="number"
                      min="80"
                      max="200"
                      value={formData.systolicBP}
                      onChange={(e) => handleInputChange('systolicBP', parseInt(e.target.value) || 120)}
                      className="w-full bg-brand-bg/60 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-primary transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#bcc9cd] mb-1.5 select-none text-left">
                      이완기 최저압 (Diastolic BP) - mmHg
                    </label>
                    <input
                      id="edit-diastolic-bp-input"
                      type="number"
                      min="40"
                      max="120"
                      value={formData.diastolicBP}
                      onChange={(e) => handleInputChange('diastolicBP', parseInt(e.target.value) || 80)}
                      className="w-full bg-brand-bg/60 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-primary transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Target Goal parameters */}
              <div>
                <h3 className="text-xs text-brand-secondary tracking-widest font-mono uppercase select-none mb-3 flex items-center gap-2">
                  <Target className="w-4 h-4" /> Global Fitness Goals • 핵심 동화 목표
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#bcc9cd] mb-1.5 select-none text-left">
                      일일 걸음 목표치 (보)
                    </label>
                    <input
                      id="edit-steps-goal-input"
                      type="number"
                      min="1000"
                      max="50000"
                      step="500"
                      value={formData.stepsGoal}
                      onChange={(e) => handleInputChange('stepsGoal', parseInt(e.target.value) || 10000)}
                      className="w-full bg-brand-bg/60 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-primary transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#bcc9cd] mb-1.5 select-none text-left">
                      일일 소모 대사량 목표 (kcal)
                    </label>
                    <input
                      id="edit-calories-goal-input"
                      type="number"
                      min="500"
                      max="10000"
                      step="100"
                      value={formData.caloriesGoal}
                      onChange={(e) => handleInputChange('caloriesGoal', parseInt(e.target.value) || 2000)}
                      className="w-full bg-brand-bg/60 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-primary transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#bcc9cd] mb-1.5 select-none text-left">
                      일기 최적 수면 주기 (시간)
                    </label>
                    <input
                      id="edit-sleep-goal-input"
                      type="number"
                      min="4"
                      max="14"
                      step="0.5"
                      value={formData.sleepGoal}
                      onChange={(e) => handleInputChange('sleepGoal', parseFloat(e.target.value) || 8)}
                      className="w-full bg-brand-bg/60 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-primary transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#bcc9cd] mb-1.5 select-none text-left">
                      하루 수분 섭취 목표 (ml)
                    </label>
                    <input
                      id="edit-hydration-goal-input"
                      type="number"
                      min="500"
                      max="10000"
                      step="250"
                      value={formData.hydrationGoal}
                      onChange={(e) => handleInputChange('hydrationGoal', parseInt(e.target.value) || 2000)}
                      className="w-full bg-brand-bg/60 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-primary transition-colors"
                    />
                  </div>
                </div>
              </div>

            </div>

            <div className="mt-8 pt-4 border-t border-white/5 flex gap-3 h-10 select-none">
              <button
                id="profile-save-btn"
                type="submit"
                className="flex-1 py-2 bg-brand-primary text-brand-bg hover:opacity-95 font-display font-medium text-xs rounded-lg transition-all glow-btn flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" /> 생체 매개변수 저장 및 갱신
              </button>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
}
