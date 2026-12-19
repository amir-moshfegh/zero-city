export interface AchievementContext {
  completedCount: number
  perfectCount: number
  buildingsCount: number
  trust: number
  pollution: number
  money: number
  langXp: number
  wordsCount: number
  energy: number
}

export interface AchievementDef {
  id: string
  title: string
  description: string
  icon: string
  target: number
  progress: (ctx: AchievementContext) => number
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-mission',
    title: 'اولین گام',
    description: 'اولین مأموریت خود را تکمیل کنید.',
    icon: 'Flag',
    target: 1,
    progress: (c) => c.completedCount,
  },
  {
    id: 'power-save',
    title: 'نجات‌دهنده نیروگاه',
    description: 'مأموریت «نجات نیروگاه» را با موفقیت پایان دهید.',
    icon: 'Zap',
    target: 100,
    progress: (c) => (c.energy >= 40 ? 100 : Math.round((c.energy / 40) * 100)),
  },
  {
    id: 'builder',
    title: 'معمار آینده',
    description: 'اولین ساختمان خود را در شهر بسازید.',
    icon: 'Building2',
    target: 1,
    progress: (c) => c.buildingsCount,
  },
  {
    id: 'lang-a2',
    title: 'سطح A2',
    description: 'به سطح متوسط مقدماتی زبان انگلیسی برسید.',
    icon: 'Languages',
    target: 80,
    progress: (c) => c.langXp,
  },
  {
    id: 'trust-80',
    title: 'جلب اعتماد مردم',
    description: 'سطح اعتماد شهروندان را به ۸۰٪ برسانید.',
    icon: 'Users',
    target: 80,
    progress: (c) => c.trust,
  },
  {
    id: 'eco',
    title: 'شهر سبز',
    description: 'آلودگی شهر را به ۴۰٪ یا کمتر برسانید.',
    icon: 'Leaf',
    target: 100,
    progress: (c) => (c.pollution <= 40 ? 100 : Math.max(0, Math.round(((80 - c.pollution) / 40) * 100))),
  },
  {
    id: 'perfect',
    title: 'بی‌نقص',
    description: 'یک مأموریت را بدون هیچ اشتباه زبانی تکمیل کنید.',
    icon: 'Gem',
    target: 1,
    progress: (c) => c.perfectCount,
  },
  {
    id: 'half-missions',
    title: 'فرمانده باتجربه',
    description: 'سه مأموریت را تکمیل کنید.',
    icon: 'Medal',
    target: 3,
    progress: (c) => c.completedCount,
  },
  {
    id: 'rich',
    title: 'خزانه‌دار شهر',
    description: 'ذخیره مالی شهر را به ۶۰۰۰ واحد برسانید.',
    icon: 'Vault',
    target: 6000,
    progress: (c) => c.money,
  },
  {
    id: 'words-20',
    title: 'گنجینه واژگان',
    description: '۲۰ لغت انگلیسی را یاد بگیرید.',
    icon: 'BookOpen',
    target: 20,
    progress: (c) => c.wordsCount,
  },
]
