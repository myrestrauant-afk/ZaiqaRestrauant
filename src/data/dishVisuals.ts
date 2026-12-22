import type { MenuCategory } from "../types/restaurant";

interface DishVisual {
  emoji: string;
  tint: string;
}

const DISH_VISUAL_MAP: Record<string, DishVisual> = {
  "m-01": { emoji: "🥟", tint: "from-[#2a1f16] to-[#1b1714]" },
  "m-02": { emoji: "🥣", tint: "from-[#23201b] to-[#171615]" },
  "m-03": { emoji: "🍲", tint: "from-[#311d13] to-[#1a1412]" },
  "m-04": { emoji: "🫕", tint: "from-[#2d1e15] to-[#191513]" },
  "m-05": { emoji: "🍛", tint: "from-[#332114] to-[#1a1512]" },
  "m-06": { emoji: "🫘", tint: "from-[#261c18] to-[#171413]" },
  "m-07": { emoji: "🍢", tint: "from-[#2f1e14] to-[#1a1412]" },
  "m-08": { emoji: "🍗", tint: "from-[#28221b] to-[#181614]" },
  "m-09": { emoji: "🔥", tint: "from-[#361c13] to-[#1a1311]" },
  "m-10": { emoji: "🫓", tint: "from-[#2a2319] to-[#181613]" },
  "m-11": { emoji: "🫓", tint: "from-[#282117] to-[#181512]" },
  "m-12": { emoji: "🥭", tint: "from-[#332613] to-[#1a1612]" },
  "m-13": { emoji: "🍹", tint: "from-[#182820] to-[#141917]" },
  "m-14": { emoji: "☕", tint: "from-[#292018] to-[#171513]" },
  "m-15": { emoji: "🍮", tint: "from-[#301f19] to-[#191413]" },
};

const CATEGORY_FALLBACK: Record<MenuCategory, DishVisual> = {
  Starters: { emoji: "🥟", tint: "from-[#26201a] to-[#171514]" },
  Mains: { emoji: "🍲", tint: "from-[#2d1e15] to-[#181412]" },
  "Tandoor & BBQ": { emoji: "🍢", tint: "from-[#311c14] to-[#181412]" },
  Breads: { emoji: "🫓", tint: "from-[#282117] to-[#181512]" },
  Drinks: { emoji: "🥤", tint: "from-[#1d2420] to-[#151716]" },
};

export function getDishVisual(itemId: string, category: MenuCategory): DishVisual {
  return DISH_VISUAL_MAP[itemId] ?? CATEGORY_FALLBACK[category];
}
