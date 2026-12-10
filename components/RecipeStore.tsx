"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { sampleRecipes, type Recipe } from "@/lib/recipes";

type RecipeStore = {
  recipes: Recipe[];
  saveRecipe: (recipe: Recipe) => void;
};

const Context = createContext<RecipeStore | null>(null);

export function RecipeProvider({ children }: { children: ReactNode }) {
  const [recipes, setRecipes] = useState(sampleRecipes);

  function saveRecipe(recipe: Recipe) {
    setRecipes((current) => [recipe, ...current.filter(({ id }) => id !== recipe.id)]);
  }

  return <Context.Provider value={{ recipes, saveRecipe }}>{children}</Context.Provider>;
}

export function useRecipes() {
  const store = useContext(Context);
  if (!store) throw new Error("RecipeProvider is required.");
  return store;
}
