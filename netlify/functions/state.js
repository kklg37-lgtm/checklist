import { getStore } from "@netlify/blobs";

// 모든 기기가 같이 보는 '공유 체크 상태'를 저장/불러오는 함수.
// GET  → 저장된 상태를 돌려줌
// POST → 받은 상태를 저장 (마지막에 누른 사람 기준으로 덮어씀)
export default async (req) => {
  const store = getStore("checklist");

  // 사업마다 저장 칸을 따로 씁니다. 주소 뒤 ?p=사업이름 으로 구분.
  const url = new URL(req.url);
  const project = (url.searchParams.get("p") || "default")
    .replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || "default";
  const key = "state_" + project;

  try {
    if (req.method === "GET") {
      const data = await store.get(key, { type: "json" });
      return Response.json(data ?? null);
    }

    if (req.method === "POST") {
      const body = await req.json();
      await store.setJSON(key, body);
      return Response.json({ ok: true });
    }

    return new Response("허용되지 않은 요청입니다.", { status: 405 });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
};

export const config = { path: "/api/state" };
