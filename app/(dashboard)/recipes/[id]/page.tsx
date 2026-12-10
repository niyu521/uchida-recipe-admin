import { RecipeEditor } from "@/components/RecipeEditor";

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RecipeEditor key={id} id={id} />;
}
