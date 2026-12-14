const SB_URL = "https://kalgvsppkumkldovhpkf.supabase.co";
const SB_KEY = "sb_publishable_61UZ9gQwHu3kFg4V6gk22w_USrdhkdZ";
let sb = null, currentUser = null;

const sdk = document.createElement("script");
sdk.src = ["https:/", "cdn.jsdelivr.net", "npm", "@supabase", "supabase-js@2"].join("/");
sdk.onload = () => {
  sb = window.supabase.createClient(SB_URL, SB_KEY);
  sb.auth.onAuthStateChange(async (_e, session) => {
    const el = document.getElementById("authStatus"), bIn = document.getElementById("btnGoogle"), bOut = document.getElementById("btnLogout");
    currentUser = session?.user || null;
    if (el) {
      el.innerText = currentUser ? "Signed in: " + currentUser.email + " ☁️" : "Not signed in";
      bIn.style.display = currentUser ? "none" : "block";
      bOut.style.display = currentUser ? "block" : "none";
    }
    if (currentUser) {
      const { data } = await sb.from("user_data").select("state").eq("user_id", currentUser.id).maybeSingle();
      if (data?.state) { s = { ...s, ...data.state }; localStorage.setItem("mc_v15", JSON.stringify(s)); draw(); }
      else { syncCloud(); }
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

let s = JSON.parse(localStorage.getItem("mc_v15")) || {
  lang: "en", streak: 1, lastDate: todayStr, scanDate: todayStr, scansUsed: 0,
  water: 0, waterGoal: 2500, profile: { w: 65, tw: 60, h: 172, a: 17, g: "male", act: 1.55, gl: "cut" },
  aiPlan: "", g: { c: 2000, p: 120, cb: 230, f: 65 }, f: [], w: []
};
if (!s.profile) s.profile = { w: 65, tw: 60, h: 172, a: 17, g: "male", act: 1.55, gl: "cut" };
if (!s.waterGoal) s.waterGoal = Math.round(s.profile.w * 35);
if (s.scanDate !== todayStr) { s.scanDate = todayStr; s.scansUsed = 0; }
if (s.lastDate !== todayStr) {
  const diff = (new Date(todayStr) - new Date(s.lastDate)) / 86400000;
  s.streak = diff === 1 ? (s.streak || 1) + 1 : 1;
  s.lastDate = todayStr;
}

const i18n = {
  en: { desc: "Standard international fitness terms & clear English coaching.", sum: "Today's Summary", rst: "Reset", carb: "Carbs", fat: "Fat", wat: "💧 Water Intake", scn: "📸 AI Food Scanner", cam: "📷 Take Photo", gal: "🖼️ Gallery", goBtn: "Scan Meal with MatCalories AI", log: "🍽️ Today's Food Log", bdg: "💸 Budget <RM10 Meal Helper", bdgBtn: "Suggest 3 Meals Under RM10", qk: "⚡ Quick Tap Malaysian Staples", wrk: "💪 Workout Log", gl: "🎯 Body Profile & AI Plan", tone: "Clear English" },
  bm: { desc: "Antaramuka Bahasa Melayu penuh & nasihat pemakanan tempatan.", sum: "Ringkasan Hari Ini", rst: "Set Semula", carb: "Karbohidrat", fat: "Lemak", wat: "💧 Pengambilan Air", scn: "📸 Pengimbas Makanan AI", cam: "📷 Ambil Gambar", gal: "🖼️ Galeri", goBtn: "Imbas Makanan Dengan AI", log: "🍽️ Log Makanan Hari Ini", bdg: "💸 Cadangan Bajet <RM10", bdgBtn: "Cadang 3 Menu Bawah RM10", qk: "⚡ Menu Pantas Malaysia", wrk: "💪 Log Senaman", gl: "🎯 Profil Badan & Pelan AI", tone: "Bahasa Melayu" },
  mg: { desc: "Chill Malaysian gym-bro vibe (lah, steady, padu) for labels & AI coach.", sum: "Today's Macro Check", rst: "Reset Lah", carb: "Carbs", fat: "Fat / Minyak", wat: "💧 Water Check (Minum Air)", scn: "📸 Snap Your Makan", cam: "📷 Snap Photo", gal: "🖼️ From Gallery", goBtn: "Kira Calories Sekarang!", log: "🍽️ What You Makan Today", bdg: "💸 Bajet <RM10 Makan Helper", bdgBtn: "Suggest 3 Lauk Under RM10", qk: "⚡ Tap-Tap Lauk Malaysia", wrk: "💪 Gym / Workout Log", gl: "🎯 Body Profile & AI Coach", tone: "casual Malaysian Manglish (using words like lah, steady, bro, padu)" }
};

let chips = [], smallBase64 = null;
["wIn:w", "twIn:tw", "hIn:h", "aIn:a", "gIn:g", "actIn:act", "goalIn:gl"].forEach(pair => {
  const [id, k] = pair.split(":"); document.getElementById(id).value = s.profile[k];
});
document.getElementById("waterGoalIn").value = s.waterGoal;

function setLang(code) { s.lang = code; save(); }
function openSettings() { go("set", document.getElementById("navSet")); }
function updateWaterGoal() { s.waterGoal = Math.max(500, +document.getElementById("waterGoalIn").value || 2500); save(); }

function applyLang() {
  const code = s.lang || "en", t = i18n[code];
  ["en", "bm", "mg"].forEach(k => document.getElementById("seg-" + k).classList.toggle("active", k === code));
  document.getElementById("langDesc").innerText = t.desc;
  document.getElementById("lblSummary").innerText = t.sum; document.getElementById("btnReset").innerText = t.rst;
  document.getElementById("lblCarb").innerText = t.carb; document.getElementById("lblFat").innerText = t.fat;
  document.getElementById("lblWater").innerText = t.wat; document.getElementById("lblScan").innerText = t.scn;
  document.getElementById("btnCam").innerText = t.cam; document.getElementById("btnGal").innerText = t.gal;
  document.getElementById("btnScan").innerText = t.goBtn; document.getElementById("lblLog").innerText = t.log;
  document.getElementById("lblBudget").innerText = t.bdg; document.getElementById("btnBudget").innerText = t.bdgBtn;
  document.getElementById("lblQuick").innerText = t.qk; document.getElementById("lblWork").innerText = t.wrk;
  document.getElementById("lblGoal").innerText = t.gl;
}
function go(id, b) {
  document.querySelectorAll(".tab").forEach(x => x.classList.remove("on"));
  document.querySelectorAll(".nav button").forEach(x => x.classList.remove("on"));
  document.getElementById("t-" + id).classList.add("on"); b.classList.add("on");
}
function chip(el, t) { el.classList.toggle("on"); chips = chips.includes(t) ? chips.filter(x => x !== t) : chips.concat(t); }
function save() { localStorage.setItem("mc_v15", JSON.stringify(s)); draw(); }
function addWater(ml) { s.water = (s.water || 0) + ml; save(); }
function handlePick(e) {
  if (!e.target.files.length) return;
  const img = new Image();
  img.onload = () => {
    const scale = Math.min(800 / img.width, 1), canvas = document.createElement("canvas");
    canvas.width = img.width * scale; canvas.height = img.height * scale;
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
    smallBase64 = dataUrl.split(",").pop();
    const p = document.getElementById("prev"); p.src = dataUrl; p.style.display = "block";
  };
  img.src = URL.createObjectURL(e.target.files.item(0));
}
document.getElementById("camIn").onchange = handlePick;
document.getElementById("galIn").onchange = handlePick;

function addF(n, c, p, cb = 0, f = 0) { s.f.push({ n, c, p, cb, f }); save(); }
function editF(i) {
  const newC = prompt(`Edit calories for ${s.f[i].n}:`, s.f[i].c); if (newC === null) return;
  const newP = prompt(`Edit protein (g) for ${s.f[i].n}:`, s.f[i].p); if (newP === null) return;
  s.f[i].c = Math.max(0, +newC || 0); s.f[i].p = Math.max(0, +newP || 0); save();
}
function delF(i) { s.f.splice(i, 1); save(); }
function resetDay() { if (confirm("Reset today's food, water & workouts?")) { s.f = []; s.w = []; s.water = 0; save(); } }
function addW() {
  const n = document.getElementById("exN").value.trim(), d = document.getElementById("exD").value.trim();
  if (n && d) { s.w.push({ n, d }); document.getElementById("exN").value = ""; document.getElementById("exD").value = ""; save(); }
}
function delW(i) { s.w.splice(i, 1); save(); }
function updateMetricsUI() {
  const { w, tw, h, a, g, act, gl } = s.profile;
  const bmi = (w / ((h / 100) ** 2)).toFixed(1);
  const bmiCat = bmi < 18.5 ? "Underweight" : bmi < 23 ? "Normal" : bmi < 27.5 ? "Overweight" : "Obese";
  const tdee = Math.round(((10 * w) + (6.25 * h) - (5 * a) + (g === "male" ? 5 : -161)) * act);
  const diffKg = Math.abs(w - tw);
  document.getElementById("bmiVal").innerText = s.aiStats?.bmi || bmi;
  document.getElementById("bmiCat").innerText = bmiCat;
  document.getElementById("tdeeVal").innerText = (s.aiStats?.maintenance || tdee) + " kcal";
  document.getElementById("etaVal").innerText = s.aiStats?.timeline || (gl === "maintain" || diffKg === 0 ? "Maintained" : `~${Math.max(1, Math.round(diffKg / 0.5))} wks`);
  if (s.aiPlan) { const box = document.getElementById("aiPlanBox"); box.style.display = "block"; box.innerText = s.aiPlan; }
}
async function generateAIPlan() {
  const w = +document.getElementById("wIn").value || 65, tw = +document.getElementById("twIn").value || 65;
  const h = +document.getElementById("hIn").value || 172, a = +document.getElementById("aIn").value || 17;
  const g = document.getElementById("gIn").value, act = +document.getElementById("actIn").value || 1.55, gl = document.getElementById("glIn").value;
  s.profile = { w, tw, h, a, g, act, gl };
  const tdee = Math.round(((10 * w) + (6.25 * h) - (5 * a) + (g === "male" ? 5 : -161)) * act);
  let cal = gl === "cut" ? Math.max(g === "male" ? 1500 : 1200, tdee - 450) : gl === "bulk" ? tdee + 300 : tdee;
  let p = Math.round(w * 1.8), f = Math.round((cal * 0.25) / 9), cb = Math.round((cal - p * 4 - f * 9) / 4);
  s.g = { c: cal, p, cb, f }; s.waterGoal = Math.round(w * 35);
  const box = document.getElementById("aiPlanBox"); box.style.display = "block";
  box.innerText = "⏳ AI Coach is calculating your BMI, maintenance & timeline...";
  try {
    const tone = i18n[s.lang || "en"].tone;
    const res = await fetch("/api/gemini", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `You are a Malaysian fitness & nutrition coach replying in ${tone}. User: ${g}, ${a}yo, ${h}cm, ${w}kg -> ${tw}kg (goal: ${gl}, activity: ${act}). Return ONLY valid JSON: {"bmi":"${(w / ((h / 100) ** 2)).toFixed(1)}","maintenance":${tdee},"target_kcal":${cal},"target_protein":${p},"timeline":"~${Math.max(1, Math.round(Math.abs(w - tw) / 0.5))} wks","plan":"3 concise bullet points of Malaysian diet advice"}` }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });
    const txt = await res.text();
    let d; try { d = JSON.parse(txt); } catch { box.innerText = "❌ Server error: " + txt.slice(0, 60); return; }
    if (!res.ok) { box.innerText = "❌ " + (d.error?.message || d.error || res.status); return; }
    const raw = d.candidates.at(0).content.parts.at(0).text;
    const ai = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
    s.aiStats = { bmi: ai.bmi, maintenance: ai.maintenance, timeline: ai.timeline };
    if (ai.target_kcal) s.g.c = ai.target_kcal;
    if (ai.target_protein) s.g.p = ai.target_protein;
    s.aiPlan = `🎯 Daily Target: ${s.g.c} kcal • ${s.g.p}g Protein\n\n${ai.plan}`;
    box.innerText = s.aiPlan;
    save();
  } catch (e) { box.innerText = "❌ " + e.message; save(); }
}

function draw() {
  applyLang(); updateMetricsUI();
  let c = 0, p = 0, cb = 0, f = 0; s.f.forEach(x => { c += x.c; p += x.p; cb += x.cb; f += x.f; });
  document.getElementById("streakPill").innerText = `🔥 ${s.streak || 1}d`;
  document.getElementById("scanLeft").innerText = `${Math.max(0, 3 - (s.scansUsed || 0))}/3 scans left`;
  document.getElementById("cal").innerText = c; document.getElementById("calG").innerText = "/ " + s.g.c;
  document.getElementById("pro").innerText = `${p} / ${s.g.p}g`; document.getElementById("carb").innerText = `${cb} / ${s.g.cb}g`;
  document.getElementById("fat").innerText = `${f} / ${s.g.f}g`;
  document.getElementById("ring").style.setProperty("--pct", Math.min((c / s.g.c) * 360, 360) + "deg");
  const wg = s.waterGoal || 2500;
  document.getElementById("waterTxt").innerText = `${s.water || 0} / ${wg} ml`;
  document.getElementById("wFill").style.width = Math.min(((s.water || 0) / wg) * 100, 100) + "%";
  document.getElementById("rem").innerText = `Remaining: ${Math.max(0, s.g.c - c)} kcal • ${Math.max(0, s.g.p - p)}g P`;
  document.getElementById("fLog").innerHTML = s.f.length ? s.f.map((x, i) => `<div class="item"><span>${x.n}</span><span>${x.c} kcal • ${x.p}g P <button class="act" onclick="editF(${i})">✎</button><button class="del" onclick="delF(${i})">×</button></span></div>`).join("") : "No meals yet.";
  document.getElementById("wLog").innerHTML = s.w.length ? s.w.map((x, i) => `<div class="item"><span>${x.n}</span><span>${x.d} <button class="del" onclick="delW(${i})">×</button></span></div>`).join("") : "No workouts yet.";
}

async function scan() {
  const st = document.getElementById("st");
  if ((s.scansUsed || 0) >= 3) { st.innerText = "⚠️ Daily limit reached (3/3 scans used today)."; return; }
  const extra = [document.getElementById("note").value.trim()].concat(chips).filter(Boolean).join(", ");
  if (!smallBase64) { st.innerText = "⚠️ Take a photo or pick from gallery first!"; return; }
  st.innerText = "⏳ Analyzing meal...";
  try {
    const tone = i18n[s.lang || "en"].tone;
    const res = await fetch("/api/gemini", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Expert Malaysian dietitian (MyFCD) replying in ${tone}. Analyze meal & notes: "${extra || 'standard hawker serving'}". Do NOT underestimate hidden oil, santan, sugar, or large portions. Return ONLY JSON: {"name":"Dish Name","details":"short breakdown in ${tone}","calories":0,"protein":0,"carbs":0,"fat":0}` }, { inline_data: { mime_type: "image/jpeg", data: smallBase64 } }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });
    const txt = await res.text(); let d; try { d = JSON.parse(txt); } catch { st.innerText = "❌ Server error: " + txt.slice(0, 60); return; }
    if (!res.ok) { st.innerText = "❌ " + (d.error?.message || d.error || res.status); return; }
    const raw = d.candidates.at(0).content.parts.at(0).text;
    const m = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
    s.scansUsed = (s.scansUsed || 0) + 1;
    addF(m.name, +m.calories || 0, +m.protein || 0, +m.carbs || 0, +m.fat || 0);
    st.innerText = `✅ Added ${m.name} (${m.calories} kcal, ${m.protein}g P) — ${m.details || ''}`;
  } catch (e) { st.innerText = "❌ " + e.message; }
}

async function budget() {
  const b = document.getElementById("bBox"); let c = 0, p = 0; s.f.forEach(x => { c += x.c; p += x.p; });
  b.style.display = "block"; b.innerText = "⏳ Finding <RM10 meals...";
  try {
    const tone = i18n[s.lang || "en"].tone;
    const res = await fetch("/api/gemini", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: `Malaysian fitness coach replying in ${tone}: user has ${Math.max(150, s.g.c - c)} kcal & ${Math.max(10, s.g.p - p)}g P left. Give 3 realistic Malaysian meals under RM10 (mamak/chap fan/KK Mart) with price, kcal, and protein.` }] }] })
    });
    const txt = await res.text(); let d; try { d = JSON.parse(txt); } catch { b.innerText = "❌ Server error: " + txt.slice(0, 60); return; }
    b.innerText = res.ok ? d.candidates.at(0).content.parts.at(0).text.trim() : "❌ " + (d.error?.message || d.error || res.status);
  } catch (e) { b.innerText = "❌ " + e.message; }
}
draw();
let timerInt = null;
function startTimer(sec) {
  clearInterval(timerInt);
  let left = sec;
  const disp = document.getElementById("timerDisplay");
  const tick = () => {
    const m = String(Math.floor(left / 60)).padStart(2, "0");
    const sc = String(left % 60).padStart(2, "0");
    disp.innerText = `${m}:${sc}`;
    if (left <= 0) {
      clearInterval(timerInt);
      disp.innerText = "DONE! 🔥";
      if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
    }
    left--;
  };
  tick();
  timerInt = setInterval(tick, 1000);
}
function stopTimer() {
  clearInterval(timerInt);
  document.getElementById("timerDisplay").innerText = "01:30";
}
function quickEx(n, d) {
  s.w.push({ n, d });
  save();
}
async function genWorkout() {
  const box = document.getElementById("aiWorkList");
  const loc = document.getElementById("wLoc").value;
  const focus = document.getElementById("wFocus").value;
  box.innerHTML = `<div class="muted">⏳ Building your ${focus} routine...</div>`;
  try {
    const tone = i18n[s.lang || "en"].tone;
    const res = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are a Malaysian fitness coach replying in ${tone}. Create a 4-exercise ${focus} workout for ${loc}. Return ONLY valid JSON array: [{"name":"Exercise Name","sets":"3x12 • 60s rest"}]`
          }]
        }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });
    const txt = await res.text();
    let d;
    try { d = JSON.parse(txt); } catch { box.innerHTML = `<div class="st">❌ Server error: ${txt.slice(0, 60)}</div>`; return; }
    if (!res.ok) { box.innerHTML = `<div class="st">❌ ${d.error?.message || d.error || res.status}</div>`; return; }
    const raw = d.candidates.at(0).content.parts.at(0).text;
    const list = JSON.parse(raw.slice(raw.indexOf("["), raw.lastIndexOf("]") + 1));
    box.innerHTML = list.map(ex => `<div class="item"><div><b>${ex.name}</b><div class="muted">${ex.sets}</div></div><button class="act" onclick="quickEx('${ex.name.replace(/'/g, "")}','${ex.sets.replace(/'/g, "")}')">+ Log</button></div>`).join("");
  } catch (e) { box.innerHTML = `<div class="st">❌ ${e.message}</div>`; }
}
if (!s.favs) s.favs = [];
if (!s.hist) s.hist = {};
if (!s.weights) s.weights = {};

const origSave = save;
save = function () {
  let c = 0;
  s.f.forEach(x => { c += x.c; });
  s.hist[todayStr] = c;
  origSave();
  renderFavs();
  renderChart();
  syncCloud();
};

function saveFav(i) {
  const m = s.f[i];
  if (!m) return;
  if (!s.favs.some(x => x.n === m.n)) {
    s.favs.push({ n: m.n, c: m.c, p: m.p, cb: m.cb || 0, f: m.f || 0 });
    save();
  }
}
function delFav(i) { s.favs.splice(i, 1); save(); }

function renderFavs() {
  const el = document.getElementById("favList");
  if (!el) return;
  el.innerHTML = s.favs.length
    ? s.favs.map((x, i) => `<div class="item"><span onclick="addF('${x.n.replace(/'/g, "")}',${x.c},${x.p},${x.cb},${x.f})" style="cursor:pointer;">+ ${x.n} (${x.c} kcal • ${x.p}g P)</span><button class="del" onclick="delFav(${i})">×</button></div>`).join("")
    : "Tap ⭐ on any logged meal to save it here.";
}

function logWeight() {
  const val = parseFloat(document.getElementById("logWIn").value);
  if (!val || val < 25 || val > 250) return alert("Enter a valid weight in kg");
  s.weights[todayStr] = val;
  s.profile.w = val;
  document.getElementById("wIn").value = val;
  document.getElementById("logWIn").value = "";
  save();
}

function renderChart() {
  const el = document.getElementById("weekChart");
  if (!el) return;
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const k = d.toLocaleDateString("en-CA");
    days.push({ lbl: d.toLocaleDateString("en-US", { weekday: "narrow" }), cal: s.hist[k] || 0, w: s.weights[k] });
  }
  const maxC = Math.max(s.g.c, ...days.map(x => x.cal), 500);
  el.innerHTML = days.map(d => {
    const h = Math.max(6, Math.round((d.cal / maxC) * 68));
    return `<div class="bar-col"><span class="bar-lbl">${d.w ? d.w + "k" : ""}</span><div class="bar" style="height:${h}px"></div><span class="bar-lbl">${d.lbl}</span></div>`;
  }).join("");
}

function shareFlex() {
  let c = 0, p = 0; s.f.forEach(x => { c += x.c; p += x.p; });
  const txt = `🔥 ${s.streak || 1}d Streak on MatCalories 🇲🇾\n🍽️ Today: ${c} / ${s.g.c} kcal • 💪 ${p}g Protein\n💧 Water: ${s.water || 0} ml\nTrack Malaysian food free: https://vercel.app`;
  if (navigator.share) navigator.share({ title: "MatCalories 🇲🇾", text: txt });
  else { navigator.clipboard?.writeText(txt); alert("Copied summary to clipboard!\n\n" + txt); }
}

const origDraw = draw;
draw = function () {
  origDraw();
  document.getElementById("fLog").innerHTML = s.f.length
    ? s.f.map((x, i) => `<div class="item"><span>${x.n}</span><span>${x.c} kcal • ${x.p}g P <button class="fav-btn" onclick="saveFav(${i})">⭐</button><button class="act" onclick="editF(${i})">✎</button><button class="del" onclick="delF(${i})">×</button></span></div>`).join("")
    : "No meals yet.";
  renderFavs();
  renderChart();
};
draw();
if (s.weekPlan) {
  const wb = document.getElementById("weekPlanBox");
  if (wb) { wb.style.display = "block"; wb.innerText = s.weekPlan; }
}

async function genWeekPlan() {
  const box = document.getElementById("weekPlanBox");
  const loc = document.getElementById("wLoc").value;
  box.style.display = "block";
  box.innerText = "⏳ Building your 7-day Jadual Seminggu...";
  try {
    const tone = i18n[s.lang || "en"].tone;
    const { w, tw, gl } = s.profile;
    const res = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are MatCalories AI Workout Coach replying in ${tone}. Create a crisp 7-day weekly workout schedule (Mon–Sun / Isnin–Ahad) for ${loc}. User: ${w}kg -> ${tw}kg (goal: ${gl}). Format each day cleanly on 1 line with target muscles & key exercises, plus 1–2 active rest days.`
          }]
        }]
      })
    });
    const txt = await res.text();
    let d; try { d = JSON.parse(txt); } catch { box.innerText = "❌ Server error: " + txt.slice(0, 60); return; }
    if (!res.ok) { box.innerText = "❌ " + (d.error?.message || d.error || res.status); return; }
    s.weekPlan = d.candidates.at(0).content.parts.at(0).text.trim();
    box.innerText = s.weekPlan;
    save();
  } catch (e) { box.innerText = "❌ " + e.message; }
}

async function askCoach() {
  if (!s.favs) s.favs = [];
if (!s.hist) s.hist = {};
if (!s.weights) s.weights = {};
if (s.weekPlan) { const wb = document.getElementById("weekPlanBox"); if (wb) { wb.style.display = "block"; wb.innerText = s.weekPlan; } }

function saveFav(i) {
  const m = s.f[i];
  if (m && !s.favs.some(x => x.n === m.n)) { s.favs.push({ n: m.n, c: m.c, p: m.p, cb: m.cb || 0, f: m.f || 0 }); save(); }
}
function delFav(i) { s.favs.splice(i, 1); save(); }

function addManualMeal() {
  const n = document.getElementById("mName").value.trim(), c = parseInt(document.getElementById("mCal").value) || 0, p = parseInt(document.getElementById("mPro").value) || 0;
  if (!n || c <= 0) return alert("Enter food name and calories!");
  addF(n, c, p, 0, 0);
  document.getElementById("mName").value = ""; document.getElementById("mCal").value = ""; document.getElementById("mPro").value = "";
}

function logWeight() {
  const val = parseFloat(document.getElementById("logWIn").value);
  if (!val || val < 25 || val > 250) return alert("Enter a valid weight in kg");
  s.weights[todayStr] = val; s.profile.w = val;
  document.getElementById("wIn").value = val; document.getElementById("logWIn").value = "";
  save();
}

function shareFlex() {
  let c = 0, p = 0; s.f.forEach(x => { c += x.c; p += x.p; });
  const txt = `🔥 ${s.streak || 1}d Streak on MatCalories 🇲🇾\n🍽️ Today: ${c} / ${s.g.c} kcal • 💪 ${p}g Protein\n💧 Water: ${s.water || 0} ml\nTrack Malaysian food free: https://vercel.app`;
  if (navigator.share) navigator.share({ title: "MatCalories 🇲🇾", text: txt });
  else { navigator.clipboard?.writeText(txt); alert("Copied!\n\n" + txt); }
}

const fullUi = {
  en: { nav: ["📸<br>Scan", "🍜<br>Meals", "💪<br>Workout", "🎯<br>Goals", "⚙<br>Settings"], map: { "✍️ Tambah Makanan Manual": "✍️ Manual Meal Entry", "✍️ Key-In Makan Sendiri": "✍️ Manual Meal Entry", "+ Tambah": "+ Add Meal", "+ Masuk Log": "+ Add Meal", "⚡ Makanan Harian Malaysia": "⚡ Quick Tap Malaysian Staples", "⚡ Tap Terus Menu Mamak/Lokal": "⚡ Quick Tap Malaysian Staples", "🍽️ Rekod Makanan Hari Ini": "🍽️ Today's Food Log", "🍽️ Apa Kau Makan Hari Ni": "🍽️ Today's Food Log", "💪 Rekod Senaman Hari Ini": "💪 Today's Workout Log", "💪 Workout Kau Hari Ni": "💪 Today's Workout Log", "⏱️ Pemasa Rehat": "⏱️ Rest Timer", "⏱️ Timer Rehat Set": "⏱️ Rest Timer", "🤖 Pembantu Senaman AI": "🤖 AI Workout Assistant", "🤖 AI Coach Gym & Rumah": "🤖 AI Workout Assistant", "Log Senaman": "Log Exercise", "Masuk Log Workout": "Log Exercise", "Berat Semasa (kg)": "Current Weight (kg)", "Berat Target (kg)": "Target Weight (kg)", "Umur": "Age", "Tinggi (cm)": "Height (cm)", "Jantina": "Gender", "Matlamat": "Goal", "✨ Kira & Dapatkan Pelan AI": "✨ Calculate & Get AI Nutrition Plan", "⚖️ Log Berat Hari Ini (kg)": "⚖️ Log Today's Weight (kg)", "Simpan Berat": "Save Weight" } },
  bm: { nav: ["📸<br>Imbas", "🍜<br>Makanan", "💪<br>Senaman", "🎯<br>Sasaran", "⚙<br>Tetapan"], map: { "✍️ Manual Meal Entry": "✍️ Tambah Makanan Manual", "✍️ Key-In Makan Sendiri": "✍️ Tambah Makanan Manual", "+ Add Meal": "+ Tambah", "+ Masuk Log": "+ Tambah", "⚡ Quick Tap Malaysian Staples": "⚡ Makanan Harian Malaysia", "⚡ Tap Terus Menu Mamak/Lokal": "⚡ Makanan Harian Malaysia", "🍽️ Today's Food Log": "🍽️ Rekod Makanan Hari Ini", "🍽️ Apa Kau Makan Hari Ni": "🍽️ Rekod Makanan Hari Ini", "💪 Today's Workout Log": "💪 Rekod Senaman Hari Ini", "💪 Workout Kau Hari Ni": "💪 Rekod Senaman Hari Ini", "⏱️ Rest Timer": "⏱️ Pemasa Rehat", "⏱️ Timer Rehat Set": "⏱️ Pemasa Rehat", "🤖 AI Workout Assistant": "🤖 Pembantu Senaman AI", "🤖 AI Coach Gym & Rumah": "🤖 Pembantu Senaman AI", "Log Exercise": "Log Senaman", "Masuk Log Workout": "Log Senaman", "Current Weight (kg)": "Berat Semasa (kg)", "Target Weight (kg)": "Berat Target (kg)", "Age": "Umur", "Height (cm)": "Tinggi (cm)", "Gender": "Jantina", "Goal": "Matlamat", "✨ Calculate & Get AI Nutrition Plan": "✨ Kira & Dapatkan Pelan AI", "⚖️ Log Today's Weight (kg)": "⚖️ Log Berat Hari Ini (kg)", "Save Weight": "Simpan Berat" } },
  mg: { nav: ["📸<br>Snap", "🍜<br>Makan", "💪<br>Gym", "🎯<br>Target", "⚙<br>Setting"], map: { "✍️ Manual Meal Entry": "✍️ Key-In Makan Sendiri", "✍️ Tambah Makanan Manual": "✍️ Key-In Makan Sendiri", "+ Add Meal": "+ Masuk Log", "+ Tambah": "+ Masuk Log", "⚡ Quick Tap Malaysian Staples": "⚡ Tap Terus Menu Mamak/Lokal", "⚡ Makanan Harian Malaysia": "⚡ Tap Terus Menu Mamak/Lokal", "🍽️ Today's Food Log": "🍽️ Apa Kau Makan Hari Ni", "🍽️ Rekod Makanan Hari Ini": "🍽️ Apa Kau Makan Hari Ni", "💪 Today's Workout Log": "💪 Workout Kau Hari Ni", "💪 Rekod Senaman Hari Ini": "💪 Workout Kau Hari Ni", "⏱️ Rest Timer": "⏱️ Timer Rehat Set", "⏱️ Pemasa Rehat": "⏱️ Timer Rehat Set", "🤖 AI Workout Assistant": "🤖 AI Coach Gym & Rumah", "🤖 Pembantu Senaman AI": "🤖 AI Coach Gym & Rumah", "Log Exercise": "Masuk Log Workout", "Log Senaman": "Masuk Log Workout", "Current Weight (kg)": "Berat Sekarang (kg)", "Target Weight (kg)": "Target Berat (kg)", "Age": "Umur", "Height (cm)": "Tinggi (cm)", "Gender": "Jantina", "Goal": "Goal Kau", "✨ Calculate & Get AI Nutrition Plan": "✨ Kira & Bagi Pelan Makan AI", "⚖️ Log Today's Weight (kg)": "⚖️ Log Berat Hari Ni (kg)", "Save Weight": "Simpan Berat" } }
};

const baseSave = save;
save = function () {
  try {
    let c = 0; (s.f || []).forEach(x => { c += x.c; });
    if (!s.hist) s.hist = {};
    s.hist[todayStr] = c;
  } catch (e) {}
  baseSave();
  try { syncCloud(); } catch (e) {}
};

const baseDraw = draw;
draw = function () {
  try { baseDraw(); } catch (e) { console.error(e); }
  try {
    const fLog = document.getElementById("fLog");
    if (fLog) fLog.innerHTML = (s.f && s.f.length)
      ? s.f.map((x, i) => `<div class="item"><span>${x.n}</span><span>${x.c} kcal • ${x.p}g P <button class="fav-btn" onclick="saveFav(${i})">⭐</button><button class="act" onclick="editF(${i})">✎</button><button class="del" onclick="delF(${i})">×</button></span></div>`).join("")
      : "No meals yet.";
    const favEl = document.getElementById("favList");
    if (favEl) favEl.innerHTML = (s.favs && s.favs.length) ? s.favs.map((x, i) => `<div class="item"><span onclick="addF('${x.n.replace(/'/g, "")}',${x.c},${x.p},${x.cb || 0},${x.f || 0})" style="cursor:pointer;">+ ${x.n} (${x.c} kcal • ${x.p}g P)</span><button class="del" onclick="delFav(${i})">×</button></div>`).join("") : "Tap ⭐ on any logged meal to save it here.";
    const chEl = document.getElementById("weekChart");
    if (chEl) {
      const days = [];
      for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = d.toLocaleDateString("en-CA"); days.push({ lbl: d.toLocaleDateString("en-US", { weekday: "narrow" }), cal: (s.hist && s.hist[k]) || 0, w: s.weights && s.weights[k] }); }
      const maxC = Math.max(s.g.c, ...days.map(x => x.cal), 500);
      chEl.innerHTML = days.map(d => `<div class="bar-col"><span class="bar-lbl">${d.w ? d.w + "k" : ""}</span><div class="bar" style="height:${Math.max(6, Math.round((d.cal / maxC) * 68))}px"></div><span class="bar-lbl">${d.lbl}</span></div>`).join("");
    }
    const u = fullUi[s.lang || "en"];
    ["navScan", "navMeals", "navWork", "navGoal", "navSet"].forEach((id, i) => { const el = document.getElementById(id); if (el) el.innerHTML = u.nav[i]; });
    document.querySelectorAll("h2, label, button").forEach(el => { if (el.children.length === 0) { const t = el.innerText.trim(); if (u.map[t]) el.innerText = u.map[t]; } });
  } catch (e) { console.error(e); }
};
draw();
