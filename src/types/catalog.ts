export type CabinetCategory = 'base' | 'wall' | 'tall' | 'island' | 'specialty';
export type CabinetStyle = 'shaker' | 'flat_panel' | 'raised_panel' | 'beadboard' | 'glass_front';

export interface CabinetItem {
  id: string;
  sku: string;
  name: string;
  category: CabinetCategory;
  style: CabinetStyle | null;
  material: string | null;
  width_in: number | null;
  height_in: number | null;
  depth_in: number | null;
  unit_price: number;
  is_active: boolean;
  description: string | null;
  image_url: string | null;
  created_at: string;
}

export const CABINET_CATEGORY_LABELS: Record<CabinetCategory, string> = {
  base: 'Base Cabinets',
  wall: 'Wall Cabinets',
  tall: 'Tall / Pantry',
  island: 'Island',
  specialty: 'Specialty',
};
