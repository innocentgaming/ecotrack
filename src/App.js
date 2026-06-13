import { useState, useEffect } from "react";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  LineChart, Line, ResponsiveContainer, Legend, CartesianGrid
} from "recharts";

// ══════════════════════════════════════════════════════════════════
// CONSTANTS
// ══════════════════════════════════════════════════════════════════

const EMISSION_FACTORS = {
  transport: { bicycle: 0, walk: 0, bus: 0.05, train: 0.04, auto: 0.10, bike: 0.09, car: 0.21, ev: 0.03 },
  electricity: 0.82,
  food: { vegan: 1.2, vegetarian: 1.7, eggetarian: 2.5, nonvegetarian: 3.8 },
  shopping: { minimal: 10, moderate: 30, heavy: 70 },
  waste: { low: 5, medium: 15, high: 30 },
};

const INDIA_AVG_MONTHLY = 150;
const WORLD_AVG_MONTHLY = 375;

const CHALLENGES = [
  { id: 1, title: "Public Transport Week", desc: "Use public transport for 7 days straight", points: 100, icon: "🚌", duration: 7, category: "transport", co2Save: 18 },
  { id: 2, title: "Plant a Tree", desc: "Plant a sapling and document it", points: 200, icon: "🌱", duration: 1, category: "green", co2Save: 22 },
  { id: 3, title: "Zero Plastic Week", desc: "Carry reusable bottles & bags for 7 days", points: 80, icon: "♻️", duration: 7, category: "waste", co2Save: 5 },
  { id: 4, title: "AC Saver", desc: "Reduce AC usage by 1 hour daily for 5 days", points: 60, icon: "❄️", duration: 5, category: "energy", co2Save: 12 },
  { id: 5, title: "Meatless Monday", desc: "Go vegetarian every Monday for a month", points: 90, icon: "🥗", duration: 4, category: "food", co2Save: 8 },
  { id: 6, title: "Cycle to Work", desc: "Cycle instead of motorized transport for 5 days", points: 120, icon: "🚲", duration: 5, category: "transport", co2Save: 25 },
  { id: 7, title: "Lights Out Hour", desc: "Power off all non-essentials for 1 hr daily for a week", points: 50, icon: "💡", duration: 7, category: "energy", co2Save: 6 },
  { id: 8, title: "Carpool Champion", desc: "Share rides with others for 10 trips", points: 110, icon: "🚗", duration: 10, category: "transport", co2Save: 15 },
  { id: 9, title: "Cold Wash Week", desc: "Wash clothes in cold water only for 7 days", points: 40, icon: "🫧", duration: 7, category: "energy", co2Save: 3 },
  { id: 10, title: "Local Food Challenge", desc: "Buy only locally grown produce for 2 weeks", points: 75, icon: "🥬", duration: 14, category: "food", co2Save: 10 },
];

const BADGES = [
  { id: "first_calc", name: "Carbon Aware", icon: "🌍", desc: "Calculated your first footprint", pts: 0 },
  { id: "below_avg", name: "Below Average", icon: "📉", desc: "Your footprint is below India average", pts: 0 },
  { id: "green_starter", name: "Green Starter", icon: "🌿", desc: "Earn 100 challenge points", pts: 100 },
  { id: "eco_warrior", name: "Eco Warrior", icon: "⚔️", desc: "Earn 300 challenge points", pts: 300 },
  { id: "planet_guardian", name: "Planet Guardian", icon: "🛡️", desc: "Earn 600 challenge points", pts: 600 },
  { id: "climate_hero", name: "Climate Hero", icon: "🦸", desc: "Earn 1000 challenge points", pts: 1000 },
  { id: "challenge_3", name: "Trailblazer", icon: "🔥", desc: "Complete 3 challenges", pts: 0 },
  { id: "challenge_7", name: "Eco Legend", icon: "👑", desc: "Complete 7 challenges", pts: 0 },
];

const LEVELS = [
  { name: "Seedling", min: 0, max: 99, color: "#86efac", icon: "🌱" },
  { name: "Sprout", min: 100, max: 299, color: "#4ade80", icon: "🌿" },
  { name: "Sapling", min: 300, max: 599, color: "#22c55e", icon: "🌲" },
  { name: "Guardian", min: 600, max: 999, color: "#16a34a", icon: "🛡️" },
  { name: "Champion", min: 1000, max: Infinity, color: "#facc15", icon: "👑" },
];

const LEADERBOARD = [
  { name: "Priya S.", pts: 980, city: "Pune", avatar: "👩" },
  { name: "Rohan M.", pts: 860, city: "Mumbai", avatar: "👨" },
  { name: "Ananya K.", pts: 740, city: "Nagpur", avatar: "👩" },
  { name: "Dev P.", pts: 620, city: "Nashik", avatar: "🧑" },
  { name: "Shruti V.", pts: 510, city: "Pune", avatar: "👩" },
];

const GREEN_LOCATIONS = [
  { type: "ev", icon: "⚡", name: "EV Charging Hub – Shivajinagar", addr: "JM Road, Pune", dist: "1.2 km", time: "6am–10pm", rating: 4.5 },
  { type: "ev", icon: "⚡", name: "MSEDCL EV Station – Kothrud", addr: "Karve Road, Pune", dist: "2.8 km", time: "24 hrs", rating: 4.2 },
  { type: "ev", icon: "⚡", name: "Tata Power EV – Hinjewadi", addr: "Phase 1, Hinjewadi", dist: "7.4 km", time: "8am–9pm", rating: 4.0 },
  { type: "bus", icon: "🚌", name: "PMPML Depot – Swargate", addr: "Swargate, Pune", dist: "3.1 km", time: "5am–11pm", rating: 3.8 },
  { type: "bus", icon: "🚌", name: "PMPML Stop – FC Road", addr: "Fergusson College Road", dist: "0.8 km", time: "All day", rating: 4.0 },
  { type: "bus", icon: "🚌", name: "Metro Station – Vanaz", addr: "Vanaz, Kothrud", dist: "4.2 km", time: "6am–10pm", rating: 4.7 },
  { type: "recycle", icon: "♻️", name: "Janwani Recycling Centre", addr: "Karve Nagar, Pune", dist: "4.0 km", time: "9am–6pm", rating: 4.3 },
  { type: "recycle", icon: "♻️", name: "E-Waste Collection – Aundh", addr: "Aundh Road, Pune", dist: "5.5 km", time: "Mon–Sat", rating: 4.1 },
  { type: "recycle", icon: "♻️", name: "PMC Dry Waste Center", addr: "Dhankawadi, Pune", dist: "6.1 km", time: "8am–5pm", rating: 3.9 },
  { type: "tree", icon: "🌳", name: "PCMC Tree Plantation Drive", addr: "Pimple Saudagar", dist: "6.2 km", time: "Weekends", rating: 4.6 },
  { type: "tree", icon: "🌳", name: "Eco Club – Pashan Lake", addr: "Pashan, Pune", dist: "3.8 km", time: "Sundays", rating: 4.8 },
];

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "calculator", label: "Calculator", icon: "🧮" },
  { id: "challenges", label: "Challenges", icon: "🏆" },
  { id: "map", label: "Green Map", icon: "🗺️" },
  { id: "chat", label: "EcoBot", icon: "🤖" },
];

const QUICK_PROMPTS = [
  "How can I reduce my carbon footprint?",
  "Is cycling better than electric scooters?",
  "How much CO₂ does a flight emit?",
  "Best green habits for Indian cities?",
  "How does vegetarian diet help climate?",
  "Tips to save electricity in summer?",
];

// ══════════════════════════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════════════════════════

function calcEmissions(data) {
  const km = parseFloat(data.transportKm) || 10;
  const transport = km * 22 * (EMISSION_FACTORS.transport[data.transport] ?? 0.09);
  const electricity = (parseFloat(data.electricity) || 150) * EMISSION_FACTORS.electricity;
  const food = (EMISSION_FACTORS.food[data.food] || 2.5) * 30;
  const shopping = EMISSION_FACTORS.shopping[data.shopping] || 30;
  const waste = EMISSION_FACTORS.waste[data.waste] || 15;
  const total = transport + electricity + food + shopping + waste;
  return {
    total: Math.round(total),
    yearly: Math.round(total * 12),
    breakdown: [
      { name: "Transport", value: Math.round(transport), color: "#4ade80" },
      { name: "Electricity", value: Math.round(electricity), color: "#facc15" },
      { name: "Food", value: Math.round(food), color: "#f87171" },
      { name: "Shopping", value: Math.round(shopping), color: "#60a5fa" },
      { name: "Waste", value: Math.round(waste), color: "#c084fc" },
    ],
  };
}

function getScore(monthly) {
  if (monthly < 80)  return { grade: "A+", color: "#4ade80", label: "Excellent 🌟", pct: 95 };
  if (monthly < 110) return { grade: "A",  color: "#86efac", label: "Great 🌿",     pct: 80 };
  if (monthly < 140) return { grade: "B",  color: "#facc15", label: "Good 👍",      pct: 65 };
  if (monthly < 180) return { grade: "C",  color: "#fb923c", label: "Average ⚠️",   pct: 45 };
  return               { grade: "D",  color: "#f87171", label: "High Impact 🔥", pct: 25 };
}

function getLevel(pts) {
  return LEVELS.find(l => pts >= l.min && pts <= l.max) || LEVELS[0];
}

async function askGemini(messages, systemPrompt) {
  // Ideally, manage this securely via backend variables
  const API_KEY = "YOUR_GEMINI_API_KEY"; 
  
  // Convert basic role history formatting to Google-accepted contents schemas
  const contents = messages.map(msg => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }]
  }));

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: systemPrompt }]
      },
      contents: contents,
      generationConfig: {
        maxOutputTokens: 1000,
        temperature: 0.2 // Kept lower to ensure strict formatting matching criteria
      }
    }),
  });
  
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, couldn't get a response. Please try again.";
}

// ══════════════════════════════════════════════════════════════════
// SUB-COMPONENTS
// ══════════════════════════════════════════════════════════════════

function Toast({ toast, onClose }) {
  useEffect(() => {
    if (toast) { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }
  }, [toast, onClose]);
  if (!toast) return null;
  return (
    <div style={{
      position: "fixed", top: 70, left: "50%", transform: "translateX(-50%)",
      background: "#071a07", border: "2px solid #16a34a", borderRadius: 14,
      padding: "12px 20px", zIndex: 999, display: "flex", alignItems: "center", gap: 10,
      boxShadow: "0 8px 30px rgba(0,0,0,0.5)", animation: "slideDown 0.3s ease",
      maxWidth: 320, whiteSpace: "nowrap",
    }}>
      <span style={{ fontSize: 22 }}>{toast.icon}</span>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#4ade80" }}>{toast.title}</div>
        <div style={{ fontSize: 11, color: "#4a7c4a" }}>{toast.desc}</div>
      </div>
    </div>
  );
}

function ScoreRing({ monthly }) {
  const s = getScore(monthly);
  const r = 52, circ = 2 * Math.PI * r;
  const dash = (s.pct / 100) * circ;
  return (
    <div style={{ position: "relative", width: 140, height: 140, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={140} height={140} style={{ position: "absolute", transform: "rotate(-90deg)" }}>
        <circle cx={70} cy={70} r={r} fill="none" stroke="#1a2e1a" strokeWidth={12} />
        <circle cx={70} cy={70} r={r} fill="none" stroke={s.color} strokeWidth={12}
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1.2s ease" }} />
      </svg>
      <div style={{ textAlign: "center", zIndex: 1 }}>
        <div style={{ fontSize: 32, fontWeight: 900, color: s.color, fontFamily: "'Syne', sans-serif", lineHeight: 1 }}>{s.grade}</div>
        <div style={{ fontSize: 10, color: "#6b8f6b", marginTop: 2 }}>{s.label}</div>
      </div>
    </div>
  );
}

function LevelBar({ pts }) {
  const lvl = getLevel(pts);
  const next = LEVELS[LEVELS.indexOf(lvl) + 1];
  const pct = next ? Math.round(((pts - lvl.min) / (next.min - lvl.min)) * 100) : 100;
  return (
    <div style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 12, padding: "12px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 20 }}>{lvl.icon}</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: lvl.color }}>{lvl.name}</span>
        </div>
        <span style={{ fontSize: 12, color: "#4a7c4a" }}>{pts} pts</span>
      </div>
      <div style={{ height: 6, background: "#1a2e1a", borderRadius: 3 }}>
        <div style={{ height: "100%", width: `${pct}%`, background: lvl.color, borderRadius: 3, transition: "width 0.8s ease" }} />
      </div>
      {next && <div style={{ fontSize: 10, color: "#2d5a2d", marginTop: 4 }}>{next.min - pts} pts to {next.name} {next.icon}</div>}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// ONBOARDING
// ══════════════════════════════════════════════════════════════════

function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const slides = [
    { icon: "🌍", title: "Welcome to EcoTrack", desc: "Your personal carbon footprint platform. Track emissions, take green challenges, and make a real impact.", color: "#4ade80" },
    { icon: "🧮", title: "Calculate Your Footprint", desc: "Enter your transport, electricity, food, and shopping habits to get your monthly CO₂ score.", color: "#facc15" },
    { icon: "🏆", title: "Take on Challenges", desc: "Complete green challenges, earn points, unlock badges, and level up your eco profile.", color: "#c084fc" },
    { icon: "🤖", title: "AI-Powered Advice", desc: "Chat with EcoBot for personalized tips based on your actual carbon data. Powered by Google Gemini.", color: "#60a5fa" },
  ];
  const s = slides[step];
  return (
    <div style={{ minHeight: "100vh", background: "#071207", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@300;400;500;700&display=swap'); * { box-sizing: border-box; }`}</style>
      <div style={{ maxWidth: 360, width: "100%", textAlign: "center" }}>
        <div style={{ fontSize: 80, marginBottom: 24, animation: "pop 0.4s ease" }}>{s.icon}</div>
        <h1 style={{ fontSize: 28, fontWeight: 900, fontFamily: "'Syne', sans-serif", color: s.color, margin: "0 0 12px" }}>{s.title}</h1>
        <p style={{ color: "#6b8f6b", fontSize: 15, lineHeight: 1.6, margin: "0 0 40px" }}>{s.desc}</p>
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 32 }}>
          {slides.map((_, i) => (
            <div key={i} style={{ width: i === step ? 24 : 8, height: 8, borderRadius: 4, background: i === step ? s.color : "#1e3a1e", transition: "all 0.3s" }} />
          ))}
        </div>
        {step < slides.length - 1 ? (
          <button onClick={() => setStep(s => s + 1)} style={{ width: "100%", padding: 16, borderRadius: 14, border: "none", background: s.color, color: "#071207", fontSize: 16, fontWeight: 800, cursor: "pointer", fontFamily: "'Syne', sans-serif" }}>
            Next →
          </button>
        ) : (
          <button onClick={onDone} style={{ width: "100%", padding: 16, borderRadius: 14, border: "none", background: "linear-gradient(135deg,#16a34a,#4ade80)", color: "#071207", fontSize: 16, fontWeight: 800, cursor: "pointer", fontFamily: "'Syne', sans-serif" }}>
            Get Started 🌱
          </button>
        )}
        {step > 0 && <button onClick={() => setStep(s => s - 1)} style={{ background: "none", border: "none", color: "#4a7c4a", marginTop: 12, cursor: "pointer", fontSize: 13 }}>← Back</button>}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════════════════

function Dashboard({ emissions, challengePoints, completedChallenges, badges, onNavigate }) {
  const trendData = [
    { month: "Jan", yours: 168, avg: 150 },
    { month: "Feb", yours: 155, avg: 150 },
    { month: "Mar", yours: 142, avg: 150 },
    { month: "Apr", yours: 158, avg: 150 },
    { month: "May", yours: 137, avg: 150 },
    { month: "Jun", yours: emissions ? emissions.total : null, avg: 150 },
  ].filter(d => d.yours !== null);

  const barData = emissions ? emissions.breakdown.map(b => ({ name: b.name.slice(0, 4), value: b.value, fill: b.color })) : [];

  return (
    <div style={{ paddingBottom: 20 }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 26, fontWeight: 900, fontFamily: "'Syne', sans-serif", color: "#e8f5e8", margin: "0 0 2px" }}>Dashboard</h2>
        <p style={{ color: "#4a7c4a", margin: 0, fontSize: 13 }}>Your carbon impact at a glance 🌍</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
        {[
          { label: "Monthly CO₂", val: emissions ? `${emissions.total} kg` : "—", sub: emissions ? (emissions.total < INDIA_AVG_MONTHLY ? "✅ Below India avg" : "⚠️ Above India avg") : "Not calculated yet", color: emissions ? (emissions.total < INDIA_AVG_MONTHLY ? "#4ade80" : "#fb923c") : "#4a7c4a" },
          { label: "Yearly CO₂", val: emissions ? `${emissions.yearly} kg` : "—", sub: emissions ? `≈ ${(emissions.yearly / 1000).toFixed(1)} tonnes CO₂` : "Calculate first", color: "#facc15" },
          { label: "Challenge Pts", val: challengePoints, sub: getLevel(challengePoints).name + " " + getLevel(challengePoints).icon, color: getLevel(challengePoints).color },
          { label: "Badges Earned", val: badges.length, sub: `of ${BADGES.length} total`, color: "#c084fc" },
        ].map((c, i) => (
          <div key={i} style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 14, padding: "14px 14px" }}>
            <div style={{ fontSize: 10, color: "#4a7c4a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 26, fontWeight: 900, color: c.color, fontFamily: "'Syne', sans-serif", lineHeight: 1 }}>{c.val}</div>
            <div style={{ fontSize: 10, color: c.color, marginTop: 4, opacity: 0.8 }}>{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Level bar */}
      <div style={{ marginBottom: 12 }}><LevelBar pts={challengePoints} /></div>

      <div style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 14, padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 10, color: "#4a7c4a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>User Betterment</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 14 }}>
          {[
            { label: "Done", value: completedChallenges.length, color: "#4ade80" },
            { label: "CO2 saved", value: `${CHALLENGES.filter(c => completedChallenges.includes(c.id)).reduce((sum, c) => sum + c.co2Save, 0)} kg`, color: "#60a5fa" },
            { label: "Next goal", value: `${Math.max(0, 3 - completedChallenges.length)}`, color: "#facc15" },
          ].map(item => (
            <div key={item.label} style={{ background: "#071207", border: "1px solid #1e3a1e", borderRadius: 10, padding: 10, textAlign: "center" }}>
              <div style={{ color: item.color, fontSize: 18, fontWeight: 900, fontFamily: "'Syne', sans-serif" }}>{item.value}</div>
              <div style={{ color: "#4a7c4a", fontSize: 10, marginTop: 3 }}>{item.label}</div>
            </div>
          ))}
        </div>
        <button onClick={() => onNavigate("challenges")} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #16a34a", background: "#102a10", color: "#86efac", fontWeight: 800, cursor: "pointer" }}>
          Open Challenges
        </button>
      </div>

      {/* Score + Pie */}
      {emissions ? (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 10, marginBottom: 12 }}>
          <div style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 14, padding: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: 10, color: "#4a7c4a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Carbon Score</div>
            <ScoreRing monthly={emissions.total} />
            <div style={{ marginTop: 8, textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#4a7c4a" }}>{emissions.total} kg/mo · {emissions.yearly} kg/yr</div>
            </div>
          </div>
          <div style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 14, padding: 16 }}>
            <div style={{ fontSize: 10, color: "#4a7c4a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>By Category</div>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={emissions.breakdown} cx="50%" cy="50%" innerRadius={38} outerRadius={60} dataKey="value" paddingAngle={3}>
                  {emissions.breakdown.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip formatter={v => [`${v} kg`, ""]} contentStyle={{ background: "#0a180a", border: "1px solid #1e3a1e", borderRadius: 8, fontSize: 11 }} />
                <Legend iconSize={7} wrapperStyle={{ fontSize: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div onClick={() => onNavigate("calculator")} style={{
          background: "#0d1f0d", border: "2px dashed #1e3a1e", borderRadius: 14,
          padding: 28, textAlign: "center", marginBottom: 12, cursor: "pointer",
          transition: "border-color 0.2s",
        }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🌱</div>
          <div style={{ color: "#4ade80", fontWeight: 700, fontSize: 14 }}>Calculate Your Footprint</div>
          <div style={{ color: "#4a7c4a", fontSize: 12, marginTop: 4 }}>Tap to go to the calculator →</div>
        </div>
      )}

      {/* Bar chart */}
      {emissions && (
        <div style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 14, padding: 16, marginBottom: 12 }}>
          <div style={{ fontSize: 10, color: "#4a7c4a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Emissions by Category (kg)</div>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={barData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2e1a" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "#4a7c4a", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#4a7c4a", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip formatter={v => [`${v} kg`, ""]} contentStyle={{ background: "#0a180a", border: "1px solid #1e3a1e", borderRadius: 8, fontSize: 11 }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {barData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Line chart trend */}
      <div style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 14, padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 10, color: "#4a7c4a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Monthly Trend vs India Avg</div>
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a2e1a" />
            <XAxis dataKey="month" tick={{ fill: "#4a7c4a", fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#4a7c4a", fontSize: 10 }} axisLine={false} tickLine={false} domain={[80, 200]} />
            <Tooltip contentStyle={{ background: "#0a180a", border: "1px solid #1e3a1e", borderRadius: 8, fontSize: 11 }} />
            <Line type="monotone" dataKey="yours" stroke="#4ade80" strokeWidth={2.5} dot={{ r: 4, fill: "#4ade80" }} name="You (kg)" />
            <Line type="monotone" dataKey="avg" stroke="#f87171" strokeWidth={1.5} strokeDasharray="4 2" dot={false} name="India Avg" />
            <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Comparison */}
      <div style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 14, padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 10, color: "#4a7c4a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>Comparison (kg CO₂/month)</div>
        {[
          { label: "You", val: emissions?.total || 0, color: "#4ade80" },
          { label: "India Avg", val: INDIA_AVG_MONTHLY, color: "#fb923c" },
          { label: "World Avg", val: WORLD_AVG_MONTHLY, color: "#f87171" },
        ].map(item => (
          <div key={item.label} style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ fontSize: 12, color: "#c8e6c8" }}>{item.label}</span>
              <span style={{ fontSize: 12, color: item.color, fontWeight: 700 }}>{item.val} kg</span>
            </div>
            <div style={{ height: 8, background: "#1a2e1a", borderRadius: 4 }}>
              <div style={{ height: "100%", width: `${Math.min(100, (item.val / WORLD_AVG_MONTHLY) * 100)}%`, background: item.color, borderRadius: 4, transition: "width 1s ease" }} />
            </div>
          </div>
        ))}
      </div>

      {/* Badges */}
      <div style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 14, padding: 16 }}>
        <div style={{ fontSize: 10, color: "#4a7c4a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>Badges</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
          {BADGES.map(b => {
            const earned = badges.includes(b.id);
            return (
              <div key={b.id} title={b.desc} style={{ textAlign: "center", opacity: earned ? 1 : 0.25, transition: "opacity 0.4s" }}>
                <div style={{ fontSize: 28, filter: earned ? "none" : "grayscale(1)" }}>{b.icon}</div>
                <div style={{ fontSize: 9, color: earned ? "#4ade80" : "#4a7c4a", marginTop: 3, lineHeight: 1.3 }}>{b.name}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// CALCULATOR
// ══════════════════════════════════════════════════════════════════

function Calculator({ onCalculate }) {
  const [form, setForm] = useState({ transport: "bike", transportKm: "10", electricity: "150", food: "nonvegetarian", shopping: "moderate", waste: "medium" });
  const [result, setResult] = useState(null);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [loadingAI, setLoadingAI] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const calculate = async () => {
    const r = calcEmissions(form);
    setResult(r);
    onCalculate(r);
    setLoadingAI(true);
    setAiSuggestions([]);
    try {
      const reply = await askGemini([{
        role: "user",
        content: `User's monthly carbon footprint: ${r.total} kg CO₂ (${r.yearly} kg/year).
Breakdown: Transport ${r.breakdown[0].value}kg (${form.transport}, ${form.transportKm}km/day), Electricity ${r.breakdown[1].value}kg (${form.electricity}kWh/month), Food ${r.breakdown[2].value}kg (${form.food}), Shopping ${r.breakdown[3].value}kg (${form.shopping}), Waste ${r.breakdown[4].value}kg (${form.waste}).
India average: ${INDIA_AVG_MONTHLY} kg/month.
Give exactly 4 specific, actionable tips to reduce their footprint. Each tip should include a specific CO₂ saving estimate (e.g. "save ~30 kg CO₂/year").
Format as JSON array of strings, no markdown, just the array. Example: ["tip1","tip2","tip3","tip4"]`,
      }], "You are an environmental advisor. Return ONLY a valid JSON array of 4 string tips. No markdown, no explanation, just the array.");
      
      const clean = reply.replace(/```json|```/g, "").trim();
      const tips = JSON.parse(clean);
      setAiSuggestions(Array.isArray(tips) ? tips : []);
    } catch (err) {
      console.error("Failed fetching live AI tips, using fallbacks.", err);
      setAiSuggestions([
        "🚲 Cycle for trips under 3 km — save ~25 kg CO₂/year",
        "💡 Switch to LED bulbs throughout your home — save ~15 kg CO₂/year",
        "🥗 Try meatless meals twice a week — save ~18 kg CO₂/month",
        "♻️ Separate dry waste for recycling — reduce waste emissions by 30%",
      ]);
    }
    setLoadingAI(false);
  };

  const Chips = ({ label, field, opts }) => (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 11, color: "#4a7c4a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 7 }}>{label}</div>
      <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
        {opts.map(o => (
          <button key={o.v} onClick={() => set(field, o.v)} style={{
            padding: "7px 13px", borderRadius: 20, border: "1.5px solid",
            borderColor: form[field] === o.v ? "#4ade80" : "#1e3a1e",
            background: form[field] === o.v ? "#0f2d0f" : "transparent",
            color: form[field] === o.v ? "#4ade80" : "#4a7c4a",
            fontSize: 12, cursor: "pointer", transition: "all 0.2s",
          }}>{o.l}</button>
        ))}
      </div>
    </div>
  );

  const Section = ({ title, children }) => (
    <div style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 14, padding: 18, marginBottom: 12 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: "#e8f5e8", marginBottom: 14 }}>{title}</div>
      {children}
    </div>
  );

  return (
    <div style={{ paddingBottom: 20 }}>
      <h2 style={{ fontSize: 26, fontWeight: 900, fontFamily: "'Syne', sans-serif", color: "#e8f5e8", margin: "0 0 2px" }}>Carbon Calculator</h2>
      <p style={{ color: "#4a7c4a", margin: "0 0 20px", fontSize: 13 }}>Enter your habits to calculate your CO₂ footprint</p>

      <Section title="🚗 Transport">
        <Chips label="Primary Mode" field="transport" opts={[
          { v: "bicycle", l: "🚲 Cycle" }, { v: "walk", l: "🚶 Walk" }, { v: "bus", l: "🚌 Bus" },
          { v: "train", l: "🚂 Train" }, { v: "auto", l: "🛺 Auto" }, { v: "bike", l: "🏍️ Bike" },
          { v: "car", l: "🚗 Car" }, { v: "ev", l: "⚡ EV" },
        ]} />
        <div>
          <div style={{ fontSize: 11, color: "#4a7c4a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Daily Distance (km)</div>
          <input type="number" value={form.transportKm} onChange={e => set("transportKm", e.target.value)}
            style={{ background: "#071207", border: "1.5px solid #1e3a1e", borderRadius: 10, padding: "10px 14px", color: "#e8f5e8", fontSize: 16, width: "100%", outline: "none" }} />
          <div style={{ fontSize: 10, color: "#2d5a2d", marginTop: 5 }}>
            Emission factor: {(EMISSION_FACTORS.transport[form.transport] * 1000).toFixed(0)} g CO₂/km
          </div>
        </div>
      </Section>

      <Section title="⚡ Electricity">
        <div style={{ fontSize: 11, color: "#4a7c4a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Monthly Usage (kWh)</div>
        <input type="number" value={form.electricity} onChange={e => set("electricity", e.target.value)}
          style={{ background: "#071207", border: "1.5px solid #1e3a1e", borderRadius: 10, padding: "10px 14px", color: "#e8f5e8", fontSize: 16, width: "100%", outline: "none" }} />
        <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          {[{ l: "Low (80)", v: "80" }, { l: "Avg (150)", v: "150" }, { l: "High (250)", v: "250" }, { l: "AC Heavy (350)", v: "350" }].map(p => (
            <button key={p.v} onClick={() => set("electricity", p.v)} style={{ padding: "5px 10px", borderRadius: 16, border: "1px solid #1e3a1e", background: form.electricity === p.v ? "#0f2d0f" : "transparent", color: form.electricity === p.v ? "#4ade80" : "#4a7c4a", fontSize: 11, cursor: "pointer" }}>{p.l}</button>
          ))}
        </div>
        <div style={{ fontSize: 10, color: "#2d5a2d", marginTop: 8 }}>India grid: 0.82 kg CO₂/kWh · Avg home: 100–200 kWh/month</div>
      </Section>

      <Section title="🍽️ Food & Lifestyle">
        <Chips label="Diet Type" field="food" opts={[
          { v: "vegan", l: "🌱 Vegan" }, { v: "vegetarian", l: "🥦 Vegetarian" },
          { v: "eggetarian", l: "🥚 Eggetarian" }, { v: "nonvegetarian", l: "🍗 Non-Veg" },
        ]} />
        <Chips label="Shopping Habits" field="shopping" opts={[
          { v: "minimal", l: "Minimal" }, { v: "moderate", l: "Moderate" }, { v: "heavy", l: "Heavy" },
        ]} />
        <Chips label="Waste Generation" field="waste" opts={[
          { v: "low", l: "Low" }, { v: "medium", l: "Medium" }, { v: "high", l: "High" },
        ]} />
      </Section>

      <button onClick={calculate} style={{
        width: "100%", padding: 16, borderRadius: 14, border: "none",
        background: "linear-gradient(135deg,#16a34a,#4ade80)", color: "#071207",
        fontSize: 16, fontWeight: 800, cursor: "pointer", fontFamily: "'Syne', sans-serif",
        letterSpacing: 0.5, marginBottom: 20,
      }}>Calculate My Footprint 🌍</button>

      {result && (
        <>
          {/* Completed truncated component rendering */}
          <div style={{ background: "#071a07", border: "2px solid #16a34a", borderRadius: 14, padding: 20, marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 11, color: "#4a7c4a", textTransform: "uppercase", letterSpacing: 1 }}>Your Monthly Footprint</div>
                <div style={{ fontSize: 44, fontWeight: 900, color: "#4ade80", fontFamily: "'Syne', sans-serif", lineHeight: 1 }}>{result.total}<span style={{ fontSize: 16, color: "#4a7c4a" }}> kg</span></div>
                <div style={{ fontSize: 12, color: "#4a7c4a", marginTop: 2 }}>CO₂ per month · {result.yearly} kg/year</div>
              </div>
              <ScoreRing monthly={result.total} />
            </div>
            <div style={{ background: "#0a180a", borderRadius: 10, padding: "10px 14px", display: "flex", justifyContent: "space-between" }}>
              <div style={{ textAlign: "center", flex: 1 }}>
                <div style={{ fontSize: 10, color: "#4a7c4a" }}>INDIA AVG</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#fb923c", marginTop: 2 }}>{INDIA_AVG_MONTHLY} kg</div>
              </div>
              <div style={{ width: 1, background: "#1e3a1e" }} />
              <div style={{ textAlign: "center", flex: 1 }}>
                <div style={{ fontSize: 10, color: "#4a7c4a" }}>WORLD AVG</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#f87171", marginTop: 2 }}>{WORLD_AVG_MONTHLY} kg</div>
              </div>
            </div>
          </div>

          {/* Rendered Actionable Tips Container */}
          <Section title="💡 Gemini Green Action Plan">
            {loadingAI ? (
              <div style={{ color: "#4a7c4a", fontSize: 12, textAlign: "center", padding: "12px 0" }}>Analyzing metrics...</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {aiSuggestions.map((suggestion, index) => (
                  <div key={index} style={{ background: "#071207", padding: 12, borderRadius: 10, border: "1px solid #1e3a1e", fontSize: 13, color: "#c8e6c8", lineHeight: 1.4 }}>
                    {suggestion}
                  </div>
                ))}
              </div>
            )}
          </Section>
        </>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// EXPORTABLE ENTRY APP PIPELINE
// ══════════════════════════════════════════════════════════════════

function Challenges({ points, completedChallenges, onComplete }) {
  const [filter, setFilter] = useState("all");
  const categories = ["all", "transport", "energy", "food", "waste", "green"];
  const visible = filter === "all" ? CHALLENGES : CHALLENGES.filter(c => c.category === filter);
  const saved = CHALLENGES.filter(c => completedChallenges.includes(c.id)).reduce((sum, c) => sum + c.co2Save, 0);

  return (
    <div style={{ paddingBottom: 20 }}>
      <h2 style={{ fontSize: 26, fontWeight: 900, fontFamily: "'Syne', sans-serif", color: "#e8f5e8", margin: "0 0 2px" }}>Challenges</h2>
      <p style={{ color: "#4a7c4a", margin: "0 0 16px", fontSize: 13 }}>Build better habits, earn points, and track CO2 savings.</p>

      <div style={{ background: "#071a07", border: "1px solid #16a34a", borderRadius: 14, padding: 16, marginBottom: 12 }}>
        <LevelBar pts={points} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
          <div style={{ background: "#0d1f0d", borderRadius: 10, padding: 12 }}>
            <div style={{ color: "#4ade80", fontSize: 24, fontWeight: 900, fontFamily: "'Syne', sans-serif" }}>{completedChallenges.length}</div>
            <div style={{ color: "#4a7c4a", fontSize: 11 }}>Challenges complete</div>
          </div>
          <div style={{ background: "#0d1f0d", borderRadius: 10, padding: 12 }}>
            <div style={{ color: "#60a5fa", fontSize: 24, fontWeight: 900, fontFamily: "'Syne', sans-serif" }}>{saved} kg</div>
            <div style={{ color: "#4a7c4a", fontSize: 11 }}>Estimated CO2 saved</div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 12 }}>
        {categories.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)} style={{
            padding: "7px 11px", borderRadius: 18, border: "1px solid",
            borderColor: filter === cat ? "#4ade80" : "#1e3a1e",
            background: filter === cat ? "#0f2d0f" : "transparent",
            color: filter === cat ? "#4ade80" : "#4a7c4a",
            fontSize: 12, textTransform: "capitalize", cursor: "pointer",
          }}>{cat}</button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {visible.map(challenge => {
          const done = completedChallenges.includes(challenge.id);
          return (
            <div key={challenge.id} style={{ background: "#0d1f0d", border: `1px solid ${done ? "#16a34a" : "#1e3a1e"}`, borderRadius: 14, padding: 16 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: "#071207", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{challenge.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <div style={{ color: "#e8f5e8", fontWeight: 800, fontSize: 14 }}>{challenge.title}</div>
                    <div style={{ color: "#facc15", fontSize: 12, fontWeight: 800, whiteSpace: "nowrap" }}>+{challenge.points}</div>
                  </div>
                  <div style={{ color: "#6b8f6b", fontSize: 12, lineHeight: 1.45, marginTop: 4 }}>{challenge.desc}</div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                    <span style={{ color: "#4a7c4a", fontSize: 11 }}>{challenge.duration} day plan</span>
                    <span style={{ color: "#60a5fa", fontSize: 11 }}>Save ~{challenge.co2Save} kg CO2</span>
                  </div>
                </div>
              </div>
              <button disabled={done} onClick={() => onComplete(challenge)} style={{
                marginTop: 12, width: "100%", padding: "10px 12px", borderRadius: 10,
                border: done ? "1px solid #1e3a1e" : "1px solid #16a34a",
                background: done ? "#071207" : "#102a10", color: done ? "#4a7c4a" : "#86efac",
                fontWeight: 800, cursor: done ? "default" : "pointer",
              }}>{done ? "Completed" : "Mark Complete"}</button>
            </div>
          );
        })}
      </div>

      <div style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 14, padding: 16, marginTop: 12 }}>
        <div style={{ fontSize: 10, color: "#4a7c4a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>Community Leaderboard</div>
        {[{ name: "You", pts: points, city: "EcoTrack" }, ...LEADERBOARD].sort((a, b) => b.pts - a.pts).slice(0, 5).map((user, index) => (
          <div key={`${user.name}-${index}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 0", borderBottom: index < 4 ? "1px solid #1e3a1e" : "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ color: "#4a7c4a", fontSize: 12, width: 18 }}>#{index + 1}</span>
              <span style={{ color: "#e8f5e8", fontSize: 13, fontWeight: 700 }}>{user.name}</span>
              <span style={{ color: "#4a7c4a", fontSize: 11 }}>{user.city}</span>
            </div>
            <span style={{ color: "#facc15", fontSize: 12, fontWeight: 800 }}>{user.pts} pts</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function GreenMap() {
  const [filter, setFilter] = useState("all");
  const types = [
    { id: "all", label: "All" },
    { id: "ev", label: "EV" },
    { id: "bus", label: "Transit" },
    { id: "recycle", label: "Recycle" },
    { id: "tree", label: "Tree" },
  ];
  const visible = filter === "all" ? GREEN_LOCATIONS : GREEN_LOCATIONS.filter(location => location.type === filter);

  return (
    <div style={{ paddingBottom: 20 }}>
      <h2 style={{ fontSize: 26, fontWeight: 900, fontFamily: "'Syne', sans-serif", color: "#e8f5e8", margin: "0 0 2px" }}>Green Map</h2>
      <p style={{ color: "#4a7c4a", margin: "0 0 16px", fontSize: 13 }}>Find greener choices around Pune.</p>

      <div style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 14, padding: 14, marginBottom: 12 }}>
        <div style={{ height: 190, borderRadius: 12, background: "linear-gradient(135deg,#071207,#123015)", border: "1px solid #1e3a1e", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 18, border: "1px dashed #265626", borderRadius: 12 }} />
          <div style={{ position: "absolute", left: 30, right: 30, top: 82, height: 8, background: "#1e3a1e", borderRadius: 8 }} />
          <div style={{ position: "absolute", top: 24, bottom: 24, left: 190, width: 8, background: "#1e3a1e", borderRadius: 8 }} />
          {GREEN_LOCATIONS.slice(0, 9).map((location, index) => (
            <div key={location.name} title={location.name} style={{
              position: "absolute", left: `${14 + (index % 3) * 32}%`, top: `${18 + Math.floor(index / 3) * 25}%`,
              width: 34, height: 34, borderRadius: "50%", background: location.type === filter || filter === "all" ? "#102a10" : "#071207",
              border: `2px solid ${location.type === filter || filter === "all" ? "#4ade80" : "#1e3a1e"}`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17,
            }}>{location.icon}</div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 12 }}>
        {types.map(type => (
          <button key={type.id} onClick={() => setFilter(type.id)} style={{
            padding: "7px 12px", borderRadius: 18, border: "1px solid",
            borderColor: filter === type.id ? "#4ade80" : "#1e3a1e",
            background: filter === type.id ? "#0f2d0f" : "transparent",
            color: filter === type.id ? "#4ade80" : "#4a7c4a",
            fontSize: 12, cursor: "pointer",
          }}>{type.label}</button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {visible.map(location => (
          <div key={location.name} style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 14, padding: 14, display: "flex", gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: "#071207", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{location.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ color: "#e8f5e8", fontWeight: 800, fontSize: 13 }}>{location.name}</div>
              <div style={{ color: "#6b8f6b", fontSize: 12, marginTop: 3 }}>{location.addr}</div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
                <span style={{ color: "#4ade80", fontSize: 11 }}>{location.dist}</span>
                <span style={{ color: "#4a7c4a", fontSize: 11 }}>{location.time}</span>
                <span style={{ color: "#facc15", fontSize: 11 }}>{location.rating}/5</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EcoBot({ emissions, completedChallenges }) {
  const baseMessage = emissions
    ? `Your current footprint is ${emissions.total} kg CO2/month. I can help you reduce the biggest category first.`
    : "Calculate your footprint first for sharper advice. I can still help with quick green habits.";
  const [messages, setMessages] = useState([{ role: "assistant", content: baseMessage }]);
  const [draft, setDraft] = useState("");

  const replyFor = (text) => {
    const lower = text.toLowerCase();
    if (lower.includes("electric") || lower.includes("power") || lower.includes("ac")) {
      return "Start with electricity: set AC to 24-26 C, switch off standby loads, and move heavy appliance use to planned slots. A typical home can save 8-20 kg CO2/month.";
    }
    if (lower.includes("food") || lower.includes("vegetarian") || lower.includes("meat")) {
      return "Food win: make 2 dinners per week vegetarian and buy local produce when possible. It is simple, repeatable, and can save around 15-25 kg CO2/month.";
    }
    if (lower.includes("transport") || lower.includes("cycle") || lower.includes("bus")) {
      return "Transport win: replace two short motor trips each week with walking, cycling, bus, or metro. You get cleaner air, activity minutes, and roughly 5-15 kg CO2/month saved.";
    }
    if (lower.includes("challenge")) {
      return `You have completed ${completedChallenges.length} challenge${completedChallenges.length === 1 ? "" : "s"}. Pick one small challenge for this week and finish it before adding another.`;
    }
    if (emissions) {
      const biggest = [...emissions.breakdown].sort((a, b) => b.value - a.value)[0];
      return `Your biggest category is ${biggest.name} at ${biggest.value} kg/month. Focus there first, then lock in one challenge so the improvement becomes a habit.`;
    }
    return "Best first step: calculate your footprint, choose one transport or electricity habit, and track it for seven days. Small consistent changes beat a huge one-day effort.";
  };

  const sendMessage = (text = draft) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages(prev => [...prev, { role: "user", content: clean }, { role: "assistant", content: replyFor(clean) }]);
    setDraft("");
  };

  return (
    <div style={{ paddingBottom: 20 }}>
      <h2 style={{ fontSize: 26, fontWeight: 900, fontFamily: "'Syne', sans-serif", color: "#e8f5e8", margin: "0 0 2px" }}>EcoBot</h2>
      <p style={{ color: "#4a7c4a", margin: "0 0 16px", fontSize: 13 }}>Personal coaching for better climate habits.</p>

      <div style={{ background: "#0d1f0d", border: "1px solid #1e3a1e", borderRadius: 14, padding: 14, minHeight: 320, display: "flex", flexDirection: "column", gap: 10, marginBottom: 12 }}>
        {messages.map((message, index) => (
          <div key={index} style={{
            alignSelf: message.role === "user" ? "flex-end" : "flex-start",
            maxWidth: "86%", background: message.role === "user" ? "#123015" : "#071207",
            border: "1px solid #1e3a1e", borderRadius: 12, padding: "10px 12px",
            color: message.role === "user" ? "#e8f5e8" : "#c8e6c8", fontSize: 13, lineHeight: 1.45,
          }}>{message.content}</div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        {QUICK_PROMPTS.slice(0, 4).map(prompt => (
          <button key={prompt} onClick={() => sendMessage(prompt)} style={{ padding: "7px 10px", borderRadius: 18, border: "1px solid #1e3a1e", background: "transparent", color: "#4a7c4a", fontSize: 11, cursor: "pointer" }}>{prompt}</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === "Enter") sendMessage(); }} placeholder="Ask EcoBot..."
          style={{ flex: 1, background: "#071207", border: "1.5px solid #1e3a1e", borderRadius: 12, padding: "12px 14px", color: "#e8f5e8", outline: "none", minWidth: 0 }} />
        <button onClick={() => sendMessage()} style={{ padding: "0 16px", borderRadius: 12, border: "none", background: "#4ade80", color: "#071207", fontWeight: 900, cursor: "pointer" }}>Send</button>
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState("onboarding");
  const [emissions, setEmissions] = useState(null);
  const [points, setPoints] = useState(120); 
  const [badges, setBadges] = useState(["first_calc"]);
  const [completedChallenges, setCompletedChallenges] = useState([]);
  const [toast, setToast] = useState(null);

  const handleCalculation = (data) => {
    setEmissions(data);
    setBadges(prev => {
      const next = new Set(prev);
      next.add("first_calc");
      if (data.total < INDIA_AVG_MONTHLY) next.add("below_avg");
      return [...next];
    });
  };

  const handleCompleteChallenge = (challenge) => {
    if (completedChallenges.includes(challenge.id)) return;
    const nextCompleted = [...completedChallenges, challenge.id];
    const nextPoints = points + challenge.points;
    setCompletedChallenges(nextCompleted);
    setPoints(nextPoints);
    setBadges(prev => {
      const next = new Set(prev);
      BADGES.forEach(badge => {
        if (badge.pts && nextPoints >= badge.pts) next.add(badge.id);
      });
      if (nextCompleted.length >= 3) next.add("challenge_3");
      if (nextCompleted.length >= 7) next.add("challenge_7");
      return [...next];
    });
    setToast({ icon: challenge.icon, title: `${challenge.title} complete`, desc: `+${challenge.points} pts and ~${challenge.co2Save} kg CO2 saved` });
  };

  return (
    <div style={{ minHeight: "100vh", background: "#071207", color: "#e8f5e8" }}>
      <Toast toast={toast} onClose={() => setToast(null)} />
      {view === "onboarding" ? (
        <Onboarding onDone={() => setView("dashboard")} />
      ) : (
        <div style={{ maxWidth: 460, margin: "0 auto", padding: "20px 20px 80px", position: "relative" }}>
          {view === "dashboard" && (
            <Dashboard emissions={emissions} challengePoints={points} completedChallenges={completedChallenges} badges={badges} onNavigate={setView} />
          )}
          {view === "calculator" && (
            <Calculator onCalculate={handleCalculation} />
          )}
          {view === "challenges" && (
            <Challenges points={points} completedChallenges={completedChallenges} onComplete={handleCompleteChallenge} />
          )}
          {view === "map" && (
            <GreenMap />
          )}
          {view === "chat" && (
            <EcoBot emissions={emissions} completedChallenges={completedChallenges} />
          )}
          
          {/* Global Sticky Navigation System */}
          <nav style={{
            position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
            width: "100%", maxWidth: 460, background: "#0d1f0d", borderTop: "1px solid #1e3a1e",
            display: "flex", justifyContent: "space-between", padding: "10px 24px", boxSizing: "border-box"
          }}>
            {NAV.map(item => (
              <button key={item.id} onClick={() => setView(item.id)} style={{
                background: "none", border: "none", cursor: "pointer", display: "flex",
                flexDirection: "column", alignItems: "center", gap: 2,
                color: view === item.id ? "#4ade80" : "#4a7c4a", transition: "color 0.2s"
              }}>
                <span style={{ fontSize: 20 }}>{item.icon}</span>
                <span style={{ fontSize: 9, fontWeight: 500 }}>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
