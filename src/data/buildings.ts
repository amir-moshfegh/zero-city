import type { Building } from '../types'

export const SEED_BUILDINGS: Building[] = [
  { id: 'b1', name: 'نیروگاه مرکزی', category: 'انرژی', level: 1, active: false, condition: 22, capacity: 60, upkeep: 40, cost: 2500, districtId: 'power-plant', createdAt: 0 },
  { id: 'b2', name: 'بیمارستان شمال', category: 'بهداشت', level: 2, active: true, condition: 68, capacity: 200, upkeep: 60, cost: 2200, districtId: 'hospital', createdAt: 0 },
  { id: 'b3', name: 'مزرعه غرب', category: 'غذا', level: 1, active: true, condition: 55, capacity: 120, upkeep: 25, cost: 1400, districtId: 'farm', createdAt: 0 },
  { id: 'b4', name: 'برج مسکونی آلفا', category: 'مسکونی', level: 3, active: true, condition: 80, capacity: 480, upkeep: 30, cost: 3000, districtId: 'residential', createdAt: 0 },
  { id: 'b5', name: 'کارخانه بازیافت', category: 'صنعت', level: 1, active: false, condition: 35, capacity: 90, upkeep: 35, cost: 1800, districtId: 'factory', createdAt: 0 },
  { id: 'b6', name: 'پژوهشگاه علوم', category: 'تحقیقات', level: 1, active: true, condition: 74, capacity: 40, upkeep: 20, cost: 1600, districtId: 'research', createdAt: 0 },
  { id: 'b7', name: 'ایستگاه حمل‌ونقل مرکزی', category: 'زیرساخت', level: 2, active: true, condition: 62, capacity: 800, upkeep: 28, cost: 1900, districtId: 'transit', createdAt: 0 },
  { id: 'b8', name: 'پاسگاه امنیت شرق', category: 'امنیت', level: 1, active: true, condition: 70, capacity: 60, upkeep: 18, cost: 1200, districtId: 'security', createdAt: 0 },
]

export const BUILDING_CATEGORY_EFFECTS: Record<string, Partial<import('../types').Resources>> = {
  'انرژی': { energy: 10 },
  'بهداشت': { health: 10 },
  'غذا': { food: 10 },
  'مسکونی': { trust: 4 },
  'صنعت': { money: 150, pollution: 3 },
  'تحقیقات': { trust: 2 },
  'امنیت': { security: 8 },
  'زیرساخت': { trust: 3, security: 2 },
}
