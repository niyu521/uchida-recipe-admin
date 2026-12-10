import { Suspense } from "react";
import { RecipeList } from "@/components/RecipeList";

export default function RecipesPage() {
  return (
    <Suspense fallback={<p role="status">レシピを読み込み中…</p>}>
      <RecipeList />
    </Suspense>
  );
}
