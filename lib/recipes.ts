export const products = ["しば漬", "おんぶ漬", "すぐき", "千枚漬", "古壬生菜漬"] as const;
export const occasions = ["時短", "お弁当", "家族の食卓", "おもてなし"] as const;

export type Recipe = {
  id: string;
  title: string;
  product: string;
  substitutes: string[];
  occasion: string;
  ingredients: string;
  directions: string;
  status: "draft" | "published";
  updatedAt: string;
};

export const sampleRecipes: Recipe[] = [
  {
    id: "shibazuke-tartar", title: "しば漬のタルタルソース", product: "しば漬",
    substitutes: ["おんぶ漬"], occasion: "時短",
    ingredients: "しば漬 30g\nゆで卵 1個\nマヨネーズ 大さじ2",
    directions: "しば漬を粗みじんに切る。\nゆで卵をつぶし、しば漬とマヨネーズを混ぜる。",
    status: "published", updatedAt: "2026-12-10",
  },
  {
    id: "suguki-rice", title: "すぐきとごまのおにぎり", product: "すぐき",
    substitutes: ["古壬生菜漬"], occasion: "お弁当",
    ingredients: "ごはん 200g\n刻んだすぐき 30g\n白ごま 小さじ1",
    directions: "温かいごはんにすぐきと白ごまを混ぜ、食べやすい大きさに握る。",
    status: "published", updatedAt: "2026-12-09",
  },
  {
    id: "senmaizuke-roll", title: "千枚漬とスモークサーモンのひと口巻き", product: "千枚漬",
    substitutes: ["おんぶ漬"], occasion: "おもてなし",
    ingredients: "千枚漬 4枚\nスモークサーモン 4切れ",
    directions: "千枚漬にスモークサーモンを重ねて巻く。",
    status: "draft", updatedAt: "2026-12-08",
  },
  {
    id: "onbuzuke-salad", title: "おんぶ漬とツナの和えもの", product: "おんぶ漬",
    substitutes: ["千枚漬"], occasion: "家族の食卓",
    ingredients: "おんぶ漬 40g\nツナ 1/2缶\n白ごま 適量",
    directions: "おんぶ漬を細切りにする。ツナと白ごまで和える。",
    status: "draft", updatedAt: "2026-12-07",
  },
  {
    id: "mibuna-rice", title: "古壬生菜漬の混ぜごはん", product: "古壬生菜漬",
    substitutes: ["すぐき"], occasion: "家族の食卓",
    ingredients: "古壬生菜漬 40g\nごはん 300g\nちりめんじゃこ 20g",
    directions: "古壬生菜漬を刻む。温かいごはんにちりめんじゃこと混ぜる。",
    status: "published", updatedAt: "2026-12-06",
  },
];

export function dateLabel(value: string) {
  return value.replaceAll("-", "/");
}
