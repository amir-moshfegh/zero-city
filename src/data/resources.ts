import type { ResourceKey } from '../types'

export interface ResourceMeta {
  key: ResourceKey
  label: string
  icon: string
  color: string
  invert?: boolean // true = lower is better (pollution)
  suffix?: string
}

export const RESOURCE_META: ResourceMeta[] = [
  { key: 'energy', label: 'برق', icon: 'Zap', color: '#54E6D0', suffix: '٪' },
  { key: 'food', label: 'غذا', icon: 'Apple', color: '#7BD88F', suffix: '٪' },
  { key: 'water', label: 'آب', icon: 'Droplets', color: '#6EC6F2', suffix: '٪' },
  { key: 'health', label: 'سلامت', icon: 'HeartPulse', color: '#F28B9B', suffix: '٪' },
  { key: 'money', label: 'منابع مالی', icon: 'Coins', color: '#EFB85E', suffix: ' واحد' },
  { key: 'pollution', label: 'آلودگی', icon: 'CloudFog', color: '#B08968', suffix: '٪', invert: true },
  { key: 'trust', label: 'اعتماد مردم', icon: 'Users', color: '#A78BFA', suffix: '٪' },
  { key: 'security', label: 'امنیت', icon: 'Shield', color: '#5FA8F5', suffix: '٪' },
]

export const INITIAL_RESOURCES = {
  energy: 18,
  food: 32,
  water: 45,
  health: 41,
  money: 3500,
  pollution: 80,
  trust: 50,
  security: 55,
}

export type { ResourceKey }
