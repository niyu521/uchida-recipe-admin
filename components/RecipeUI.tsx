import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { dateLabel, type Recipe } from "@/lib/recipes";

export function StatusBadge({ status }: { status: Recipe["status"] }) {
  return <span className={`status-badge ${status}`}>{status === "published" ? "掲載中" : "下書き"}</span>;
}

export function NewRecipeLink() {
  return <Link className="button primary" href="/recipes/new"><Plus size={16} /> 新規レシピ</Link>;
}

export function RecipeRow({ recipe }: { recipe: Recipe }) {
  return (
    <Link className="recipe-row" href={`/recipes/${recipe.id}`}>
      <div className="recipe-name">
        <strong>{recipe.title}</strong>
        <small>{recipe.product} ・ {recipe.occasion}</small>
      </div>
      <div className="recipe-meta">
        <time dateTime={recipe.updatedAt}>{dateLabel(recipe.updatedAt)}</time>
        <StatusBadge status={recipe.status} />
      </div>
      <ChevronRight className="row-chevron" size={16} aria-hidden="true" />
    </Link>
  );
}
