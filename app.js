const SB_URL = "https://" + "kalgvsppkumkldovhpkf" + ".supabase.co";
const SB_KEY = "sb_publishable_61UZ9gQwHu3kFg4V6gk22w_USrdhkdZ";
let sb = null, currentUser = null;

const sdk = document.createElement("script");
sdk.src = ["https:/", "cdn.jsdelivr.net", "npm", "@supabase", "supabase-js@2"].join("/");
sdk.onload = () => {
  sb = window.supabase.createClient(SB_URL, SB_KEY);
  sb.auth.onAuthStateChange(async (_e, session) => {
    currentUser = session?.user || null;
    const el = document.getElementById("authStatus"), bIn = document.getElementById("btnGoogle"), bOut = document.getElementById("btnLogout");
    if (el) {
      el.innerText = currentUser ? "Signed in: " + currentUser.email + " ☁️" : "Not signed in";
      if (bIn) bIn.style.display = currentUser ? "none" : "block";
      if (bOut) bOut.style.display = currentUser ? "block" : "none";
    }
    if (currentUser) {
      const { data } = await sb.from("user_data").select("state").eq("user_id", currentUser.id).maybeSingle();
      if (data?.state) { s = { ...s, ...data.state }; localStorage.setItem("mc_v15", JSON.stringify(s)); draw(); }
      else syncCloud();
    }
  });
};
document.head.appendChild(sdk);

async function syncCloud() {
  if (sb && currentUser) await sb.from("user_data").upsert({ user_id: currentUser.id, state: s, updated_at: new Date().toISOString() });
}
async function signInGoogle() {
  if (!sb) return alert("Loading Google Sign-In, tap again in 1 second!");
  await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
}
async function signOutGoogle() { if (sb) await sb.auth.signOut(); location.reload(); }

const todayStr = new Date().toLocaleDateString("en-CA");
const defState = { date: todayStr, streak: 1, scans: 0, water: 0, waterGoal: 2500, lang: "en", g: { c: 2000, p: 130, cb: 230, f: 65 }, profile: { w: 65, tw: 65, h: 172, a: 17, g: "male", act: 1.55, gl: "maintain" }, f: [], w: [], favs: [], hist: {}, weights: {}, aiPlan: "", aiStats: null, weekPlan: "" };
let s = { ...defState, ...JSON.parse(localStorage.getItem("mc_v15") || "{}") };
if (s.date !== todayStr) { s.streak = (s.f.length || s.w.length) ? (s.streak || 1) + 1 : 1; s.date = todayStr; s.scans = 0; s.water = 0; s.f = []; s.w = []; }
if (!s.favs) s.favs = []; if (!s.hist) s.hist = {}; if (!s.weights) s.weights = {};

const i18n = {
  en: {
    tone: "clear English",
    nav: ["📸<br>Scan", "🍜<br>Meals", "💪<br>Workout", "🎯<br>Goals", "⚙<br>Settings"],
    map: {
            "Kongsi Ringkasan Hari Ini": "Share Today's Summary",
      "Pemasa Rehat": "Rest Timer",
      "Pembantu Senaman AI": "AI Workout Assistant",
      "Log Berat Hari Ini (kg)": "Log Today's Weight (kg)",
      "Simpan Berat": "Save Weight",
      "+ 250ml (1 Gelas)": "+ 250ml (1 Glass)",
      "+ 500ml (1 Botol)": "+ 500ml (1 Bottle)",
      "Ringkasan Hari Ini": "Today's Summary", "Summary Hari Ni": "Today's Summary",
      "Set Semula": "Reset",
      "Pengambilan Air": "Water Intake", "Air Minum Hari Ni": "Water Intake",
      "Pengimbas Makanan AI": "AI Food Scanner", "AI Scan Makanan": "AI Food Scanner",
      "Ambil Gambar": "Take Photo", "Snap Gambar": "Take Photo",
      "Galeri": "Gallery",
      "Imbas Makanan dengan MatCalories AI": "Scan Meal with MatCalories AI", "Scan Makanan Guna AI": "Scan Meal with MatCalories AI",
      "Kegemaran Tersimpan": "My Saved Favorites", "Menu Fav Kau": "My Saved Favorites",
      "Pembantu Bajet <RM10": "Budget <RM10 Meal Helper", "Cari Makan Bajet <RM10": "Budget <RM10 Meal Helper",
      "Cadangkan 3 Hidangan Bawah RM10": "Suggest 3 Meals Under RM10", "Bagi 3 Menu Bawah RM10": "Suggest 3 Meals Under RM10",
      "Tambah Makanan Manual": "Manual Meal Entry", "Key-In Makan Sendiri": "Manual Meal Entry",
      "+ Tambah": "+ Add Meal", "+ Masuk Log": "+ Add Meal",
      "Makanan Harian Malaysia": "Quick Tap Malaysian Staples", "Tap Terus Menu Mamak/Lokal": "Quick Tap Malaysian Staples",
      "Rekod Makanan Hari Ini": "Today's Food Log", "Apa Kau Makan Hari Ni": "Today's Food Log",
      "Peralatan": "Equipment",
      "Fokus Otot": "Muscle Focus",
      "Rutin Hari Ini": "Today's Routine", "Workout Hari Ni": "Today's Routine",
      "Jadual Seminggu": "Weekly Schedule",
      "Tanya Coach": "Ask Coach",
      "Rekod Senaman Hari Ini": "Today's Workout Log", "Workout Kau Hari Ni": "Today's Workout Log",
      "Log Senaman": "Log Exercise", "Masuk Log Workout": "Log Exercise",
      "Profil Badan & Pelan AI": "Body Profile & AI Plan", "Profile Badan & Pelan AI": "Body Profile & AI Plan",
      "Berat Semasa (kg)": "Current Weight (kg)", "Berat Sekarang (kg)": "Current Weight (kg)",
      "Berat Target (kg)": "Target Weight (kg)", "Target Berat (kg)": "Target Weight (kg)",
      "Tinggi (cm)": "Height (cm)",
      "Umur": "Age",
      "Jantina": "Gender",
      "Tahap Aktiviti": "Activity Level",
      "Matlamat Utama": "Primary Goal", "Goal Utama": "Primary Goal",
      "Kira & Dapatkan Pelan AI": "Calculate & Get AI Nutrition Plan", "Kira & Bagi Pelan Makan AI": "Calculate & Get AI Nutrition Plan",
      "Akaun Google": "Google Account",
      "Log Keluar": "Sign Out",
      "Log Masuk dengan Google": "Sign in with Google",
      "Tetapan Aplikasi": "App Preferences",
      "Bahasa Aplikasi & Coach AI": "App & AI Coach Language",
      "Sasaran Air & Harian": "Hydration & Daily Targets",
      "Sasaran Air Harian (ml)": "Custom Water Target (ml)",
      "Data & Akaun": "Data & Account",
      "Padam Rekod Makanan & Air Hari Ini": "Clear Today's Food & Water Log"
    }
  },
  bm: {
    tone: "Bahasa Melayu Malaysia yang jelas dan profesional",
    nav: ["📸<br>Imbas", "🍜<br>Makanan", "💪<br>Senaman", "🎯<br>Sasaran", "⚙<br>Tetapan"],
    map: {
         "Share Today's Summary": "Kongsi Ringkasan Hari Ini",
   "Rest Timer": "Pemasa Rehat",
   "AI Workout Assistant": "Pembantu Senaman AI",
   "Log Today's Weight (kg)": "Log Berat Hari Ini (kg)",
   "Save Weight": "Simpan Berat",
   "+ 250ml (1 Glass)": "+ 250ml (1 Gelas)",
   "+ 500ml (1 Bottle)": "+ 500ml (1 Botol)",
      "Today's Summary": "Ringkasan Hari Ini", "Summary Hari Ni": "Ringkasan Hari Ini",
      "Reset": "Set Semula",
      "Water Intake": "Pengambilan Air", "Air Minum Hari Ni": "Pengambilan Air",
      "AI Food Scanner": "Pengimbas Makanan AI", "AI Scan Makanan": "Pengimbas Makanan AI",
      "Take Photo": "Ambil Gambar", "Snap Gambar": "Ambil Gambar",
      "Gallery": "Galeri",
      "Scan Meal with MatCalories AI": "Imbas Makanan dengan MatCalories AI", "Scan Makanan Guna AI": "Imbas Makanan dengan MatCalories AI",
      "My Saved Favorites": "Kegemaran Tersimpan", "Menu Fav Kau": "Kegemaran Tersimpan",
      "Budget <RM10 Meal Helper": "Pembantu Bajet <RM10", "Cari Makan Bajet <RM10": "Pembantu Bajet <RM10",
      "Suggest 3 Meals Under RM10": "Cadangkan 3 Hidangan Bawah RM10", "Bagi 3 Menu Bawah RM10": "Cadangkan 3 Hidangan Bawah RM10",
      "Manual Meal Entry": "Tambah Makanan Manual", "Key-In Makan Sendiri": "Tambah Makanan Manual",
      "+ Add Meal": "+ Tambah", "+ Masuk Log": "+ Tambah",
      "Quick Tap Malaysian Staples": "Makanan Harian Malaysia", "Tap Terus Menu Mamak/Lokal": "Makanan Harian Malaysia",
      "Today's Food Log": "Rekod Makanan Hari Ini", "Apa Kau Makan Hari Ni": "Rekod Makanan Hari Ini",
      "Equipment": "Peralatan",
      "Muscle Focus": "Fokus Otot",
      "Today's Routine": "Rutin Hari Ini", "Workout Hari Ni": "Rutin Hari Ini",
      "Weekly Schedule": "Jadual Seminggu",
      "Ask Coach": "Tanya Coach",
      "Today's Workout Log": "Rekod Senaman Hari Ini", "Workout Kau Hari Ni": "Rekod Senaman Hari Ini",
      "Log Exercise": "Log Senaman", "Masuk Log Workout": "Log Senaman",
      "Body Profile & AI Plan": "Profil Badan & Pelan AI", "Profile Badan & Pelan AI": "Profil Badan & Pelan AI",
      "Current Weight (kg)": "Berat Semasa (kg)", "Berat Sekarang (kg)": "Berat Semasa (kg)",
      "Target Weight (kg)": "Berat Target (kg)", "Target Berat (kg)": "Berat Target (kg)",
      "Height (cm)": "Tinggi (cm)",
      "Age": "Umur",
      "Gender": "Jantina",
      "Activity Level": "Tahap Aktiviti",
      "Primary Goal": "Matlamat Utama", "Goal Utama": "Matlamat Utama",
      "Calculate & Get AI Nutrition Plan": "Kira & Dapatkan Pelan AI", "Kira & Bagi Pelan Makan AI": "Kira & Dapatkan Pelan AI",
      "Google Account": "Akaun Google",
      "Sign Out": "Log Keluar",
      "Sign in with Google": "Log Masuk dengan Google",
      "App Preferences": "Tetapan Aplikasi",
      "App & AI Coach Language": "Bahasa Aplikasi & Coach AI",
      "Hydration & Daily Targets": "Sasaran Air & Harian",
      "Custom Water Target (ml)": "Sasaran Air Harian (ml)",
      "Data & Account": "Data & Akaun",
      "Clear Today's Food & Water Log": "Padam Rekod Makanan & Air Hari Ini"
    }
  },
  mg: {
    tone: "natural Malaysian Manglish (mix of English & BM)",
    nav: ["📸<br>Snap", "🍜<br>Makan", "💪<br>Gym", "🎯<br>Target", "⚙<br>Setting"],
    map: {
      "Today's Summary": "Summary Hari Ni", "Ringkasan Hari Ini": "Summary Hari Ni",
      "Water Intake": "Air Minum Hari Ni", "Pengambilan Air": "Air Minum Hari Ni",
      "AI Food Scanner": "AI Scan Makanan", "Pengimbas Makanan AI": "AI Scan Makanan",
      "Take Photo": "Snap Gambar", "Ambil Gambar": "Snap Gambar",
      "Gallery": "Galeri",
      "Scan Meal with MatCalories AI": "Scan Makanan Guna AI", "Imbas Makanan dengan MatCalories AI": "Scan Makanan Guna AI",
      "My Saved Favorites": "Menu Fav Kau", "Kegemaran Tersimpan": "Menu Fav Kau",
      "Budget <RM10 Meal Helper": "Cari Makan Bajet <RM10", "Pembantu Bajet <RM10": "Cari Makan Bajet <RM10",
      "Suggest 3 Meals Under RM10": "Bagi 3 Menu Bawah RM10", "Cadangkan 3 Hidangan Bawah RM10": "Bagi 3 Menu Bawah RM10",
      "Manual Meal Entry": "Key-In Makan Sendiri", "Tambah Makanan Manual": "Key-In Makan Sendiri",
      "+ Add Meal": "+ Masuk Log", "+ Tambah": "+ Masuk Log",
      "Quick Tap Malaysian Staples": "Tap Terus Menu Mamak/Lokal", "Makanan Harian Malaysia": "Tap Terus Menu Mamak/Lokal",
      "Today's Food Log": "Apa Kau Makan Hari Ni", "Rekod Makanan Hari Ini": "Apa Kau Makan Hari Ni",
      "Today's Routine": "Workout Hari Ni", "Rutin Hari Ini": "Workout Hari Ni",
      "Weekly Schedule": "Jadual Seminggu",
      "Today's Workout Log": "Workout Kau Hari Ni", "Rekod Senaman Hari Ini": "Workout Kau Hari Ni",
      "Log Exercise": "Masuk Log Workout", "Log Senaman": "Masuk Log Workout",
      "Body Profile & AI Plan": "Profile Badan & Pelan AI", "Profil Badan & Pelan AI": "Profile Badan & Pelan AI",
      "Current Weight (kg)": "Berat Sekarang (kg)", "Berat Semasa (kg)": "Berat Sekarang (kg)",
      "Target Weight (kg)": "Target Berat (kg)", "Berat Target (kg)": "Target Berat (kg)",
      "Height (cm)": "Tinggi (cm)",
      "Age": "Umur",
      "Gender": "Jantina",
      "Primary Goal": "Goal Utama", "Matlamat Utama": "Goal Utama",
      "Calculate & Get AI Nutrition Plan": "Kira & Bagi Pelan Makan AI", "Kira & Dapatkan Pelan AI": "Kira & Bagi Pelan Makan AI"
    }
  }
};

function go(id, btn) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("on"));
  document.querySelectorAll(".nav button").forEach(b => b.classList.remove("on"));
  const tab = document.getElementById("t-" + id) || document.getElementById(id);
  if (tab) tab.classList.add("on");
  if (btn) btn.classList.add("on");
}
function setLang(l) { s.lang = l; save(); }
function addWater(ml) { s.water = Math.max(0, (s.water || 0) + ml); save(); }
function updateWaterGoal() { const v = +document.getElementById("waterGoalIn")?.value; if (v >= 500 && v <= 10000) { s.waterGoal = v; save(); } }
function addF(n, c, p, cb = 0, f = 0) { s.f.push({ n, c: +c, p: +p, cb: +cb, f: +f }); save(); }
function editF(i) { const c = prompt("Calories:", s.f[i].c), p = prompt("Protein (g):", s.f[i].p); if (c !== null) { s.f[i].c = Math.max(0, +c || 0); s.f[i].p = Math.max(0, +p || 0); save(); } }
function delF(i) { s.f.splice(i, 1); save(); }
function resetDay() { if (confirm("Reset today's food, water & workout?")) { s.f = []; s.w = []; s.water = 0; save(); } }
function addW() { const n = document.getElementById("exN").value.trim(), d = document.getElementById("exD").value.trim() || "3x10"; if (n) { s.w.push({ n, d }); document.getElementById("exN").value = ""; document.getElementById("exD").value = ""; save(); } }
function delW(i) { s.w.splice(i, 1); save(); }
function saveFav(i) { const m = s.f[i]; if (m && !s.favs.some(x => x.n === m.n)) { s.favs.push({ ...m }); save(); } }
function delFav(i) { s.favs.splice(i, 1); save(); }
function addManualMeal() { const n = document.getElementById("mName").value.trim(), c = +document.getElementById("mCal").value || 0, p = +document.getElementById("mPro").value || 0; if (!n || c <= 0) return alert("Enter food name & calories!"); addF(n, c, p, 0, 0); document.getElementById("mName").value = ""; document.getElementById("mCal").value = ""; document.getElementById("mPro").value = ""; }
function logWeight() { const v = parseFloat(document.getElementById("logWIn").value); if (!v || v < 25 || v > 250) return alert("Enter valid weight in kg"); s.weights[todayStr] = v; s.profile.w = v; const wi = document.getElementById("wIn"); if (wi) wi.value = v; document.getElementById("logWIn").value = ""; save(); }
function compressImg(file) {
  return new Promise(res => {
    const img = new Image(); img.src = URL.createObjectURL(file);
    img.onload = () => {
      const sc = Math.min(1, 800 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = img.width * sc; cv.height = img.height * sc;
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      res(cv.toDataURL("image/jpeg", 0.72).split(",")[1]);
    };
  });
}

async function callGemini(parts, jsonMode = false) {
  const body = { contents: [{ parts }] };
  if (jsonMode) body.generationConfig = { responseMimeType: "application/json" };
  const res = await fetch("/api/gemini", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const txt = await res.text();
  let d; try { d = JSON.parse(txt); } catch { throw new Error("Server error: " + txt.slice(0, 60)); }
  if (!res.ok) throw new Error(d.error?.message || d.error || "Error " + res.status);
  return d.candidates.at(0).content.parts.at(0).text.trim();
}
function chip(btn, t) {
  const txt = typeof btn === "string" ? btn : t;
  if (btn?.classList) btn.classList.toggle("on");
  const el = document.getElementById("note");
  if (el && txt) el.value = (el.value ? el.value + ", " : "") + txt;
}
async function scan() {
  if (s.scans >= 3) return alert("Daily limit reached (3/3 free AI scans)! Use Quick Tap or Manual Entry, or come back tomorrow.");
  const file = (document.getElementById("cam") || document.getElementById("camIn"))?.files?.[0] || (document.getElementById("gal") || document.getElementById("galIn"))?.files?.[0];
  const note = (document.getElementById("note") || document.getElementById("fNote"))?.value.trim() || "";
  if (!file && !note) return alert("Snap a photo or type your Malaysian dish first!");
  const btn = document.getElementById("btnScan");
  if (btn?.disabled) return;
  if (btn) btn.disabled = true;
  const out = document.getElementById("st") || document.getElementById("scanOut"); out.style.display = "block"; out.innerHTML = "⏳ Scanning Malaysian dish...";
  try {
    const parts = [{ text: `You are a Malaysian nutritionist (MyFCD accurate). Reply in ${i18n[s.lang || "en"].tone}. Analyze this meal${note ? " (" + note + ")" : ""}. Return ONLY JSON: {"name":"Dish Name","calories":650,"protein":30,"carbs":70,"fat":25,"tip":"1 short Malaysian healthy swap tip"}` }];
    if (file) parts.push({ inline_data: { mime_type: "image/jpeg", data: await compressImg(file) } });
    const raw = await callGemini(parts, true);
    const m = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
    s.scans++; addF(m.name, m.calories, m.protein, m.carbs, m.fat);
    out.innerHTML = `<b>✅ ${m.name}</b> — ${m.calories} kcal • ${m.protein}g P • ${m.carbs}g C • ${m.fat}g F<br><span class="muted">💡 ${m.tip || ""}</span>`;
    ["cam", "camIn", "gal", "galIn", "note", "fNote"].forEach(id => { const el = document.getElementById(id); if (el) el.value = ""; });
    document.querySelectorAll(".chip.on").forEach(el => el.classList.remove("on"));
    const p = document.getElementById("prev"); if (p) p.style.display = "none";
  } catch (e) { out.innerText = "❌ " + e.message; }
  finally { if (btn) btn.disabled = false; }
}

function fmtAI(t) {
  return String(t || "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\*(.+?)\*/g, "<i>$1</i>")
    .replace(/^\s*[\*\-]\s+/gm, "• ");
}

async function budget() {
  const rm = document.getElementById("bRm")?.value || "10";
  const pref = document.getElementById("bType")?.value || document.getElementById("bPref")?.value || "High Protein";
  const box = document.getElementById("bBox") || document.getElementById("bOut");
  if (!box) return;
  box.style.display = "block";
  box.innerText = s.lang === "en" ? `⏳ Finding Malaysian meals under RM${rm}...` : `⏳ Mencari menu bawah RM${rm}...`;
  try {
    let c = 0, p = 0; s.f.forEach(x => { c += x.c; p += x.p; });
    const remC = Math.max(300, s.g.c - c), remP = Math.max(20, s.g.p - p);
    const ans = await callGemini([{ text: `Suggest 3 real Malaysian meals (mamak/warung/mixed rice) under RM${rm} focused on ${pref} (user has ~${remC} kcal & ${remP}g protein left today) in ${i18n[s.lang || "en"].tone}. Include estimated price, calories & protein per meal.` }]);
    box.innerHTML = fmtAI(ans);
  } catch (e) { box.innerText = "❌ " + e.message; }
}

function updateMetricsUI() {
  const { w, tw, h, a, g, act, gl } = s.profile;
  const bmi = (w / ((h / 100) ** 2)).toFixed(1);
  const bmiCat = bmi < 18.5 ? "Underweight" : bmi < 23 ? "Normal" : bmi < 27.5 ? "Overweight" : "Obese";
  const tdee = Math.round(((10 * w) + (6.25 * h) - (5 * a) + (g === "male" ? 5 : -161)) * act);
  const diffKg = Math.abs(w - tw);
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
  set("bmiVal", s.aiStats?.bmi || bmi);
  set("bmiCat", bmiCat);
  set("tdeeVal", (s.aiStats?.maintenance || tdee) + " kcal");
  set("etaVal", s.aiStats?.timeline || (gl === "maintain" || diffKg === 0 ? "Maintained" : `~${Math.max(1, Math.round(diffKg / 0.5))} wks`));
    if (s.aiPlan) { const box = document.getElementById("aiPlanBox"); if (box) { box.style.display = "block"; box.innerHTML = fmtAI(s.aiPlan); } }
}

async function generateAIPlan() {
  const w = +document.getElementById("wIn")?.value || 65, tw = +document.getElementById("twIn")?.value || 65;
  const h = +document.getElementById("hIn")?.value || 172, a = +document.getElementById("aIn")?.value || 17;
  const g = document.getElementById("gIn")?.value || "male", act = +document.getElementById("actIn")?.value || 1.55;
  const glEl = document.getElementById("goalIn") || document.getElementById("glIn") || document.querySelector("#t-goal select:last-of-type");
  const gl = (glEl?.value || glEl?.options?.[glEl.selectedIndex]?.text || "maintain").toLowerCase();
  s.profile = { w, tw, h, a, g, act, gl };

  const bmi = (w / ((h / 100) ** 2)).toFixed(1);
  const tdee = Math.round(((10 * w) + (6.25 * h) - (5 * a) + (g === "male" ? 5 : -161)) * act);
  const isCut = /cut|lose|fat|kurus/.test(gl);
  const isBulk = /bulk|gain|muscle|otot|tambah/.test(gl);
  const cal = isCut ? Math.max(g === "male" ? 1500 : 1200, tdee - 450) : isBulk ? tdee + 350 : tdee;
  const p = Math.round(w * (isBulk ? 2.0 : 1.8));
  const f = Math.round((cal * 0.25) / 9);
  const cb = Math.max(50, Math.round((cal - p * 4 - f * 9) / 4));
  const wks = Math.max(1, Math.round(Math.abs(w - tw) / 0.5));
  const eta = (!isCut && !isBulk && Math.abs(w - tw) < 0.5) ? "Maintained" : `~${wks} wks`;

  s.g = { c: cal, p, cb, f };
  s.waterGoal = Math.round(w * 35);
  s.aiStats = { bmi, maintenance: tdee, timeline: eta };
  save();

  const box = document.getElementById("aiPlanBox");
  box.style.display = "block";
  box.innerText = `🎯 Daily Target: ${cal} kcal • ${p}g P • ${cb}g C • ${f}g F\n⏳ Generating Malaysian diet tips...`;

  try {
    const tips = await callGemini([{ text: `Malaysian nutritionist replying in ${i18n[s.lang || "en"].tone}. User goal: "${gl}" (${cal} kcal/day, ${p}g protein, maintenance ${tdee} kcal, ${w}kg -> ${tw}kg). Give ONLY 3 short, practical bullet points of Malaysian food advice for this exact calorie target.` }]);
    s.aiPlan = `🎯 Daily Target: ${cal} kcal • ${p}g P • ${cb}g C • ${f}g F\n\n${tips}`;
    box.innerHTML = fmtAI(s.aiPlan); save();
    save();
  } catch (e) {
    s.aiPlan = `🎯 Daily Target: ${cal} kcal • ${p}g P • ${cb}g C • ${f}g F`;
    box.innerText = s.aiPlan;
    save();
  }
}

let timerInt = null;
function startTimer(sec) {
  clearInterval(timerInt); let left = sec; const disp = document.getElementById("timerDisplay");
  const tick = () => {
    if (disp) disp.innerText = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
    if (left <= 0) { clearInterval(timerInt); if (disp) disp.innerText = "DONE! 🔥"; if (navigator.vibrate) navigator.vibrate([300, 150, 300]); }
    left--;
  };
  tick(); timerInt = setInterval(tick, 1000);
}
function stopTimer() { clearInterval(timerInt); const disp = document.getElementById("timerDisplay"); if (disp) disp.innerText = "01:30"; }
function quickEx(n, d) { s.w.push({ n, d }); save(); }

async function genWorkout() {
  const box = document.getElementById("aiWorkList"), loc = document.getElementById("wLoc").value, focus = document.getElementById("wFocus").value;
  box.innerHTML = `<div class="muted">⏳ Building ${focus} routine...</div>`;
  try {
    const raw = await callGemini([{ text: `Malaysian fitness coach in ${i18n[s.lang || "en"].tone}. Create a 4-exercise ${focus} workout for ${loc}. Return ONLY JSON array: [{"name":"Exercise","sets":"3x12 • 60s rest"}]` }], true);
    const list = JSON.parse(raw.slice(raw.indexOf("["), raw.lastIndexOf("]") + 1));
    box.innerHTML = list.map(ex => `<div class="item"><div><b>${ex.name}</b><div class="muted">${ex.sets}</div></div><button class="act" onclick="quickEx('${ex.name.replace(/'/g, "")}','${ex.sets.replace(/'/g, "")}')">+ Log</button></div>`).join("");
  } catch (e) { box.innerHTML = `<div class="st">❌ ${e.message}</div>`; }
}

async function genWeekPlan() {
  const box = document.getElementById("weekPlanBox"), loc = document.getElementById("wLoc").value;
  const langRule = s.lang === "bm" ? "strictly in Bahasa Melayu Malaysia" : s.lang === "mg" ? "in natural Malaysian Manglish" : "strictly in clear English (do NOT use Malay words)";
  box.style.display = "block"; box.innerText = s.lang === "en" ? "⏳ Building 7-day weekly schedule..." : "⏳ Menjana jadual seminggu...";
  try {
    s.weekPlan = await callGemini([{ text: `You are MatCalories Workout Coach writing ${langRule}. Create a 7-day weekly workout schedule (Monday to Sunday) for ${loc} (${s.profile.w}kg -> ${s.profile.tw}kg, goal: ${s.profile.gl}). Format 1 clean line per day plus 1-2 rest days.` }]);
    box.innerHTML = fmtAI(s.weekPlan); save();
  } catch (e) { box.innerText = "❌ " + e.message; }
}

async function askCoach() {
  const q = document.getElementById("coachQ").value.trim(), box = document.getElementById("coachAns");
  if (!q) return alert("Type a workout question first!");
  box.style.display = "block"; box.innerText = "⏳ Coach is thinking...";
  try {
    box.innerHTML = fmtAI(await callGemini([{ text: `MatCalories Coach in ${i18n[s.lang || "en"].tone} (${document.getElementById("wLoc").value}). Answer concisely in 3 short bullet points: "${q}"` }]));
  } catch (e) { box.innerText = "❌ " + e.message; }
}

function shareFlex() {
  let c = 0, p = 0; s.f.forEach(x => { c += x.c; p += x.p; });
    const txt = `🔥 ${s.streak || 1}d Streak on MatCalories 🇲🇾\n🍽️ Today: ${c} / ${s.g.c} kcal • 💪 ${p}g Protein\n💧 Water: ${s.water || 0} ml\nTrack Malaysian food free: https://matcalories.vercel.app`;
  if (navigator.share) navigator.share({ title: "MatCalories 🇲🇾", text: txt });
  else { navigator.clipboard?.writeText(txt); alert("Copied!\n\n" + txt); }
}

function save() {
  let c = 0; s.f.forEach(x => { c += x.c; }); s.hist[todayStr] = c;
  localStorage.setItem("mc_v15", JSON.stringify(s));
  draw(); syncCloud();
}

function draw() {
  updateMetricsUI();
  let c = 0, p = 0, cb = 0, f = 0; s.f.forEach(x => { c += x.c; p += x.p; cb += x.cb || 0; f += x.f || 0; });
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
  set("streakPill", `🔥 ${s.streak || 1}d`);
  set("scanLeft", `${Math.max(0, 3 - s.scans)}/3 scans left`);
    set("cal", c);
  const pct = Math.min(100, Math.round((c / (s.g.c || 2000)) * 100));
  const ring = document.getElementById("ring");
  if (ring) {
        ring.style.background = `conic-gradient(#10b981 ${pct * 3.6}deg, #e2e8f0 0deg)`;
    const sp = ring.querySelector("span"); if (sp) sp.innerText = `of ${s.g.c} kcal`;
  }
    const mEls = document.querySelectorAll(".macros .m span:last-child, .macros .m b");
  if (mEls[0]) mEls[0].innerText = `${p} / ${s.g.p}g`;
  if (mEls[1]) mEls[1].innerText = `${cb} / ${s.g.cb}g`;
  if (mEls[2]) mEls[2].innerText = `${f} / ${s.g.f}g`;

  const wg = s.waterGoal || 2500; set("waterTxt", `${s.water || 0} / ${wg} ml`);
    set("rem", `Remaining: ${Math.max(0, (s.g.c || 2000) - c)} kcal • ${Math.max(0, (s.g.p || 120) - p)}g P`);
  const wf = document.getElementById("wFill"); if (wf) wf.style.width = Math.min(100, Math.round(((s.water || 0) / wg) * 100)) + "%";
  const fLog = document.getElementById("fLog");
  if (fLog) fLog.innerHTML = s.f.length ? s.f.map((x, i) => `<div class="item"><span>${x.n}</span><span>${x.c} kcal • ${x.p}g P <button class="fav-btn" onclick="saveFav(${i})">⭐</button><button class="act" onclick="editF(${i})">✎</button><button class="del" onclick="delF(${i})">×</button></span></div>`).join("") : "No meals yet.";
  const wLog = document.getElementById("wLog");
  if (wLog) wLog.innerHTML = s.w.length ? s.w.map((x, i) => `<div class="item"><span>${x.n} (${x.d})</span><button class="del" onclick="delW(${i})">×</button></div>`).join("") : "No workouts yet.";
  const favEl = document.getElementById("favList");
  if (favEl) favEl.innerHTML = s.favs.length ? s.favs.map((x, i) => `<div class="item"><span onclick="addF('${x.n.replace(/'/g, "")}',${x.c},${x.p},${x.cb || 0},${x.f || 0})" style="cursor:pointer;">+ ${x.n} (${x.c} kcal • ${x.p}g P)</span><button class="del" onclick="delFav(${i})">×</button></div>`).join("") : "Tap ⭐ on any logged meal to save it here.";
  if (s.weekPlan) { const wb = document.getElementById("weekPlanBox"); if (wb) { wb.style.display = "block"; wb.innerText = s.weekPlan; } }
  const chEl = document.getElementById("weekChart");
  if (chEl) {
    const days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = d.toLocaleDateString("en-CA"); days.push({ lbl: d.toLocaleDateString("en-US", { weekday: "narrow" }), cal: s.hist[k] || 0, w: s.weights[k] }); }
    const maxC = Math.max(s.g.c, ...days.map(x => x.cal), 500);
    chEl.innerHTML = days.map(d => `<div class="bar-col"><span class="bar-lbl">${d.w ? d.w + "k" : ""}</span><div class="bar" style="height:${Math.max(6, Math.round((d.cal / maxC) * 68))}px"></div><span class="bar-lbl">${d.lbl}</span></div>`).join("");
  }
  const u = i18n[s.lang || "en"];
  ["navScan", "navMeals", "navWork", "navGoal", "navSet"].forEach((id, i) => { const el = document.getElementById(id); if (el) el.innerHTML = u.nav[i]; });
      document.querySelectorAll("h2, label, button").forEach(el => {
    if (el.children.length === 0) {
      const raw = el.innerText.trim();
      const clean = raw.replace(/^[^\w+<]+/, "").trim();
      const prefix = raw.slice(0, raw.length - clean.length);
      if (u.map[raw]) el.innerText = u.map[raw];
      else if (u.map[clean]) el.innerText = prefix + u.map[clean];
    }
  });

}
draw();
["camIn", "galIn"].forEach(id => {
  const inp = document.getElementById(id);
  if (inp) inp.onchange = () => {
    const f = inp.files?.[0], prev = document.getElementById("prev");
    if (f && prev) { prev.src = URL.createObjectURL(f); prev.style.display = "block"; }
  };
});
const analyze = scan, scanFood = scan;
