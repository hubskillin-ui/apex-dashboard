import { getStore } from "@netlify/blobs";

export default async (req) => {
  const token = process.env.APEX_TOKEN;
  if (!token || req.headers.get("x-apex-token") !== token)
    return new Response("unauthorized", { status: 401 });

  const store = getStore({ name: "apex", consistency: "strong" });
  if (req.method === "POST") {
    let d;
    try { d = JSON.parse((await req.text()).replace(/\0+$/, "")); }
    catch { return new Response("bad json", { status: 400 }); }
    d.received = Date.now();
    await store.setJSON(String(d.dashboard_slug || "apex-gold"), d);
    return new Response("ok");
  }
  const slug = new URL(req.url).searchParams.get("slug") || "apex-gold";
  const data = await store.get(slug, { type: "json" });
  return Response.json(data || {}, { headers: { "cache-control": "no-store" } });
};
