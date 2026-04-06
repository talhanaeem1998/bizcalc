// Simple client-side store for deal data using localStorage
// Will be replaced with Supabase when auth is added

export interface SavedDeal {
  id: string;
  name: string;
  createdAt: string;
  financials: Record<string, number | string | boolean>;
  dealInputs: Record<string, number>;
}

const STORAGE_KEY = "dealscout_deals";

export function getSavedDeals(): SavedDeal[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveDeal(deal: SavedDeal): void {
  const deals = getSavedDeals();
  const existingIndex = deals.findIndex((d) => d.id === deal.id);
  if (existingIndex >= 0) {
    deals[existingIndex] = deal;
  } else {
    deals.push(deal);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(deals));
}

export function deleteDeal(id: string): void {
  const deals = getSavedDeals().filter((d) => d.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(deals));
}

export function generateId(): string {
  return `deal_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
