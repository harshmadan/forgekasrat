const out = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
async function userFrom(request) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return null;
  const response = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, { headers: { authorization: `Bearer ${token}`, apikey: process.env.SUPABASE_ANON_KEY } });
  return response.ok ? response.json() : null;
}
export default async (request) => {
  if (request.method !== "POST") return out({ error: "POST only" }, 405);
  if (!process.env.GEMINI_API_KEY || !process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return out({ error: "Coach is not configured yet." }, 503);
  const user = await userFrom(request);
  if (!user) return out({ error: "Sign in required." }, 401);
  const headers = { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}` };
  const data = await fetch(`${process.env.SUPABASE_URL}/rest/v1/daily_snapshots?user_id=eq.${user.id}&order=log_date.desc&limit=7`, { headers });
  const logs = data.ok ? await data.json() : [];
  const prompt = "You are FORGE, a careful strength, nutrition and cricket coach. Use only supplied logs. Never invent completed exercise or food. Return strict JSON: summary, tomorrow_workout, meal_timeline, adjustments, warnings. Profile: 24 male, 5'10, 62kg, goal 70kg, evening gym, Sunday cricket, Indian home food. Avoids whey, soy, legumes, oats, peanuts, banana, seeds. Logs: " + JSON.stringify(logs);
  const result = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }) });
  if (!result.ok) return out({ error: "Gemini review unavailable. Your logs are still saved." }, 502);
  const raw = await result.json(); let plan;
  try { plan = JSON.parse(raw.candidates?.[0]?.content?.parts?.[0]?.text); } catch { return out({ error: "Coach returned an invalid plan." }, 502); }
  await fetch(`${process.env.SUPABASE_URL}/rest/v1/coach_plans`, { method: "POST", headers: { ...headers, "content-type": "application/json", prefer: "return=minimal" }, body: JSON.stringify({ user_id: user.id, plan_date: new Date().toISOString().slice(0, 10), source_snapshot: logs[0]?.payload ?? {}, coach_response: plan }) });
  return out({ plan });
};
