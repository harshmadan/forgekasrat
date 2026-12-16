import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const overlay = document.querySelector("#auth-overlay"),
  status = document.querySelector("#auth-status"),
  form = document.querySelector("#auth-form"),
  cloudStatus = document.querySelector("#cloud-status"),
  signOut = document.querySelector("#sign-out");
let supabase,
  user,
  syncTail = Promise.resolve(),
  activatedAccessToken = "";
const day = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const say = (x) => (status.textContent = x);
const cloud = (x, bad = false) => {
  if (cloudStatus) {
    cloudStatus.textContent = x;
    cloudStatus.classList.toggle("error", bad);
  }
};
function sync() {
  if (!user || !supabase || !window.FORGE) return Promise.resolve();
  const payload = JSON.parse(JSON.stringify(window.FORGE.getState()));
  syncTail = syncTail
    .catch(() => {})
    .then(async () => {
      const { error } = await supabase.from("daily_snapshots").upsert(
        {
          user_id: user.id,
          log_date: day(),
          payload,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,log_date" },
      );
      if (error) {
        cloud(`Sync blocked: ${error.code || "error"}`, true);
        throw error;
      }
      cloud("Saved to cloud");
    });
  return syncTail;
}
async function load() {
  const { data, error } = await supabase
    .from("daily_snapshots")
    .select("payload")
    .eq("user_id", user.id)
    .eq("log_date", day())
    .maybeSingle();
  if (error) throw error;
  if (data?.payload) window.FORGE.hydrate(data.payload);
}
async function coachReview() {
  const button = document.querySelector("#coach-review");
  if (!user || !supabase) {
    say("Sign in first — the coach needs your saved training history.");
    return;
  }
  button.disabled = true;
  const original = button.textContent;
  button.textContent = "Reviewing…";
  try {
    await sync();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const response = await fetch("/.netlify/functions/coach", {
      method: "POST",
      headers: {
        authorization: `Bearer ${session?.access_token || ""}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ currentSnapshot: window.FORGE.getState() }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok)
      throw new Error(body.error || "Coach review could not run.");
    window.FORGE?.showCoachPlan({
      ...body.plan,
      generatedAt: new Date().toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      }),
    });
    button.textContent = "AI reviewed ✓";
    setTimeout(() => (button.textContent = original), 3500);
  } catch (error) {
    say(error.message || "Coach review could not run.");
    button.textContent = original;
  } finally {
    button.disabled = false;
  }
}
async function estimateMeal(description, mealType) {
  if (!user || !supabase) throw new Error("Sign in first.");
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const response = await fetch("/.netlify/functions/food-estimate", {
    method: "POST",
    headers: {
      authorization: `Bearer ${session?.access_token || ""}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ description, mealType }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(body.error || "Could not estimate this meal.");
  return body.estimate;
}
async function activate(session) {
  if (!session?.access_token || activatedAccessToken === session.access_token)
    return;
  activatedAccessToken = session.access_token;
  try {
    user = session.user;
    overlay.hidden = true;
    signOut.hidden = false;
    await load();
    await sync();
  } catch (error) {
    // Permit a manual retry if loading this token's cloud snapshot failed.
    activatedAccessToken = "";
    throw error;
  }
}
async function boot() {
  try {
    const cfg = await fetch("/.netlify/functions/config").then((r) =>
      r.ok ? r.json() : null,
    );
    if (!cfg?.configured) {
      say("Cloud configuration is missing.");
      cloud("Cloud unavailable", true);
      return;
    }
    supabase = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    const { data } = await supabase.auth.getSession();
    user = data.session?.user;
    if (user) {
      await activate(data.session);
    } else {
      overlay.hidden = false;
      signOut.hidden = true;
      say("Sign in to sync your data.");
      cloud("Sign-in required", true);
    }
    supabase.auth.onAuthStateChange(async (event, s) => {
      user = s?.user;
      if (!user) {
        activatedAccessToken = "";
        overlay.hidden = false;
        signOut.hidden = true;
        say(
          event === "SIGNED_OUT"
            ? "Signed out. Sign in to continue."
            : "Sign in to sync your data.",
        );
        cloud("Sign-in required", true);
        return;
      }
      try {
        // getSession already handles INITIAL_SESSION; running load again can
        // hydrate an older in-flight snapshot over the just-reset day.
        if (event !== "INITIAL_SESSION") await activate(s);
      } catch (error) {
        cloud(`Sync blocked: ${error.code || "error"}`, true);
      }
    });
    window.addEventListener("forge:state-changed", () =>
      sync().catch(() => {}),
    );
  } catch (error) {
    overlay.hidden = false;
    say(`Cloud setup failed: ${error.message || "reload and try again."}`);
    cloud("Cloud error", true);
  }
}
form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!supabase) {
    say("Cloud is still loading. Reload and try again.");
    return;
  }
  const signup = form.dataset.mode === "signup";
  const r = signup
    ? await supabase.auth.signUp({
        email: form.email.value,
        password: form.password.value,
      })
    : await supabase.auth.signInWithPassword({
        email: form.email.value,
        password: form.password.value,
      });
  if (r.error) {
    say(r.error.message);
    return;
  }
  if (!r.data.session) {
    say("Account created. Confirm the email, then return here and sign in.");
    return;
  }
  try {
    await activate(r.data.session);
    say("Signed in and syncing.");
  } catch (error) {
    say(
      `Signed in, but cloud sync failed: ${error.message || "unknown error"}`,
    );
  }
});
document.querySelector("#auth-mode")?.addEventListener("click", () => {
  form.dataset.mode = form.dataset.mode === "signup" ? "signin" : "signup";
  document.querySelector("#auth-submit").textContent =
    form.dataset.mode === "signup" ? "Create account" : "Sign in";
});
signOut?.addEventListener("click", () => supabase?.auth.signOut());
document.querySelector("#coach-review")?.addEventListener("click", coachReview);
if (window.FORGE) window.FORGE.estimateMeal = estimateMeal;
boot();
