"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { NewRecipeLink, RecipeRow } from "@/components/RecipeUI";
import { useRecipes } from "@/components/RecipeStore";

export default function DashboardPage() {
  const { recipes } = useRecipes();
  const published = recipes.filter(({ status }) => status === "published").length;
  const stats = [
    { label: "レシピ総数", value: recipes.length, href: "/recipes" },
    { label: "掲載中", value: published, href: "/recipes?status=published", color: "published" },
    { label: "下書き", value: recipes.length - published, href: "/recipes?status=draft", color: "draft" },
    { label: "使用商品", value: new Set(recipes.map(({ product }) => product)).size, href: "/recipes" },
  ];

  return (
    <>
      <div className="page-heading"><h1>ダッシュボード</h1><NewRecipeLink /></div>
      <div className="stat-grid">
        {stats.map(({ label, value, href, color }) => (
          <Link key={label} className="stat-card" href={href}>
            <span className={color ? `stat-label ${color}` : "stat-label"}>{label}</span>
            <strong>{value}</strong>
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        ))}
      </div>
      <section className="data-panel">
        <header className="panel-heading">
          <h2>最近更新したレシピ</h2>
          <Link className="button secondary" href="/recipes">すべて見る <ChevronRight size={14} /></Link>
        </header>
        {recipes.slice(0, 5).map((recipe) => <RecipeRow key={recipe.id} recipe={recipe} />)}
      </section>
    </>
  );
}
