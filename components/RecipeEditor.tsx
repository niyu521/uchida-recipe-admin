"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { occasions, products, type Recipe } from "@/lib/recipes";
import { useRecipes } from "./RecipeStore";
import { StatusBadge } from "./RecipeUI";

export function RecipeEditor({ id }: { id: string }) {
  const router = useRouter();
  const { recipes, saveRecipe } = useRecipes();
  const isNew = id === "new";
  const original = recipes.find((recipe) => recipe.id === id);
  const [product, setProduct] = useState(original?.product || "");
  const [status, setStatus] = useState<Recipe["status"]>(original?.status || "draft");
  const [saved, setSaved] = useState(false);

  if (!isNew && !original) {
    return <div className="empty-results data-panel"><h1>レシピが見つかりません</h1><Link className="button secondary" href="/recipes">レシピ一覧へ</Link></div>;
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    const updatedId = isNew ? crypto.randomUUID() : id;
    saveRecipe({
      id: updatedId, title: field("title"), product, occasion: field("occasion"),
      substitutes: data.getAll("substitutes").map(String).filter((value) => value !== product),
      ingredients: field("ingredients"), directions: field("directions"), status,
      updatedAt: new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(new Date()),
    });
    if (isNew) router.push("/recipes");
    else setSaved(true);
  }

  return (
    <>
      <Link className="back-link" href="/recipes"><ArrowLeft size={16} /> レシピ一覧へ</Link>
      <div className="page-heading"><h1>{isNew ? "新規レシピ" : "レシピを編集"}</h1><StatusBadge status={status} /></div>
      <p className="editor-note">試作用の入力フォームです。変更は再読み込みすると元に戻ります。</p>
      <form className="editor" onSubmit={handleSave} onChange={() => setSaved(false)}>
        <section className="data-panel form-panel">
          <header><h2>レシピ情報</h2></header>
          <div className="form-fields">
            <label>レシピ名<input name="title" required pattern=".*\S.*" maxLength={100} defaultValue={original?.title} /></label>
            <div className="form-pair">
              <label>使用商品<select name="product" required value={product} onChange={(event) => setProduct(event.target.value)}>
                <option value="" disabled>商品を選択</option>
                {products.map((name) => <option key={name}>{name}</option>)}
              </select></label>
              <label>利用シーン<select name="occasion" required defaultValue={original?.occasion || ""}>
                <option value="" disabled>利用シーンを選択</option>
                {occasions.map((name) => <option key={name}>{name}</option>)}
              </select></label>
            </div>
            <fieldset className="substitutes">
              <legend>代用できる商品</legend>
              <div>{products.map((name) => (
                <label key={name}><input type="checkbox" name="substitutes" value={name} disabled={name === product} defaultChecked={original?.substitutes.includes(name)} />{name}</label>
              ))}</div>
            </fieldset>
            <label>材料<textarea name="ingredients" rows={4} defaultValue={original?.ingredients} /></label>
            <label>作り方<textarea name="directions" rows={5} defaultValue={original?.directions} /></label>
          </div>
        </section>
        <section className="data-panel form-panel status-panel">
          <header><h2>掲載設定</h2></header>
          <div className="form-fields">
            <label>掲載状況<select name="status" value={status} onChange={(event) => setStatus(event.target.value === "published" ? "published" : "draft")}>
              <option value="draft">下書き</option><option value="published">掲載中</option>
            </select></label>
            <button className="button primary" type="submit"><Save size={16} /> 試しに保存</button>
            {saved && <p className="save-note" role="status"><Check size={16} /> 画面に変更を反映しました</p>}
          </div>
        </section>
      </form>
    </>
  );
}
