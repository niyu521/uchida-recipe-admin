"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { products } from "@/lib/recipes";
import { useRecipes } from "./RecipeStore";
import { NewRecipeLink, RecipeRow } from "./RecipeUI";

export function RecipeList() {
  const { recipes } = useRecipes();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [product, setProduct] = useState("");
  const status = params.get("status") || "";
  const keyword = query.trim().normalize("NFKC").toLocaleLowerCase("ja");
  const matches = recipes.filter((recipe) =>
    [recipe.title, recipe.product, ...recipe.substitutes, recipe.occasion].join(" ").normalize("NFKC").toLocaleLowerCase("ja").includes(keyword)
    && (!product || recipe.product === product || recipe.substitutes.includes(product))
    && (!status || recipe.status === status),
  );

  function setStatus(value: string) {
    router.replace(value ? `${pathname}?status=${value}` : pathname, { scroll: false });
  }

  return (
    <>
      <div className="page-heading"><h1>レシピ一覧</h1><NewRecipeLink /></div>
      <section className="data-panel" aria-label="レシピ一覧">
        <div className="list-toolbar">
          <label className="search-field">
            <Search size={17} aria-hidden="true" />
            <input type="search" aria-label="レシピを検索" placeholder="レシピ名・商品名で検索" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <select aria-label="商品" value={product} onChange={(event) => setProduct(event.target.value)}>
            <option value="">すべての商品</option>
            {products.map((name) => <option key={name}>{name}</option>)}
          </select>
          <select aria-label="掲載状況" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">すべての掲載状況</option>
            <option value="published">掲載中</option>
            <option value="draft">下書き</option>
          </select>
        </div>
        <div className="list-total" aria-live="polite">{matches.length}件</div>
        {matches.length ? matches.map((recipe) => <RecipeRow key={recipe.id} recipe={recipe} />) : (
          <div className="empty-results">
            <h2>該当するレシピがありません</h2>
            <button className="button secondary" onClick={() => { setQuery(""); setProduct(""); setStatus(""); }}>条件をクリア</button>
          </div>
        )}
      </section>
    </>
  );
}
