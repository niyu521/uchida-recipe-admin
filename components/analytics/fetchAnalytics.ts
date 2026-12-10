export async function api<T>(path: string): Promise<T> {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) throw new Error("仮データのレポートを取得できませんでした。");
  return response.json() as Promise<T>;
}
