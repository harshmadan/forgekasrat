const out = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
async function userFrom(request) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return null;
  const response = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      authorization: `Bearer ${token}`,
      apikey: process.env.SUPABASE_PUBLISHABLE_KEY,
    },
  });
  return response.ok ? response.json() : null;
}
export default async (request) => {
  if (request.method !== "POST") return out({ error: "POST only" }, 405);
  if (
    !process.env.GEMINI_API_KEY ||
    !process.env.SUPABASE_URL ||
    !process.env.SUPABASE_SECRET_KEY
  )
    return out({ error: "Coach is not configured yet." }, 503);
  const user = await userFrom(request);
  if (!user) return out({ error: "Sign in required." }, 401);
  const requestBody = await request.json().catch(() => ({}));
  const currentSnapshot =
    requestBody?.currentSnapshot &&
    typeof requestBody.currentSnapshot === "object"
      ? requestBody.currentSnapshot
      : null;
  const headers = {
    apikey: process.env.SUPABASE_SECRET_KEY,
    authorization: `Bearer ${process.env.SUPABASE_SECRET_KEY}`,
  };
  const data = await fetch(
    `${process.env.SUPABASE_URL}/rest/v1/daily_snapshots?user_id=eq.${user.id}&order=log_date.desc&limit=14`,
    { headers },
  );
  const logs = data.ok ? await data.json() : [];
  const prompt =
    "You are FORGE, a careful strength, nutrition and cricket coach. Use only supplied logs. Never invent completed exercise, food, sleep, weight, or a PR. The CURRENT SNAPSHOT comes directly from the signed-in user's active screen and is valid even if HISTORY is empty. Read currentSnapshot.logs for food, currentSnapshot.completed for planned tasks, currentSnapshot.water/protein/calories for totals, currentSnapshot.currentExercises for planned work, and currentSnapshot.workoutLogs for actual completed sets, loads, reps and effort. If actual workoutLogs is absent, clearly say performance was not logged; do not say there were no logs if the current snapshot contains food, water or completed tasks. Return strict JSON: summary, tomorrow_workout, meal_timeline, adjustments, warnings, next_session. meal_timeline must be an array of objects with time and meal. next_session must be null when no change is justified, otherwise {name, exercises:[{name,focus,sets,note}]}. Only propose a next_session when logs support a change; the user must explicitly approve it before it becomes active. Profile: 24 male, 5'10, 62kg, goal 70kg, gym normally 19:30, Sunday 20-over cricket. Real schedule: wake 08:00; first proper meal 10:30 (never prescribe breakfast before then); lunch around 15:00; pre-workout fuel around 18:15; dinner around 22:00. Keep Indian home food, portions not weighed, higher-calorie but digestible. Avoid whey, soy, legumes, oats, peanuts, banana, seeds. Eggs 5 days/week but never Tuesday; chicken max 3 days/week and never Tuesday or Thursday. Use meal descriptions across HISTORY to spot recurring low-protein or low-calorie gaps, then suggest only practical extras around meals; do not prescribe a rigid replacement for household breakfast, lunch or dinner. Honour the active phase and exercises in the current snapshot; do not replace the workout plan unless the user skipped it, logged pain, or performance data supports a change. CURRENT SNAPSHOT: " +
    JSON.stringify(currentSnapshot) +
    " HISTORY: " +
    JSON.stringify(logs);
  const result = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    },
  );
  if (!result.ok) {
    const failure = await result.json().catch(() => ({}));
    const message = String(
      failure?.error?.message || "Unknown Gemini API error",
    )
      .replace(/AIza[\w-]+/g, "[redacted]")
      .slice(0, 260);
    return out(
      { error: `Gemini rejected the request (${result.status}): ${message}` },
      502,
    );
  }
  const raw = await result.json();
  let plan;
  try {
    plan = JSON.parse(raw.candidates?.[0]?.content?.parts?.[0]?.text);
  } catch {
    return out({ error: "Coach returned an invalid plan." }, 502);
  }
  await fetch(`${process.env.SUPABASE_URL}/rest/v1/coach_plans`, {
    method: "POST",
    headers: {
      ...headers,
      "content-type": "application/json",
      prefer: "return=minimal",
    },
    body: JSON.stringify({
      user_id: user.id,
      plan_date: new Date().toISOString().slice(0, 10),
      source_snapshot: logs[0]?.payload ?? {},
      coach_response: plan,
    }),
  });
  return out({ plan });
};
