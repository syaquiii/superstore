const API_BASE = "http://localhost:8000";

export async function fetchSummary() {
  const res = await fetch(`${API_BASE}/api/summary`);
  if (!res.ok) throw new Error("Failed to fetch summary");
  return res.json();
}

export async function fetchCategory(cat: string) {
  const res = await fetch(`${API_BASE}/api/category/${encodeURIComponent(cat)}`);
  if (!res.ok) throw new Error("Failed to fetch category");
  return res.json();
}

export async function fetchSimulation(adjustments: Record<string, number>) {
  const res = await fetch(`${API_BASE}/api/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ adjustments }),
  });
  if (!res.ok) throw new Error("Failed to simulate");
  return res.json();
}

export async function fetchProductSimulation(product_name: string, new_discount: number) {
  const res = await fetch(`${API_BASE}/api/simulate-product`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ product_name, new_discount }),
  });
  if (!res.ok) throw new Error("Failed to simulate product");
  return res.json();
}

export async function fetchTrends() {
  const res = await fetch(`${API_BASE}/api/trends`);
  if (!res.ok) throw new Error("Failed to fetch trends");
  return res.json();
}

export async function fetchProducts(params?: { category?: string; sort_by?: string; limit?: number }) {
  const query = new URLSearchParams();
  if (params?.category) query.set("category", params.category);
  if (params?.sort_by) query.set("sort_by", params.sort_by);
  if (params?.limit) query.set("limit", String(params.limit));
  const res = await fetch(`${API_BASE}/api/products?${query.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch products");
  return res.json();
}

export async function fetchAIChat(question: string) {
  const res = await fetch(`${API_BASE}/api/ai-chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) throw new Error("Failed to get AI response");
  return res.json();
}

export async function fetchAIInsights() {
  const res = await fetch(`${API_BASE}/api/ai-insights`);
  if (!res.ok) throw new Error("Failed to fetch AI insights");
  return res.json();
}

export async function fetchCategories() {
  const res = await fetch(`${API_BASE}/api/categories`);
  if (!res.ok) throw new Error("Failed to fetch categories");
  return res.json();
}

export async function uploadCSV(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE}/api/upload`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error("Failed to upload CSV");
  return res.json();
}
