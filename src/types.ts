export interface BiometricStats {
  stepsCount: number;
  stepsGoal: number;
  caloriesBurned: number;
  caloriesGoal: number;
  activeMinutes: number;
  activeMinutesGoal: number;
  currentHeartRate: number;
  restingHeartRate: number;
  maxHeartRate: number;
  sleepHours: number;
  sleepGoal: number;
  sleepQuality: number; // 0-100
  hydrationMl: number;
  hydrationGoal: number;
  systolicBP: number;
  diastolicBP: number;
  bodyWeightKg: number;
  bodyHeightCm: number;
  ageYears: number;
}

export interface WorkoutRecord {
  id: string;
  type: 'Running' | 'Cycling' | 'Strength' | 'Yoga' | 'Swimming';
  durationMins: number;
  calories: number;
  avgHr: number;
  timestamp: string;
}

export interface SleepSegment {
  deepSleepMins: number;
  remSleepMins: number;
  lightSleepMins: number;
  awakeMins: number;
  timestamp: string;
}

export interface DailyInsight {
  title: string;
  category: 'activity' | 'cardiac' | 'sleep' | 'hydration';
  message: string;
  recommendation: string;
  severity: 'good' | 'info' | 'warning';
}
