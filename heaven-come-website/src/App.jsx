import React, { useState, useEffect, useMemo } from "react";
import {
  Users, Home, Heart, Shield, Lock, Unlock, ChevronRight,
  Plus, X, Sparkles, MapPin, Calendar, KeyRound,
  ArrowLeft, Search, ShieldCheck, ShieldAlert, Star, LogOut, Copy, CheckCircle2,
  Bell, BellOff, MessageCircle, Trash2, UserCog, BookOpen, Video, Music, Send,
} from "lucide-react";

// ---------- Brand tokens ----------
const INK = "#17170F";
const PAPER = "#FAF7EF";
const CARD_BORDER = "#E5DCC8";
const GREEN_DEEP = "#1E3B2C";
const GREEN_MID = "#3E6A4C";
const GOLD = "#B8860B";
const WOOD = "#8B6A46";
const MUTED = "#8A8065";
const ERROR = "#9A3B2E";
const ERROR_BG = "#FBEAE6";

// ---------- Constants ----------
const COMMITMENT = [
  { v: 1, label: "1 · Interested", color: WOOD },
  { v: 2, label: "2 · Exploring", color: "#A6883F" },
  { v: 3, label: "3 · Likely", color: GOLD },
  { v: 4, label: "4 · Committed", color: GREEN_MID },
  { v: 5, label: "5 · House Listed / Job Secured", color: GREEN_DEEP },
];
const AREAS = [
  "Unassigned", "World Golf Village", "Silverleaf", "Nocatee",
  "Jacksonville South", "St Augustine North", "St Augustine Central",
  "St Augustine South", "Palencia",
];
const FIN_CATEGORIES = ["$250 Partner", "$500 Partner", "$1,000 Partner", "Founding Investor", "Strategic Donor", "Business Leader", "Church Partner"];
const POST_CATEGORIES = ["Moving Tips", "Schools", "Sports & Activities", "Family Hangs", "Questions", "General"];
const REACTIONS = ["🙌", "🙏", "😂", "👏", "🔥"];
const DEFAULT_ADMIN = { id: "A0", email: "heavencome.florida@gmail.com", password: "Heaven2027!", role: "full", mustChangePassword: true };

const uid = (p = "F") => p + Math.random().toString(36).slice(2, 8).toUpperCase();
const genCode = () => Math.random().toString(36).slice(2, 8).toUpperCase();
const gen6 = () => Math.floor(100000 + Math.random() * 900000).toString();
const commitInfo = (v) => COMMITMENT.find((c) => c.v === Number(v)) || COMMITMENT[0];
const timeAgo = (iso) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + "m ago";
  if (s < 86400) return Math.floor(s / 3600) + "h ago";
  return Math.floor(s / 86400) + "d ago";
};
const isImageUrl = (u = "") => /\.(png|jpe?g|gif|webp)(\?.*)?$/i.test(u);
const toEmbed = (u = "") => {
  const yt = u.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([\w-]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = u.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
};
const emptyFamily = () => ({
  id: uid(), lastName: "", displayName: "", adults: 1, children: 0, familyMembers: "",
  movingStatus: "Maybe", commitmentLevel: 1, leadershipRole: "Member",
  cellPhone: "", email: "", currentCity: "", targetMoveDate: "",
  employmentPlan: "", housingPlan: "", houseChurchArea: "Unassigned",
  notes: "", pastoralNotes: "", jobSecure: "In Process", housingSecure: "In Process",
  financialReadiness: "", riskLevel: "", actionNeeded: "",
  notificationsEnabled: true, lastSeenUpdatesAt: null,
  accessCode: genCode(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
});

// ---------- Storage hook ----------
// Uses Claude's built-in cloud storage when previewing inside claude.ai.
// Falls back to the browser's local storage once deployed as a real website —
// see the IMPORTANT note in the README about what this fallback does and doesn't do.
function useShared(key, fallback) {
  const [data, setData] = useState(fallback);
  const [loaded, setLoaded] = useState(false);
  const hasCloud = typeof window !== "undefined" && !!window.storage;

  useEffect(() => {
    (async () => {
      try {
        if (hasCloud) {
          const res = await window.storage.get(key, true);
          setData(res && res.value ? JSON.parse(res.value) : fallback);
        } else {
          const raw = window.localStorage.getItem(key);
          setData(raw ? JSON.parse(raw) : fallback);
        }
      } catch {
        setData(fallback);
      }
      setLoaded(true);
    })();
  }, [key]);

  const save = async (next) => {
    setData(next);
    try {
      if (hasCloud) {
        await window.storage.set(key, JSON.stringify(next), true);
      } else {
        window.localStorage.setItem(key, JSON.stringify(next));
      }
    } catch {}
  };
  return [data, save, loaded];
}

// ---------- Small UI atoms ----------
const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl border shadow-sm ${className}`} style={{ borderColor: CARD_BORDER }}>{children}</div>
);
const Pill = ({ children, color = GREEN_DEEP, bg = "#EAF0EA" }) => (
  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold" style={{ color, background: bg }}>{children}</span>
);
const Field = ({ label, children }) => (
  <label className="block mb-3">
    <span className="block text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: MUTED }}>{label}</span>
    {children}
  </label>
);
const inputCls = "w-full px-3 py-2 rounded-lg border bg-[#FDFBF6] focus:outline-none focus:ring-2 text-[#17170F]";
const inputStyle = { borderColor: CARD_BORDER, "--tw-ring-color": GOLD };
const btnPrimary = "px-4 py-2 rounded-lg font-semibold text-white hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-offset-2";
const btnGold = "px-4 py-2 rounded-lg font-semibold hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-offset-2";
const btnGhost = "px-4 py-2 rounded-lg border font-semibold hover:bg-[#F5EFE3] transition-colors";

function Sunbar() {
  return <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${INK} 0%, ${GREEN_MID} 55%, ${GOLD} 100%)` }} />;
}

// Wordmark matching the church's real logo: bold serif "HEAVEN COME CHURCH", no icon.
function Logo({ dark, size = "text-2xl" }) {
  const ink = dark ? "#FAF7EF" : INK;
  return (
    <div className="text-center leading-none select-none">
      <span className={`${size} tracking-tight`} style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 700, color: ink }}>
        HEAVEN COME CHURCH
      </span>
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button onClick={() => onChange(!checked)} className="w-11 h-6 rounded-full relative transition-colors shrink-0" style={{ background: checked ? GREEN_MID : "#DCD3C2" }}>
      <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform" style={{ transform: checked ? "translateX(20px)" : "translateX(0)" }} />
    </button>
  );
}

function MediaBlock({ type, url }) {
  if (!url) return null;
  const embed = toEmbed(url);
  if (type === "video" || embed) {
    if (embed) return <iframe src={embed} className="w-full aspect-video rounded-lg mt-2" style={{ border: "none" }} allowFullScreen title="video" />;
    return <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 mt-2 text-sm font-semibold" style={{ color: GREEN_MID }}><Video size={14} /> Watch video</a>;
  }
  if (type === "audio") {
    return (
      <div className="mt-2">
        <audio controls src={url} className="w-full" />
        <a href={url} target="_blank" rel="noreferrer" className="text-xs" style={{ color: MUTED }}>Open audio link ↗</a>
      </div>
    );
  }
  if (isImageUrl(url)) return <img src={url} alt="" className="mt-2 rounded-lg max-h-80 object-cover" />;
  return <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 mt-2 text-sm font-semibold" style={{ color: GREEN_MID }}>View attachment ↗</a>;
}

// ---------- Site Lock (private preview gate) ----------
// Toggle this to false the day you're ready to go fully public — no other changes needed.
const SITE_LOCK_ENABLED = true;
const SITE_LOCK_PASSCODE = "PRESENCE2027"; // change this before sharing the link with leaders

function SiteLock({ onUnlock }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const submit = () => {
    if (code.trim().toUpperCase() === SITE_LOCK_PASSCODE.toUpperCase()) onUnlock();
    else setError("That code didn't match — double-check with the church office.");
  };
  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: PAPER }}>
      <div className="max-w-sm w-full text-center">
        <Logo size="text-2xl sm:text-3xl" />
        <p className="text-xs uppercase tracking-[0.25em] font-semibold mt-6" style={{ color: GOLD }}>Coming Soon</p>
        <p className="text-sm mt-2 mb-6" style={{ color: MUTED }}>
          Something is being prepared here. For now, this space is just for our team and key leaders.
        </p>
        <Card className="p-6 text-left">
          {error && <div className="mb-3 text-sm rounded-lg px-3 py-2" style={{ color: ERROR, background: ERROR_BG }}>{error}</div>}
          <Field label="Access Code">
            <input className={inputCls} style={inputStyle} value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} />
          </Field>
          <button onClick={submit} className={btnPrimary + " w-full justify-center"} style={{ background: INK }}>Enter</button>
        </Card>
        <p className="text-xs mt-6" style={{ color: MUTED }}>heavencomechurch.org</p>
      </div>
    </div>
  );
}

// ================= ROOT APP =================
export default function App() {
  const [unlocked, setUnlocked] = useState(!SITE_LOCK_ENABLED);
  const [mode, setMode] = useState("site");
  if (!unlocked) return <SiteLock onUnlock={() => setUnlocked(true)} />;
  return (
    <div className="min-h-screen w-full" style={{ background: PAPER, fontFamily: "system-ui, sans-serif" }}>
      {mode === "site" && <Site onAdmin={() => setMode("admin")} />}
      {mode === "admin" && <AdminApp onExit={() => setMode("site")} />}
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: PAPER }}>
      <div className="text-center">
        <Sparkles className="animate-pulse mx-auto mb-3" color={GOLD} size={32} />
        <p className="font-semibold" style={{ color: INK }}>Gathering everything…</p>
      </div>
    </div>
  );
}

// ================= SITE HEADER / FOOTER =================
function SiteHeader({ page, setPage, nav, me }) {
  return (
    <header className="sticky top-0 z-20 bg-white border-b" style={{ borderColor: CARD_BORDER }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <button onClick={() => setPage("home")} className="shrink-0"><Logo size="text-base sm:text-lg" /></button>
        <nav className="flex-1 flex items-center gap-1 overflow-x-auto">
          {nav.map((n) => (
            <button key={n.k} onClick={() => setPage(n.k)}
              className="relative px-3 py-2 text-sm font-semibold whitespace-nowrap rounded-lg transition-colors"
              style={{ color: page === n.k ? INK : MUTED, background: page === n.k ? "#F5EFE3" : "transparent" }}>
              {n.label}
              {n.dot && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: ERROR }} />}
            </button>
          ))}
        </nav>
        <button onClick={() => setPage("me")} className={btnGold + " text-sm px-4 py-2 whitespace-nowrap shrink-0"} style={{ background: GOLD, color: INK }}>
          {me ? "My Info" : "Get Connected"}
        </button>
      </div>
    </header>
  );
}

function SiteFooter({ onAdmin }) {
  return (
    <footer className="border-t mt-10" style={{ borderColor: CARD_BORDER, background: "#F5EFE3" }}>
      <div className="max-w-5xl mx-auto px-6 py-10 text-center">
        <Logo size="text-lg" />
        <p className="text-xs uppercase tracking-[0.25em] font-semibold mt-3" style={{ color: GOLD }}>heavencomechurch.org</p>
        <p className="text-sm italic mt-4 max-w-md mx-auto" style={{ color: INK, fontFamily: "Georgia, serif" }}>
          "Arise, shine, for your light has come, and the glory of the Lord has risen upon you." — Isaiah 60:1
        </p>
        <div className="flex justify-center items-center gap-3 mt-6 text-xs" style={{ color: MUTED }}>
          <button onClick={onAdmin} className="underline font-semibold">Team &amp; Admin Login</button>
          <span>·</span>
          <span>© {new Date().getFullYear()} Heaven Come Church</span>
        </div>
        <p className="text-[11px] mt-4" style={{ color: MUTED }}>
          Prototype site — not yet connected to real email or SMS delivery.
        </p>
      </div>
    </footer>
  );
}

// ================= SITE (public website) =================
function Site({ onAdmin }) {
  const [families, setFamilies, famLoaded] = useShared("hc_families", []);
  const [updates, setUpdates, updLoaded] = useShared("hc_updates", []);
  const [posts, setPosts, postsLoaded] = useShared("hc_posts", []);
  const [page, setPage] = useState("home");
  const [me, setMe] = useState(null);
  const [myFlow, setMyFlow] = useState("choice"); // choice | new | login | welcome | profile

  const loaded = famLoaded && updLoaded && postsLoaded;
  if (!loaded) return <LoadingScreen />;

  const meFresh = me ? families.find((f) => f.id === me.id) || me : null;

  const upsertFamily = (fam) => {
    fam.updatedAt = new Date().toISOString();
    const idx = families.findIndex((f) => f.id === fam.id);
    const next = [...families];
    if (idx >= 0) next[idx] = fam; else next.push(fam);
    setFamilies(next);
    setMe(fam);
  };

  const unreadUpdates = meFresh && updates.some((u) => !meFresh.lastSeenUpdatesAt || new Date(u.createdAt) > new Date(meFresh.lastSeenUpdatesAt));

  const nav = [
    { k: "home", label: "Home" },
    { k: "guide", label: "St. Augustine Guide" },
    { k: "updates", label: "Updates", dot: unreadUpdates },
    { k: "community", label: "Community" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader page={page} setPage={setPage} nav={nav} me={meFresh} />
      <Sunbar />
      <div className="flex-1 max-w-3xl w-full mx-auto px-5 py-8">
        {page === "home" && <PublicHome onGetConnected={() => { setPage("me"); setMyFlow("new"); }} onNav={setPage} />}
        {page === "guide" && <GuideScreen />}
        {page === "updates" && (
          <UpdatesScreen
            updates={updates} me={meFresh}
            onMarkSeen={() => meFresh && upsertFamily({ ...meFresh, lastSeenUpdatesAt: new Date().toISOString() })}
            onToggleNotif={() => meFresh && upsertFamily({ ...meFresh, notificationsEnabled: !meFresh.notificationsEnabled })}
            onGoToMe={() => setPage("me")}
          />
        )}
        {page === "community" && (
          <CommunityScreen posts={posts} setPosts={setPosts} me={meFresh} onGoToMe={() => setPage("me")} />
        )}
        {page === "me" && (
          <MyInfoFlow
            flow={myFlow} setFlow={setMyFlow} me={meFresh} families={families}
            onCreated={(fam) => { upsertFamily(fam); setMyFlow("welcome"); }}
            onFound={(fam) => { setMe(fam); setMyFlow("profile"); }}
            onSave={upsertFamily}
            onLogout={() => { setMe(null); setMyFlow("choice"); }}
          />
        )}
      </div>
      <SiteFooter onAdmin={onAdmin} />
    </div>
  );
}

function MyInfoFlow({ flow, setFlow, me, families, onCreated, onFound, onSave, onLogout }) {
  if (me && flow !== "welcome") return <MyProfile fam={me} onSave={onSave} onLogout={onLogout} />;
  if (flow === "new") return <NewInterestForm onCancel={() => setFlow("choice")} onCreated={onCreated} />;
  if (flow === "login") return <ReturningLogin families={families} onFound={onFound} onCancel={() => setFlow("choice")} />;
  if (flow === "welcome" && me) return <WelcomeCode fam={me} onDone={() => setFlow("choice")} />;
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <button onClick={() => setFlow("new")} className="text-left">
        <Card className="p-6 h-full hover:shadow-md transition-shadow">
          <Plus className="mb-3" color={GOLD} size={28} />
          <h3 className="font-bold text-lg" style={{ color: INK }}>I'm interested — sign up</h3>
          <p className="text-sm mt-1" style={{ color: MUTED }}>New here? Tell us about your family and get plugged in.</p>
        </Card>
      </button>
      <button onClick={() => setFlow("login")} className="text-left">
        <Card className="p-6 h-full hover:shadow-md transition-shadow">
          <KeyRound className="mb-3" color={GREEN_MID} size={28} />
          <h3 className="font-bold text-lg" style={{ color: INK }}>Update my info</h3>
          <p className="text-sm mt-1" style={{ color: MUTED }}>Already signed up? Log in with your email and access code.</p>
        </Card>
      </button>
    </div>
  );
}

function PublicHome({ onGetConnected, onNav }) {
  return (
    <div className="space-y-6">
      <div className="text-center py-6">
        <p className="uppercase tracking-[0.25em] text-xs font-semibold" style={{ color: GOLD }}>
          St. Augustine, Florida · Church Plant
        </p>
        <p className="text-xl sm:text-2xl mt-4 max-w-xl mx-auto italic" style={{ color: INK, fontFamily: "Georgia, serif" }}>
          "To see Heaven come to Earth through a people transformed by the presence, power and word of God."
        </p>
        <p className="text-sm mt-5 max-w-lg mx-auto" style={{ color: MUTED }}>
          We believe every family stepping toward this move matters to God and matters to us. Whether you're
          just curious or already packing boxes — you're welcome here.
        </p>
        <button onClick={onGetConnected} className={btnGold + " text-base px-8 py-3 mt-6"} style={{ background: GOLD, color: INK }}>
          I'm Interested — Get Connected <ChevronRight className="inline ml-1" size={18} />
        </button>
      </div>

      <Card className="p-6">
        <h2 className="text-2xl mb-2" style={{ fontFamily: "Georgia, serif", color: INK, fontWeight: 700 }}>Our Vision</h2>
        <p className="leading-relaxed" style={{ color: "#3A3428" }}>
          We build around Presence, the miraculous, worship, unity, family, community, and people development.
          Success isn't a big church — it's big, healthy people. We believe every single person carries
          significance and honor, and we're stepping out in faith to see St. Augustine become an even more
          thriving city as Heaven touches Earth there.
        </p>
      </Card>

      <Card className="p-6">
        <h2 className="text-2xl mb-2" style={{ fontFamily: "Georgia, serif", color: INK, fontWeight: 700 }}>Our Mission</h2>
        <p className="leading-relaxed" style={{ color: "#3A3428" }}>
          We pursue God's presence, stand firmly on His Word, build thriving families, equip every believer for
          ministry, and partner with Him to bring transformation to our communities, cities, and nations.
        </p>
      </Card>

      <Card className="p-6">
        <h3 className="font-bold mb-3 flex items-center gap-2" style={{ color: INK }}><Calendar size={18} /> The Journey Ahead</h3>
        <ol className="space-y-2 text-sm" style={{ color: "#3A3428" }}>
          <li><b>Fall 2026</b> — Home groups launch for everyone exploring the move</li>
          <li><b>December 2026</b> — First vision trip to St. Augustine</li>
          <li><b>March 2027</b> — Second vision trip to St. Augustine</li>
          <li><b>Summer 2027</b> — Official church plant launch</li>
        </ol>
      </Card>

      <div>
        <h3 className="font-bold mb-3 px-1" style={{ color: INK }}>Explore</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <button onClick={() => onNav("guide")} className="text-left">
            <Card className="p-5 h-full hover:shadow-md transition-shadow">
              <BookOpen className="mb-2" color={GREEN_MID} size={22} />
              <h4 className="font-bold" style={{ color: INK }}>St. Augustine Guide</h4>
              <p className="text-xs mt-1" style={{ color: MUTED }}>Neighborhoods, schools, costs, and more</p>
            </Card>
          </button>
          <button onClick={() => onNav("updates")} className="text-left">
            <Card className="p-5 h-full hover:shadow-md transition-shadow">
              <Bell className="mb-2" color={GOLD} size={22} />
              <h4 className="font-bold" style={{ color: INK }}>Updates</h4>
              <p className="text-xs mt-1" style={{ color: MUTED }}>Announcements from the pastoral team</p>
            </Card>
          </button>
          <button onClick={() => onNav("community")} className="text-left">
            <Card className="p-5 h-full hover:shadow-md transition-shadow">
              <MessageCircle className="mb-2" color={WOOD} size={22} />
              <h4 className="font-bold" style={{ color: INK }}>Community</h4>
              <p className="text-xs mt-1" style={{ color: MUTED }}>Connect with others making the move</p>
            </Card>
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Guide ----------
const NEIGHBORHOODS = [
  ["St. Augustine Shores / South", "Affordable, low/no HOA, Old Florida feel", "Under $450K", "Mostly none", "Older homes; some flood zones"],
  ["World Golf Village", "Suburban, resort amenities, easy I-95 access", "$400K–$700K", "Yes, both common", "CDD adds up — verify exact figures"],
  ["Nocatee (Ponte Vedra)", "Fastest-growing area, water parks, trails, top schools", "$300K–$1M+", "Yes (CDD) + HOA", "Higher combined fees"],
  ["Silverleaf", "Newest growth corridor, new construction", "$400K–$700K+", "Likely both", "Still building out"],
  ["Palencia", "Gated, golf community, top-rated schools", "$500K–$1M+", "Yes, both", "Premium pricing"],
  ["RiverTown / Shearwater", "Newer family communities, strong schools", "$450K–$750K", "Yes, both common", "Verify CDD payoff schedule"],
  ["Anastasia Island / Vilano Beach", "Coastal, beach lifestyle, small-town feel", "$500K–$1M+", "Mostly none", "Higher flood/wind insurance"],
  ["St. Augustine Beach", "Walk-to-beach, pier, farmers market", "$450K–$900K+", "Varies", "Elevated flood insurance"],
  ["Historic Downtown / Lincolnville / Davis Shores", "Walkable, historic charm", "$400K–$900K+", "Mostly none", "Historic-district renovation rules"],
  ["Julington Creek / South Jacksonville", "Established, shorter Jax commute", "$350K–$600K", "Varies", "Confirm school zoning"],
];
const COSTS = [
  ["Homeowners insurance", "$2,185–$4,005/yr avg (NE FL)", "Coastal/flood-zone and older-roof homes price higher"],
  ["Flood insurance (if required)", "$800–$3,500/yr (AE); $3,000–$8,000+ (VE)", "Separate from homeowners insurance"],
  ["Property taxes", "~14–22 mills; ~$7,000–$8,000/yr on a $500K home", "Resets to purchase price after you buy"],
  ["HOA dues", "$300–$3,000+/yr single-family", "Covers common-area upkeep, amenities"],
  ["CDD fees", "$1,200–$3,500/yr, sometimes higher", "Infrastructure bond, often 30-year term, on the tax bill"],
];
function GuideScreen() {
  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h2 className="text-2xl mb-2" style={{ fontFamily: "Georgia, serif", color: INK, fontWeight: 700 }}>St. Augustine Relocation Guide</h2>
        <p className="text-sm leading-relaxed" style={{ color: "#3A3428" }}>
          We aren't just relocating — we're stewarding an assignment. God is inviting us to carry His presence
          into St. Augustine and watch a city built on 450 years of history become a city known for revival.
          This guide is here so practical details never crowd out faith — it's meant to remove fear, not add it.
        </p>
      </Card>
      <GuideSection title="Where to Live">
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[700px]">
            <thead><tr className="text-left border-b" style={{ borderColor: CARD_BORDER, color: MUTED }}>
              {["Area", "Vibe", "Price", "HOA/CDD", "Watch-Outs"].map((h) => <th key={h} className="py-2 pr-3 font-semibold">{h}</th>)}
            </tr></thead>
            <tbody>{NEIGHBORHOODS.map((r) => (
              <tr key={r[0]} className="border-b" style={{ borderColor: "#F5EFE3" }}>
                {r.map((c, i) => <td key={i} className="py-2 pr-3" style={{ color: i === 0 ? INK : "#3A3428", fontWeight: i === 0 ? 700 : 400 }}>{c}</td>)}
              </tr>
            ))}</tbody>
          </table>
        </div>
      </GuideSection>
      <GuideSection title="Schools">
        <ul className="list-disc pl-5 space-y-1 text-sm" style={{ color: "#3A3428" }}>
          <li>St. Johns County Schools is consistently ranked #1 in Florida — average school rating 10/10, top 5% statewide</li>
          <li>Top high schools: Ponte Vedra, Nease, Creekside, Bartram Trail — every traditional high school is A-rated</li>
          <li>Community name isn't a reliable guide to school zone — always verify the exact assignment for an address</li>
        </ul>
      </GuideSection>
      <GuideSection title="Cost of Housing">
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[600px]">
            <thead><tr className="text-left border-b" style={{ borderColor: CARD_BORDER, color: MUTED }}>
              {["Item", "Range (2026)", "Notes"].map((h) => <th key={h} className="py-2 pr-3 font-semibold">{h}</th>)}
            </tr></thead>
            <tbody>{COSTS.map((r) => (
              <tr key={r[0]} className="border-b" style={{ borderColor: "#F5EFE3" }}>
                {r.map((c, i) => <td key={i} className="py-2 pr-3" style={{ color: i === 0 ? INK : "#3A3428", fontWeight: i === 0 ? 700 : 400 }}>{c}</td>)}
              </tr>
            ))}</tbody>
          </table>
        </div>
      </GuideSection>
      <GuideSection title="Work & Income">
        <ul className="list-disc pl-5 space-y-1 text-sm" style={{ color: "#3A3428" }}>
          <li>St. Augustine leans on tourism, hospitality, healthcare, education, and small business</li>
          <li>Jacksonville (30–45 min north) offers corporate, healthcare, defense, and logistics roles — Naval Air Station Jacksonville alone anchors ~22,000 jobs</li>
          <li>Florida has no state income tax, which stretches every paycheck further</li>
        </ul>
      </GuideSection>
      <GuideSection title="Weather">
        <ul className="list-disc pl-5 space-y-1 text-sm" style={{ color: "#3A3428" }}>
          <li>Humid subtropical climate — warm and coastal year-round, sea breezes moderate the heat</li>
          <li>Hurricane season runs June 1–Nov 30, peaking late August–early October; St. Augustine has been relatively fortunate historically</li>
        </ul>
      </GuideSection>
      <GuideSection title="Safety">
        <ul className="list-disc pl-5 space-y-1 text-sm" style={{ color: "#3A3428" }}>
          <li>About 94% of analyzed St. Augustine neighborhoods carry an "A" safety grade</li>
          <li>Violent crime is low overall; most incidents are property crime concentrated in tourist-heavy commercial areas</li>
        </ul>
      </GuideSection>
      <GuideSection title="Community Life">
        <ul className="list-disc pl-5 space-y-1 text-sm" style={{ color: "#3A3428" }}>
          <li>Beaches: St. Augustine Beach, Anastasia State Park, Crescent Beach, Vilano Beach</li>
          <li>Family favorites: Alligator Farm, Fountain of Youth, Castillo de San Marcos, "Nights of Lights" every Nov–Jan</li>
          <li>The Nocatee Greenway offers miles of biking and walking trails</li>
        </ul>
      </GuideSection>
      <Card className="p-6 text-center italic text-sm" style={{ color: INK, fontFamily: "Georgia, serif" }}>
        "Arise, shine, for your light has come, and the glory of the Lord has risen upon you." — Isaiah 60:1
      </Card>
    </div>
  );
}
function GuideSection({ title, children }) {
  return <Card className="p-6"><h3 className="font-bold mb-3" style={{ color: INK }}>{title}</h3>{children}</Card>;
}

// ---------- Updates ----------
function UpdatesScreen({ updates, me, onMarkSeen, onToggleNotif, onGoToMe }) {
  useEffect(() => { onMarkSeen(); /* eslint-disable-next-line */ }, []);
  const sorted = [...updates].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return (
    <div className="space-y-4">
      {me ? (
        <Card className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm" style={{ color: INK }}>
            {me.notificationsEnabled ? <Bell size={16} color={GREEN_MID} /> : <BellOff size={16} color={MUTED} />}
            Notify me when new updates go out
          </div>
          <Toggle checked={!!me.notificationsEnabled} onChange={() => onToggleNotif()} />
        </Card>
      ) : (
        <Card className="p-4 text-sm" style={{ color: MUTED }}>
          <button onClick={onGoToMe} className="font-semibold underline" style={{ color: GREEN_MID }}>Sign up or log in</button> to manage notification preferences.
        </Card>
      )}
      {sorted.length === 0 && <Card className="p-8 text-center" style={{ color: MUTED }}>No updates yet — check back soon.</Card>}
      {sorted.map((u) => (
        <Card key={u.id} className="p-5">
          <div className="flex items-center gap-2 mb-1">
            <Pill color={u.type === "video" ? GREEN_DEEP : u.type === "audio" ? WOOD : GOLD} bg="#F5EFE3">
              {u.type === "video" ? <Video size={11} className="inline mr-1 -mt-0.5" /> : u.type === "audio" ? <Music size={11} className="inline mr-1 -mt-0.5" /> : null}
              {u.type}
            </Pill>
            <span className="text-xs" style={{ color: MUTED }}>{timeAgo(u.createdAt)}</span>
          </div>
          <h3 className="font-bold text-lg" style={{ color: INK }}>{u.title}</h3>
          <p className="text-sm mt-1 whitespace-pre-wrap" style={{ color: "#3A3428" }}>{u.body}</p>
          <MediaBlock type={u.type} url={u.mediaUrl} />
        </Card>
      ))}
    </div>
  );
}

// ---------- Community ----------
function CommunityScreen({ posts, setPosts, me, onGoToMe, isAdminModeration, onDeletePost }) {
  const [filter, setFilter] = useState("All");
  const [showNew, setShowNew] = useState(false);
  const filtered = filter === "All" ? posts : posts.filter((p) => p.category === filter);
  const sorted = [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const addPost = (p) => { setPosts([p, ...posts]); setShowNew(false); };
  const updatePost = (p) => setPosts(posts.map((x) => (x.id === p.id ? p : x)));
  const deleteComment = (postId, commentId) => {
    setPosts(posts.map((p) => (p.id === postId ? { ...p, comments: p.comments.filter((c) => c.id !== commentId) } : p)));
  };

  return (
    <div className="space-y-4">
      {isAdminModeration && (
        <div className="rounded-lg p-3 text-sm" style={{ background: "#FBF2E1", color: "#8A6314", border: "1px solid #E8CE96" }}>
          Moderation view — admins can remove posts or comments here. Posting/commenting as a family happens from the public portal.
        </div>
      )}
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-1 overflow-x-auto">
          {["All", ...POST_CATEGORIES].map((c) => (
            <button key={c} onClick={() => setFilter(c)} className="px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap"
              style={{ background: filter === c ? INK : "#F0E6D6", color: filter === c ? "white" : INK }}>{c}</button>
          ))}
        </div>
        {!isAdminModeration && (me ? (
          <button onClick={() => setShowNew(true)} className={btnPrimary + " flex items-center gap-1 whitespace-nowrap"} style={{ background: INK }}><Plus size={15} /> New Post</button>
        ) : (
          <button onClick={onGoToMe} className={btnGhost} style={{ borderColor: CARD_BORDER, color: INK }}>Log in to post</button>
        ))}
      </div>
      {showNew && <NewPostForm me={me} onCancel={() => setShowNew(false)} onCreate={addPost} />}
      {sorted.length === 0 && <Card className="p-8 text-center" style={{ color: MUTED }}>No posts yet in this category — be the first to share!</Card>}
      {sorted.map((p) => (
        <PostCard key={p.id} post={p} me={me} onUpdate={updatePost} onGoToMe={onGoToMe}
          onDelete={isAdminModeration ? () => onDeletePost(p.id) : null}
          onDeleteComment={isAdminModeration ? (commentId) => deleteComment(p.id, commentId) : null} />
      ))}
    </div>
  );
}

function NewPostForm({ me, onCancel, onCreate }) {
  const [category, setCategory] = useState(POST_CATEGORIES[0]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [error, setError] = useState("");
  const submit = () => {
    if (!title.trim()) { setError("Give your post a short title."); return; }
    onCreate({
      id: uid("PO"), category, title, body, mediaUrl,
      authorName: me.displayName || me.lastName + " Family", authorFamilyId: me.id,
      createdAt: new Date().toISOString(), likedBy: [], reactions: {}, comments: [],
    });
  };
  return (
    <Card className="p-5">
      {error && <div className="mb-3 text-sm rounded-lg px-3 py-2" style={{ color: ERROR, background: ERROR_BG }}>{error}</div>}
      <Field label="Category">
        <select className={inputCls} style={inputStyle} value={category} onChange={(e) => setCategory(e.target.value)}>
          {POST_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Title"><input className={inputCls} style={inputStyle} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Any recs for a pediatric dentist near Nocatee?" /></Field>
      <Field label="Details"><textarea className={inputCls} style={inputStyle} rows={3} value={body} onChange={(e) => setBody(e.target.value)} /></Field>
      <Field label="Photo or video link (optional)"><input className={inputCls} style={inputStyle} value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} placeholder="Paste a YouTube, Google Photos, or Drive link" /></Field>
      <div className="flex gap-3"><button onClick={submit} className={btnPrimary} style={{ background: INK }}>Post</button><button onClick={onCancel} className={btnGhost} style={{ borderColor: CARD_BORDER, color: INK }}>Cancel</button></div>
    </Card>
  );
}

function PostCard({ post, me, onUpdate, onGoToMe, onDelete, onDeleteComment }) {
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState("");
  const liked = me && post.likedBy?.includes(me.id);

  const toggleLike = () => {
    if (!me) return onGoToMe();
    const likedBy = liked ? post.likedBy.filter((id) => id !== me.id) : [...(post.likedBy || []), me.id];
    onUpdate({ ...post, likedBy });
  };
  const toggleReaction = (emoji) => {
    if (!me) return onGoToMe();
    const list = post.reactions?.[emoji] || [];
    const nextList = list.includes(me.id) ? list.filter((id) => id !== me.id) : [...list, me.id];
    onUpdate({ ...post, reactions: { ...post.reactions, [emoji]: nextList } });
  };
  const addComment = () => {
    if (!me) return onGoToMe();
    if (!comment.trim()) return;
    const c = { id: uid("C"), authorName: me.displayName || me.lastName + " Family", body: comment, createdAt: new Date().toISOString() };
    onUpdate({ ...post, comments: [...(post.comments || []), c] });
    setComment("");
  };

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <Pill color={WOOD} bg="#F0E6D6">{post.category}</Pill>
          <span className="text-xs" style={{ color: MUTED }}>{post.authorName} · {timeAgo(post.createdAt)}</span>
        </div>
        {onDelete && <button onClick={onDelete} style={{ color: ERROR }}><Trash2 size={15} /></button>}
      </div>
      <h3 className="font-bold text-lg" style={{ color: INK }}>{post.title}</h3>
      {post.body && <p className="text-sm mt-1 whitespace-pre-wrap" style={{ color: "#3A3428" }}>{post.body}</p>}
      <MediaBlock type="photo" url={post.mediaUrl} />

      <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t" style={{ borderColor: "#F5EFE3" }}>
        <button onClick={toggleLike} className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: liked ? "#FBEAE6" : "#F5EFE3", color: liked ? ERROR : INK }}>
          <Heart size={13} fill={liked ? ERROR : "none"} /> {post.likedBy?.length || 0}
        </button>
        {REACTIONS.map((e) => {
          const list = post.reactions?.[e] || [];
          const active = me && list.includes(me.id);
          return (
            <button key={e} onClick={() => toggleReaction(e)} className="px-2 py-1 rounded-full text-xs" style={{ background: active ? "#FBF2E1" : "#F5EFE3" }}>
              {e} {list.length > 0 && list.length}
            </button>
          );
        })}
        <button onClick={() => setShowComments(!showComments)} className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ml-auto" style={{ background: "#F5EFE3", color: INK }}>
          <MessageCircle size={13} /> {post.comments?.length || 0}
        </button>
      </div>

      {showComments && (
        <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: "#F5EFE3" }}>
          {(post.comments || []).map((c) => (
            <div key={c.id} className="text-sm rounded-lg px-3 py-2 flex items-start justify-between gap-2" style={{ background: "#F5EFE3" }}>
              <div>
                <span className="font-semibold" style={{ color: INK }}>{c.authorName}</span>{" "}
                <span style={{ color: "#3A3428" }}>{c.body}</span>
                <div className="text-[10px] mt-0.5" style={{ color: MUTED }}>{timeAgo(c.createdAt)}</div>
              </div>
              {onDeleteComment && <button onClick={() => onDeleteComment(c.id)} style={{ color: ERROR }}><Trash2 size={13} /></button>}
            </div>
          ))}
          <div className="flex gap-2">
            <input className={inputCls} style={inputStyle} placeholder={me ? "Write a comment…" : "Log in to comment"} value={comment} onChange={(e) => setComment(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addComment()} />
            <button onClick={addComment} className="px-3 rounded-lg text-white" style={{ background: INK }}><Send size={15} /></button>
          </div>
        </div>
      )}
    </Card>
  );
}

// ---------- Signup / login / profile ----------
function NewInterestForm({ onCancel, onCreated }) {
  const [f, setF] = useState(emptyFamily());
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const [error, setError] = useState("");
  const submit = () => {
    if (!f.lastName.trim() || !f.email.trim()) { setError("Please share at least a last name and email so we can reach you."); return; }
    onCreated(f);
  };
  return (
    <Card className="p-6">
      <h2 className="text-2xl mb-1" style={{ fontFamily: "Georgia, serif", color: INK, fontWeight: 700 }}>Tell Us About Your Family</h2>
      <p className="text-sm mb-5" style={{ color: MUTED }}>No step is too small — even "just curious" is a great place to start.</p>
      {error && <div className="mb-4 text-sm rounded-lg px-3 py-2" style={{ color: ERROR, background: ERROR_BG }}>{error}</div>}
      <div className="grid sm:grid-cols-2 gap-x-4">
        <Field label="Last Name"><input className={inputCls} style={inputStyle} value={f.lastName} onChange={set("lastName")} placeholder="Moore" /></Field>
        <Field label="Display Name (for Community posts)"><input className={inputCls} style={inputStyle} value={f.displayName} onChange={set("displayName")} placeholder="The Moores" /></Field>
        <Field label="Email"><input className={inputCls} style={inputStyle} value={f.email} onChange={set("email")} placeholder="you@email.com" /></Field>
        <Field label="Cell Phone"><input className={inputCls} style={inputStyle} value={f.cellPhone} onChange={set("cellPhone")} placeholder="(555) 555-5555" /></Field>
        <Field label="Current City"><input className={inputCls} style={inputStyle} value={f.currentCity} onChange={set("currentCity")} placeholder="Redding, CA" /></Field>
        <Field label="Adults in Household"><input type="number" min="1" className={inputCls} style={inputStyle} value={f.adults} onChange={set("adults")} /></Field>
        <Field label="Children in Household"><input type="number" min="0" className={inputCls} style={inputStyle} value={f.children} onChange={set("children")} /></Field>
      </div>
      <Field label="Family Members & Ages"><textarea className={inputCls} style={inputStyle} rows={2} value={f.familyMembers} onChange={set("familyMembers")} placeholder="Steve, Ruth, Hannah (8), Jack (5)" /></Field>
      <div className="grid sm:grid-cols-2 gap-x-4">
        <Field label="How committed do you feel right now?">
          <select className={inputCls} style={inputStyle} value={f.commitmentLevel} onChange={set("commitmentLevel")}>
            {COMMITMENT.map((c) => <option key={c.v} value={c.v}>{c.label}</option>)}
          </select>
        </Field>
        <Field label="Are you planning to move?">
          <select className={inputCls} style={inputStyle} value={f.movingStatus} onChange={set("movingStatus")}>
            <option>Yes</option><option>Maybe</option><option>No</option>
          </select>
        </Field>
      </div>
      <Field label="Anything you'd like a pastor to know? (optional)"><textarea className={inputCls} style={inputStyle} rows={3} value={f.notes} onChange={set("notes")} /></Field>
      <div className="flex gap-3 mt-4">
        <button onClick={submit} className={btnPrimary} style={{ background: INK }}>Submit</button>
        <button onClick={onCancel} className={btnGhost} style={{ borderColor: CARD_BORDER, color: INK }}>Cancel</button>
      </div>
    </Card>
  );
}

function WelcomeCode({ fam, onDone }) {
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard?.writeText(fam.accessCode).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  return (
    <Card className="p-8 text-center">
      <Sparkles className="mx-auto mb-3" color={GOLD} size={32} />
      <h2 className="text-2xl mb-2" style={{ fontFamily: "Georgia, serif", color: INK, fontWeight: 700 }}>Welcome to the Family!</h2>
      <p className="mb-6" style={{ color: "#3A3428" }}>We're honored you're taking this step. Save this access code — you'll use it with your email to come back anytime.</p>
      <div className="inline-flex items-center gap-3 rounded-xl px-6 py-4 font-mono text-2xl tracking-widest mb-6 text-white" style={{ background: INK }}>
        {fam.accessCode}
        <button onClick={copy} style={{ color: GOLD }}>{copied ? <CheckCircle2 size={22} /> : <Copy size={22} />}</button>
      </div>
      <div><button onClick={onDone} className={btnPrimary} style={{ background: INK }}>Done</button></div>
    </Card>
  );
}

function ReturningLogin({ families, onFound, onCancel }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const submit = () => {
    const fam = families.find((f) => f.email.trim().toLowerCase() === email.trim().toLowerCase() && f.accessCode === code.trim().toUpperCase());
    if (!fam) { setError("We couldn't match that email + code. Double check, or sign up fresh if this is your first time."); return; }
    onFound(fam);
  };
  return (
    <Card className="p-6 max-w-md mx-auto">
      <h2 className="text-2xl mb-4" style={{ fontFamily: "Georgia, serif", color: INK, fontWeight: 700 }}>Welcome Back</h2>
      {error && <div className="mb-4 text-sm rounded-lg px-3 py-2" style={{ color: ERROR, background: ERROR_BG }}>{error}</div>}
      <Field label="Email"><input className={inputCls} style={inputStyle} value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
      <Field label="Access Code"><input className={inputCls + " font-mono uppercase"} style={inputStyle} value={code} onChange={(e) => setCode(e.target.value)} /></Field>
      <div className="flex gap-3 mt-2">
        <button onClick={submit} className={btnPrimary} style={{ background: INK }}>Log In</button>
        <button onClick={onCancel} className={btnGhost} style={{ borderColor: CARD_BORDER, color: INK }}>Cancel</button>
      </div>
    </Card>
  );
}

function MyProfile({ fam, onSave, onLogout }) {
  const [f, setF] = useState(fam);
  const [saved, setSaved] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = () => { onSave(f); setSaved(true); setTimeout(() => setSaved(false), 1800); };
  const ci = commitInfo(f.commitmentLevel);
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-2xl" style={{ fontFamily: "Georgia, serif", color: INK, fontWeight: 700 }}>The {f.lastName} Family</h2>
        <button onClick={onLogout} className="text-sm flex items-center gap-1" style={{ color: MUTED }}><LogOut size={14} /> Log out</button>
      </div>
      <Pill color={ci.color} bg="#F5EFE3">{ci.label}</Pill>
      {saved && <div className="mt-3 text-sm rounded-lg px-3 py-2 flex items-center gap-2" style={{ color: GREEN_DEEP, background: "#E9F1EB" }}><CheckCircle2 size={16} /> Saved — thank you for keeping us updated!</div>}

      <div className="flex items-center justify-between rounded-lg p-3 mt-4" style={{ background: "#F5EFE3" }}>
        <div className="flex items-center gap-2 text-sm" style={{ color: INK }}>
          {f.notificationsEnabled ? <Bell size={16} color={GREEN_MID} /> : <BellOff size={16} color={MUTED} />} Notify me about new updates
        </div>
        <Toggle checked={!!f.notificationsEnabled} onChange={(v) => setF({ ...f, notificationsEnabled: v })} />
      </div>

      <div className="grid sm:grid-cols-2 gap-x-4 mt-4">
        <Field label="Display Name (for Community posts)"><input className={inputCls} style={inputStyle} value={f.displayName} onChange={set("displayName")} /></Field>
        <Field label="Family Members & Ages"><textarea className={inputCls} style={inputStyle} rows={2} value={f.familyMembers} onChange={set("familyMembers")} /></Field>
        <Field label="Cell Phone"><input className={inputCls} style={inputStyle} value={f.cellPhone} onChange={set("cellPhone")} /></Field>
        <Field label="Current City"><input className={inputCls} style={inputStyle} value={f.currentCity} onChange={set("currentCity")} /></Field>
        <Field label="Target Move Date"><input className={inputCls} style={inputStyle} value={f.targetMoveDate} onChange={set("targetMoveDate")} placeholder="e.g. June 2027" /></Field>
        <Field label="How committed do you feel now?">
          <select className={inputCls} style={inputStyle} value={f.commitmentLevel} onChange={set("commitmentLevel")}>
            {COMMITMENT.map((c) => <option key={c.v} value={c.v}>{c.label}</option>)}
          </select>
        </Field>
        <Field label="Are you planning to move?">
          <select className={inputCls} style={inputStyle} value={f.movingStatus} onChange={set("movingStatus")}>
            <option>Yes</option><option>Maybe</option><option>No</option>
          </select>
        </Field>
        <Field label="Employment Plan"><input className={inputCls} style={inputStyle} value={f.employmentPlan} onChange={set("employmentPlan")} /></Field>
        <Field label="Housing Plan"><input className={inputCls} style={inputStyle} value={f.housingPlan} onChange={set("housingPlan")} /></Field>
      </div>
      <Field label="Note to the pastoral team"><textarea className={inputCls} style={inputStyle} rows={3} value={f.notes} onChange={set("notes")} /></Field>
      <button onClick={save} className={btnPrimary} style={{ background: INK }}>Save Changes</button>
    </Card>
  );
}

// ================= ADMIN APP =================
function AdminApp({ onExit }) {
  const [admins, setAdmins, adminsLoaded] = useShared("hc_admins", null);
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [forceChange, setForceChange] = useState(false);

  useEffect(() => {
    if (adminsLoaded && (!admins || admins.length === 0)) setAdmins([DEFAULT_ADMIN]);
  }, [adminsLoaded]); // eslint-disable-line

  if (!adminsLoaded || !admins) return <LoadingScreen />;

  if (!currentAdmin) {
    return <AdminGate admins={admins} onExit={onExit} onLogin={(a) => { setCurrentAdmin(a); setForceChange(!!a.mustChangePassword); }} />;
  }
  if (forceChange) {
    return (
      <ForcePasswordChange
        admin={currentAdmin}
        onDone={(newPass) => {
          const updated = admins.map((a) => (a.id === currentAdmin.id ? { ...a, password: newPass, mustChangePassword: false } : a));
          setAdmins(updated);
          setCurrentAdmin({ ...currentAdmin, password: newPass, mustChangePassword: false });
          setForceChange(false);
        }}
      />
    );
  }
  return (
    <AdminDashboard
      role={currentAdmin.role} currentAdmin={currentAdmin} admins={admins} setAdmins={setAdmins}
      onLogout={() => setCurrentAdmin(null)} onExit={onExit}
    />
  );
}

function AdminGate({ admins, onExit, onLogin }) {
  const [step, setStep] = useState("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [sentCode, setSentCode] = useState("");
  const [matched, setMatched] = useState(null);
  const [error, setError] = useState("");

  const submitCreds = () => {
    const a = admins.find((x) => x.email.trim().toLowerCase() === email.trim().toLowerCase() && x.password === password);
    if (!a) { setError("Email or password not recognized."); return; }
    setSentCode(gen6()); setMatched(a); setStep("verify"); setError("");
  };
  const submitVerify = () => {
    if (code.trim() !== sentCode) { setError("That code didn't match. Try again."); return; }
    onLogin(matched);
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: PAPER }}>
      <Card className="p-8 max-w-sm w-full mx-4">
        <div className="flex justify-center mb-5"><Logo size="text-xl" /></div>
        <h2 className="text-center font-bold mb-1" style={{ color: INK }}>Team & Admin Access</h2>
        <p className="text-center text-xs mb-5" style={{ color: MUTED }}>Individual accounts, two access levels, two-step verification.</p>
        {error && <div className="mb-3 text-sm rounded-lg px-3 py-2" style={{ color: ERROR, background: ERROR_BG }}>{error}</div>}

        {step === "credentials" && (
          <>
            <Field label="Email"><input className={inputCls} style={inputStyle} value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submitCreds()} /></Field>
            <Field label="Password"><input type="password" className={inputCls} style={inputStyle} value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submitCreds()} /></Field>
            <button onClick={submitCreds} className={btnPrimary + " w-full justify-center"} style={{ background: INK }}>Continue</button>
          </>
        )}
        {step === "verify" && (
          <>
            <div className="rounded-lg p-4 mb-4 text-center" style={{ background: "#F5EFE3" }}>
              <p className="text-xs mb-2" style={{ color: MUTED }}>Prototype verification code (would be emailed/texted in production):</p>
              <div className="font-mono text-2xl tracking-widest" style={{ color: INK }}>{sentCode}</div>
            </div>
            <Field label="Enter the 6-digit code"><input className={inputCls + " font-mono text-center text-lg tracking-widest"} style={inputStyle} value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submitVerify()} /></Field>
            <button onClick={submitVerify} className={btnPrimary + " w-full justify-center"} style={{ background: INK }}>Verify & Enter</button>
          </>
        )}
        <button onClick={onExit} className="w-full text-center text-sm mt-3" style={{ color: MUTED }}>← Back</button>
        <div className="mt-5 text-[11px] leading-relaxed rounded-lg p-3" style={{ color: "#8A8065", background: "#F5EFE3" }}>
          <b>Security note:</b> this prototype runs client-side with no real server, so the verification code is
          shown on-screen instead of actually being emailed or texted. Before real families' financial and pastoral
          data lives here long-term, this login should move to a real authentication provider.
        </div>
      </Card>
    </div>
  );
}

function ForcePasswordChange({ admin, onDone }) {
  const [p1, setP1] = useState(""); const [p2, setP2] = useState(""); const [error, setError] = useState("");
  const submit = () => {
    if (p1.length < 8) { setError("Use at least 8 characters."); return; }
    if (p1 !== p2) { setError("Passwords don't match."); return; }
    onDone(p1);
  };
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: PAPER }}>
      <Card className="p-8 max-w-sm w-full mx-4">
        <h2 className="text-center font-bold mb-1" style={{ color: INK }}>Set a New Password</h2>
        <p className="text-center text-xs mb-5" style={{ color: MUTED }}>Welcome, {admin.email}. Please replace the temporary password before continuing.</p>
        {error && <div className="mb-3 text-sm rounded-lg px-3 py-2" style={{ color: ERROR, background: ERROR_BG }}>{error}</div>}
        <Field label="New Password"><input type="password" className={inputCls} style={inputStyle} value={p1} onChange={(e) => setP1(e.target.value)} /></Field>
        <Field label="Confirm Password"><input type="password" className={inputCls} style={inputStyle} value={p2} onChange={(e) => setP2(e.target.value)} /></Field>
        <button onClick={submit} className={btnPrimary + " w-full justify-center"} style={{ background: INK }}>Save & Continue</button>
      </Card>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <Card className="p-4 flex items-center gap-3">
      <div className="p-2 rounded-lg" style={{ background: color + "1F" }}><Icon size={20} color={color} /></div>
      <div><div className="text-2xl font-bold" style={{ color: INK }}>{value}</div><div className="text-xs" style={{ color: MUTED }}>{label}</div></div>
    </Card>
  );
}

function AdminDashboard({ role, currentAdmin, admins, setAdmins, onLogout, onExit }) {
  const [families, setFamilies, famLoaded] = useShared("hc_families", []);
  const [groups, setGroups, grpLoaded] = useShared("hc_groups", AREAS.filter((a) => a !== "Unassigned").map((a) => ({ id: uid("G"), area: a, leader: "", apprentice: "", adults: 0, children: 0, avgAttendance: 0, multiplicationGoal: "", readyToSplit: "No", notes: "" })));
  const [leaders, setLeaders, ldrLoaded] = useShared("hc_leadership", []);
  const [financial, setFinancial, finLoaded] = useShared("hc_financial", []);
  const [updates, setUpdates, updLoaded] = useShared("hc_updates", []);
  const [posts, setPosts, postsLoaded] = useShared("hc_posts", []);
  const [tab, setTab] = useState("dashboard");
  const [selectedFamily, setSelectedFamily] = useState(null);

  const loaded = famLoaded && grpLoaded && ldrLoaded && finLoaded && updLoaded && postsLoaded;
  if (!loaded) return <LoadingScreen />;

  const isFull = role === "full";
  const tabs = [
    { k: "dashboard", label: "Dashboard", icon: Home },
    { k: "families", label: "Families", icon: Users },
    { k: "groups", label: "House Churches", icon: MapPin },
    { k: "leadership", label: "Leadership", icon: Star },
    { k: "updates", label: "Updates", icon: Bell },
    { k: "community", label: "Community", icon: MessageCircle },
    ...(isFull ? [{ k: "financial", label: "Financial Partners", icon: Shield }] : []),
    ...(isFull ? [{ k: "accounts", label: "Admin Accounts", icon: UserCog }] : []),
  ];

  const committedCount = families.filter((f) => Number(f.commitmentLevel) >= 4).length;
  const movingYes = families.filter((f) => f.movingStatus === "Yes").length;
  const totalPeople = families.reduce((s, f) => s + Number(f.adults || 0) + Number(f.children || 0), 0);

  return (
    <div className="min-h-screen flex flex-col">
      <div className="px-5 py-4 flex items-center justify-between" style={{ background: INK }}>
        <Logo dark size="text-base" />
        <div className="flex items-center gap-3">
          <span className="text-xs hidden sm:inline" style={{ color: "#A79E8C" }}>{currentAdmin.email}</span>
          <Pill color={isFull ? GREEN_DEEP : GOLD} bg={isFull ? "#E9F1EB" : "#FBF2E1"}>
            {isFull ? <ShieldCheck size={13} className="inline mr-1 -mt-0.5" /> : <ShieldAlert size={13} className="inline mr-1 -mt-0.5" />}
            {isFull ? "Full Access" : "Limited Access"}
          </Pill>
          <button onClick={onLogout} className="text-sm flex items-center gap-1" style={{ color: "#EDE7D6" }}><LogOut size={14} /> Log out</button>
          <button onClick={onExit} className="text-sm" style={{ color: "#EDE7D6" }}>Exit</button>
        </div>
      </div>
      <Sunbar />
      <div className="bg-white border-b px-5 flex gap-1 overflow-x-auto" style={{ borderColor: CARD_BORDER }}>
        {tabs.map((t) => (
          <button key={t.k} onClick={() => setTab(t.k)} className="flex items-center gap-1.5 px-4 py-3 text-sm font-semibold border-b-2 whitespace-nowrap"
            style={{ borderColor: tab === t.k ? GOLD : "transparent", color: tab === t.k ? INK : MUTED }}>
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 max-w-6xl w-full mx-auto px-5 py-6">
        {tab === "dashboard" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard label="Households" value={families.length} icon={Users} color={GREEN_MID} />
              <StatCard label="Total People" value={totalPeople} icon={Heart} color={GOLD} />
              <StatCard label="Committed (4-5)" value={committedCount} icon={Star} color={GREEN_DEEP} />
              <StatCard label="Confirmed Moving" value={movingYes} icon={Home} color={WOOD} />
            </div>
            <Card className="p-5">
              <h3 className="font-bold mb-3" style={{ color: INK }}>Households by House Church Area</h3>
              <div className="space-y-2">
                {AREAS.map((a) => {
                  const count = families.filter((f) => f.houseChurchArea === a).length;
                  const pct = families.length ? (count / families.length) * 100 : 0;
                  return (
                    <div key={a} className="flex items-center gap-3 text-sm">
                      <div className="w-40 truncate" style={{ color: "#3A3428" }}>{a}</div>
                      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "#F0E6D6" }}><div className="h-full" style={{ width: pct + "%", background: GREEN_MID }} /></div>
                      <div className="w-6 text-right" style={{ color: MUTED }}>{count}</div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        )}
        {tab === "families" && <FamiliesTab families={families} setFamilies={setFamilies} isFull={isFull} selected={selectedFamily} setSelected={setSelectedFamily} />}
        {tab === "groups" && <GroupsTab groups={groups} setGroups={setGroups} />}
        {tab === "leadership" && <LeadershipTab leaders={leaders} setLeaders={setLeaders} isFull={isFull} />}
        {tab === "updates" && <AdminUpdatesTab updates={updates} setUpdates={setUpdates} author={currentAdmin.email} />}
        {tab === "community" && <CommunityScreen posts={posts} setPosts={setPosts} me={null} onGoToMe={() => {}} isAdminModeration onDeletePost={(id) => setPosts(posts.filter((p) => p.id !== id))} />}
        {tab === "financial" && isFull && <FinancialTab financial={financial} setFinancial={setFinancial} families={families} />}
        {tab === "accounts" && isFull && <AdminAccountsTab admins={admins} setAdmins={setAdmins} currentAdmin={currentAdmin} />}
      </div>
    </div>
  );
}

function AdminUpdatesTab({ updates, setUpdates, author }) {
  const [showNew, setShowNew] = useState(false);
  const [type, setType] = useState("text");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    if (!title.trim()) { setError("Give the update a title."); return; }
    setUpdates([{ id: uid("U"), type, title, body, mediaUrl, author, createdAt: new Date().toISOString() }, ...updates]);
    setTitle(""); setBody(""); setMediaUrl(""); setType("text"); setShowNew(false); setError("");
  };
  const remove = (id) => setUpdates(updates.filter((u) => u.id !== id));

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShowNew(!showNew)} className={btnPrimary + " flex items-center gap-1"} style={{ background: INK }}><Plus size={15} /> Post Update</button>
      </div>
      {showNew && (
        <Card className="p-5">
          {error && <div className="mb-3 text-sm rounded-lg px-3 py-2" style={{ color: ERROR, background: ERROR_BG }}>{error}</div>}
          <Field label="Type">
            <select className={inputCls} style={inputStyle} value={type} onChange={(e) => setType(e.target.value)}>
              <option value="text">Text</option><option value="video">Video</option><option value="audio">Audio</option>
            </select>
          </Field>
          <Field label="Title"><input className={inputCls} style={inputStyle} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Message"><textarea className={inputCls} style={inputStyle} rows={3} value={body} onChange={(e) => setBody(e.target.value)} /></Field>
          {type !== "text" && (
            <Field label={type === "video" ? "Video link (YouTube, Vimeo, or direct link)" : "Audio link (direct MP3/audio file link)"}>
              <input className={inputCls} style={inputStyle} value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} />
            </Field>
          )}
          <div className="flex gap-3"><button onClick={submit} className={btnPrimary} style={{ background: INK }}>Publish</button><button onClick={() => setShowNew(false)} className={btnGhost} style={{ borderColor: CARD_BORDER, color: INK }}>Cancel</button></div>
        </Card>
      )}
      {updates.length === 0 && <Card className="p-8 text-center" style={{ color: MUTED }}>No updates posted yet.</Card>}
      {updates.map((u) => (
        <Card key={u.id} className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Pill color={u.type === "video" ? GREEN_DEEP : u.type === "audio" ? WOOD : GOLD} bg="#F5EFE3">{u.type}</Pill>
              <span className="text-xs" style={{ color: MUTED }}>{timeAgo(u.createdAt)}</span>
            </div>
            <button onClick={() => remove(u.id)} style={{ color: ERROR }}><Trash2 size={15} /></button>
          </div>
          <h3 className="font-bold text-lg mt-1" style={{ color: INK }}>{u.title}</h3>
          <p className="text-sm mt-1" style={{ color: "#3A3428" }}>{u.body}</p>
          <MediaBlock type={u.type} url={u.mediaUrl} />
        </Card>
      ))}
    </div>
  );
}

function AdminAccountsTab({ admins, setAdmins, currentAdmin }) {
  const [showNew, setShowNew] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("limited");
  const [tempShown, setTempShown] = useState(null);
  const [error, setError] = useState("");

  const create = () => {
    if (!email.trim()) { setError("Enter an email."); return; }
    if (admins.some((a) => a.email.toLowerCase() === email.trim().toLowerCase())) { setError("That email already has an account."); return; }
    const temp = Math.random().toString(36).slice(2, 6) + gen6().slice(0, 4);
    const acct = { id: uid("A"), email: email.trim(), password: temp, role, mustChangePassword: true };
    setAdmins([...admins, acct]);
    setTempShown(acct); setEmail(""); setError("");
  };
  const remove = (id) => {
    const fullAdmins = admins.filter((a) => a.role === "full");
    const target = admins.find((a) => a.id === id);
    if (target?.role === "full" && fullAdmins.length <= 1) { setError("Keep at least one full-access account."); return; }
    setAdmins(admins.filter((a) => a.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg p-3 text-sm" style={{ background: "#FBF2E1", color: "#8A6314", border: "1px solid #E8CE96" }}>
        Each teammate should have their own login. New accounts get a one-time temporary password and must set their own on first sign-in.
      </div>
      {error && <div className="text-sm rounded-lg px-3 py-2" style={{ color: ERROR, background: ERROR_BG }}>{error}</div>}
      {tempShown && (
        <Card className="p-4">
          <p className="text-sm mb-2" style={{ color: INK }}>Account created for <b>{tempShown.email}</b>. Share this temporary password securely (it won't be shown again):</p>
          <div className="font-mono text-lg rounded-lg px-4 py-2 inline-block text-white" style={{ background: INK }}>{tempShown.password}</div>
          <div><button onClick={() => setTempShown(null)} className="text-xs mt-2" style={{ color: MUTED }}>Dismiss</button></div>
        </Card>
      )}
      <div className="flex justify-end">
        <button onClick={() => setShowNew(!showNew)} className={btnPrimary + " flex items-center gap-1"} style={{ background: INK }}><Plus size={15} /> Add Admin</button>
      </div>
      {showNew && (
        <Card className="p-5">
          <Field label="Email"><input className={inputCls} style={inputStyle} value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Access Level">
            <select className={inputCls} style={inputStyle} value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="limited">Limited Access</option><option value="full">Full Access</option>
            </select>
          </Field>
          <button onClick={create} className={btnPrimary} style={{ background: INK }}>Create Account</button>
        </Card>
      )}
      <Card className="p-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b" style={{ borderColor: CARD_BORDER, color: MUTED }}>
            <th className="py-2 pr-4 font-semibold">Email</th><th className="py-2 pr-4 font-semibold">Access</th><th className="py-2 pr-4 font-semibold">Status</th><th></th>
          </tr></thead>
          <tbody>
            {admins.map((a) => (
              <tr key={a.id} className="border-b" style={{ borderColor: "#F5EFE3" }}>
                <td className="py-2 pr-4" style={{ color: INK }}>{a.email} {a.id === currentAdmin.id && <span style={{ color: MUTED }}>(you)</span>}</td>
                <td className="py-2 pr-4"><Pill color={a.role === "full" ? GREEN_DEEP : GOLD} bg={a.role === "full" ? "#E9F1EB" : "#FBF2E1"}>{a.role === "full" ? "Full" : "Limited"}</Pill></td>
                <td className="py-2 pr-4 text-xs" style={{ color: MUTED }}>{a.mustChangePassword ? "Awaiting first login" : "Active"}</td>
                <td className="py-2 pr-4"><button onClick={() => remove(a.id)} style={{ color: ERROR }} className="text-xs">Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function FamiliesTab({ families, setFamilies, isFull, selected, setSelected }) {
  const [query, setQuery] = useState("");
  const [showNew, setShowNew] = useState(false);
  const filtered = useMemo(() => families.filter((f) => (f.lastName + f.email + f.currentCity).toLowerCase().includes(query.toLowerCase())), [families, query]);
  const update = (fam) => { fam.updatedAt = new Date().toISOString(); setFamilies(families.map((f) => (f.id === fam.id ? fam : f))); setSelected(fam); };
  const create = (fam) => { setFamilies([...families, fam]); setShowNew(false); };
  const selectedFam = selected ? families.find((f) => f.id === selected.id) : null;

  return (
    <div className="grid lg:grid-cols-5 gap-5">
      <div className="lg:col-span-2 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: MUTED }} />
            <input className={inputCls + " pl-8"} style={inputStyle} placeholder="Search families…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <button onClick={() => setShowNew(true)} className={btnPrimary + " flex items-center gap-1 whitespace-nowrap"} style={{ background: INK }}><Plus size={15} /> Add</button>
        </div>
        <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
          {filtered.length === 0 && <p className="text-sm p-4 text-center" style={{ color: MUTED }}>No families yet — this list will fill up fast once the word gets out.</p>}
          {filtered.map((f) => {
            const ci = commitInfo(f.commitmentLevel);
            return (
              <button key={f.id} onClick={() => setSelected(f)} className="w-full text-left">
                <Card className="p-3 hover:shadow-md transition-shadow" style={selectedFam?.id === f.id ? { boxShadow: `0 0 0 2px ${GOLD}` } : {}}>
                  <div className="flex justify-between items-center">
                    <div className="font-bold" style={{ color: INK }}>{f.lastName || "Unnamed"} Family</div>
                    <Pill color={ci.color} bg="#F5EFE3">{ci.label.split(" · ")[0]}</Pill>
                  </div>
                  <div className="text-xs mt-1" style={{ color: MUTED }}>{f.currentCity || "City unknown"} · {f.houseChurchArea}</div>
                </Card>
              </button>
            );
          })}
        </div>
      </div>
      <div className="lg:col-span-3">
        {showNew && <FamilyEditor isFull={isFull} onSave={create} onCancel={() => setShowNew(false)} isNew />}
        {!showNew && selectedFam && <FamilyEditor key={selectedFam.id} fam={selectedFam} isFull={isFull} onSave={update} onCancel={() => setSelected(null)} />}
        {!showNew && !selectedFam && <Card className="p-10 text-center" style={{ color: MUTED }}><Users className="mx-auto mb-2" size={28} />Select a family to view their story, or add a new one.</Card>}
      </div>
    </div>
  );
}

function FamilyEditor({ fam, isFull, onSave, onCancel, isNew }) {
  const [f, setF] = useState(fam || emptyFamily());
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ci = commitInfo(f.commitmentLevel);
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-xl" style={{ fontFamily: "Georgia, serif", color: INK, fontWeight: 700 }}>{isNew ? "New Household" : `The ${f.lastName || "—"} Family`}</h3>
        <button onClick={onCancel}><X size={18} style={{ color: MUTED }} /></button>
      </div>
      {!isNew && <Pill color={ci.color} bg="#F5EFE3">{ci.label}</Pill>}
      <div className="grid sm:grid-cols-2 gap-x-4 mt-4">
        <Field label="Last Name"><input className={inputCls} style={inputStyle} value={f.lastName} onChange={set("lastName")} /></Field>
        <Field label="Leadership Role"><input className={inputCls} style={inputStyle} value={f.leadershipRole} onChange={set("leadershipRole")} placeholder="Member, Elder, Home Group Leader…" /></Field>
        <Field label="Email"><input className={inputCls} style={inputStyle} value={f.email} onChange={set("email")} /></Field>
        <Field label="Cell Phone"><input className={inputCls} style={inputStyle} value={f.cellPhone} onChange={set("cellPhone")} /></Field>
        <Field label="Adults"><input type="number" className={inputCls} style={inputStyle} value={f.adults} onChange={set("adults")} /></Field>
        <Field label="Children"><input type="number" className={inputCls} style={inputStyle} value={f.children} onChange={set("children")} /></Field>
        <Field label="Current City"><input className={inputCls} style={inputStyle} value={f.currentCity} onChange={set("currentCity")} /></Field>
        <Field label="Target Move Date"><input className={inputCls} style={inputStyle} value={f.targetMoveDate} onChange={set("targetMoveDate")} /></Field>
        <Field label="Moving?"><select className={inputCls} style={inputStyle} value={f.movingStatus} onChange={set("movingStatus")}><option>Yes</option><option>Maybe</option><option>No</option></select></Field>
        <Field label="Commitment Level"><select className={inputCls} style={inputStyle} value={f.commitmentLevel} onChange={set("commitmentLevel")}>{COMMITMENT.map((c) => <option key={c.v} value={c.v}>{c.label}</option>)}</select></Field>
        <Field label="House Church Area"><select className={inputCls} style={inputStyle} value={f.houseChurchArea} onChange={set("houseChurchArea")}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></Field>
        <Field label="Employment Plan"><input className={inputCls} style={inputStyle} value={f.employmentPlan} onChange={set("employmentPlan")} /></Field>
        <Field label="Housing Plan"><input className={inputCls} style={inputStyle} value={f.housingPlan} onChange={set("housingPlan")} /></Field>
      </div>
      <Field label="Family Members & Ages"><textarea className={inputCls} style={inputStyle} rows={2} value={f.familyMembers} onChange={set("familyMembers")} /></Field>
      <Field label="General Notes"><textarea className={inputCls} style={inputStyle} rows={2} value={f.notes} onChange={set("notes")} /></Field>
      <div className="mt-5 pt-4 border-t" style={{ borderColor: CARD_BORDER }}>
        <div className="flex items-center gap-2 mb-3">
          {isFull ? <Unlock size={15} color={GREEN_DEEP} /> : <Lock size={15} color={MUTED} />}
          <h4 className="font-bold text-sm" style={{ color: INK }}>Pastoral Care & Readiness</h4>
          {!isFull && <span className="text-xs" style={{ color: MUTED }}>(full access only)</span>}
        </div>
        {isFull ? (
          <div className="grid sm:grid-cols-2 gap-x-4">
            <Field label="Job Secure?"><select className={inputCls} style={inputStyle} value={f.jobSecure} onChange={set("jobSecure")}><option>In Process</option><option>Secured</option><option>At Risk</option><option>N/A</option></select></Field>
            <Field label="Housing Secure?"><select className={inputCls} style={inputStyle} value={f.housingSecure} onChange={set("housingSecure")}><option>In Process</option><option>Secured</option><option>At Risk</option><option>N/A</option></select></Field>
            <Field label="Financial Readiness"><input className={inputCls} style={inputStyle} value={f.financialReadiness} onChange={set("financialReadiness")} /></Field>
            <Field label="Risk Level"><input className={inputCls} style={inputStyle} value={f.riskLevel} onChange={set("riskLevel")} placeholder="Low / Medium / High" /></Field>
            <div className="sm:col-span-2"><Field label="Action Needed"><textarea className={inputCls} style={inputStyle} rows={2} value={f.actionNeeded} onChange={set("actionNeeded")} /></Field></div>
            <div className="sm:col-span-2"><Field label="Private Pastoral Notes"><textarea className={inputCls} style={inputStyle} rows={3} value={f.pastoralNotes} onChange={set("pastoralNotes")} /></Field></div>
          </div>
        ) : (
          <div className="rounded-lg p-4 text-sm flex items-center gap-2" style={{ background: "#F5EFE3", color: MUTED }}><Lock size={14} /> Financial readiness, risk level, and private pastoral notes are visible to full-access admins only.</div>
        )}
      </div>
      {!isNew && (
        <div className="mt-4 text-xs flex items-center gap-4" style={{ color: MUTED }}>
          <span>Access code: <span className="font-mono">{f.accessCode}</span></span>
          <span>Last updated: {new Date(f.updatedAt).toLocaleDateString()}</span>
        </div>
      )}
      <div className="flex gap-3 mt-4">
        <button onClick={() => onSave(f)} className={btnPrimary} style={{ background: INK }}>Save</button>
        <button onClick={onCancel} className={btnGhost} style={{ borderColor: CARD_BORDER, color: INK }}>Cancel</button>
      </div>
    </Card>
  );
}

function GroupsTab({ groups, setGroups }) {
  const update = (g) => setGroups(groups.map((x) => (x.id === g.id ? g : x)));
  return (
    <Card className="p-4 overflow-x-auto">
      <table className="w-full text-sm min-w-[900px]">
        <thead><tr className="text-left border-b" style={{ color: MUTED, borderColor: CARD_BORDER }}>
          {["Area", "Leader", "Apprentice", "Adults", "Children", "Avg. Attendance", "Multiplication Goal", "Ready to Split?", "Notes"].map((h) => <th key={h} className="py-2 pr-4 font-semibold">{h}</th>)}
        </tr></thead>
        <tbody>
          {groups.map((g) => (
            <tr key={g.id} className="border-b" style={{ borderColor: "#F5EFE3" }}>
              <td className="py-2 pr-4 font-semibold whitespace-nowrap" style={{ color: INK }}>{g.area}</td>
              {["leader", "apprentice"].map((k) => <td key={k} className="py-2 pr-4"><input className="w-32 px-2 py-1 rounded border" style={{ borderColor: CARD_BORDER }} value={g[k]} onChange={(e) => update({ ...g, [k]: e.target.value })} /></td>)}
              {["adults", "children", "avgAttendance"].map((k) => <td key={k} className="py-2 pr-4"><input type="number" className="w-16 px-2 py-1 rounded border" style={{ borderColor: CARD_BORDER }} value={g[k]} onChange={(e) => update({ ...g, [k]: e.target.value })} /></td>)}
              <td className="py-2 pr-4"><input className="w-32 px-2 py-1 rounded border" style={{ borderColor: CARD_BORDER }} value={g.multiplicationGoal} onChange={(e) => update({ ...g, multiplicationGoal: e.target.value })} /></td>
              <td className="py-2 pr-4"><select className="px-2 py-1 rounded border" style={{ borderColor: CARD_BORDER }} value={g.readyToSplit} onChange={(e) => update({ ...g, readyToSplit: e.target.value })}><option>No</option><option>Almost</option><option>Yes</option></select></td>
              <td className="py-2 pr-4"><input className="w-40 px-2 py-1 rounded border" style={{ borderColor: CARD_BORDER }} value={g.notes} onChange={(e) => update({ ...g, notes: e.target.value })} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

const LEADER_RATING = [
  { v: 1, label: "1 · Faithful" }, { v: 2, label: "2 · Serves Well" }, { v: 3, label: "3 · Leads Small Teams" },
  { v: 4, label: "4 · Multiplies Leaders" }, { v: 5, label: "5 · Ready for Major Responsibility" },
];
const emptyLeader = () => ({ id: uid("L"), name: "", elderCandidate: "No", houseChurchLeader: "No", apprenticeLeader: "No", kidsLeader: "No", worshipLeader: "No", prayerLeader: "No", marketplaceLeader: "No", portugueseTeam: "No", leadershipRating: 1, trainingCompleted: "No", notes: "" });

function LeadershipTab({ leaders, setLeaders, isFull }) {
  const [showNew, setShowNew] = useState(false);
  const update = (l) => setLeaders(leaders.map((x) => (x.id === l.id ? l : x)));
  const create = (l) => { setLeaders([...leaders, l]); setShowNew(false); };
  const cols = ["elderCandidate", "houseChurchLeader", "apprenticeLeader", "kidsLeader", "worshipLeader", "prayerLeader", "marketplaceLeader", "portugueseTeam"];
  const colLabels = ["Elder", "House Church", "Apprentice", "Kids", "Worship", "Prayer", "Marketplace", "Portuguese"];
  return (
    <div className="space-y-4">
      {isFull && <div className="flex justify-end"><button onClick={() => setShowNew(true)} className={btnPrimary + " flex items-center gap-1"} style={{ background: INK }}><Plus size={15} /> Add Person</button></div>}
      {showNew && <LeaderEditor l={emptyLeader()} onSave={create} onCancel={() => setShowNew(false)} isNew />}
      <Card className="p-4 overflow-x-auto">
        <table className="w-full text-sm min-w-[1000px]">
          <thead><tr className="text-left border-b" style={{ color: MUTED, borderColor: CARD_BORDER }}>
            <th className="py-2 pr-4 font-semibold">Name</th>{colLabels.map((h) => <th key={h} className="py-2 pr-4 font-semibold">{h}</th>)}<th className="py-2 pr-4 font-semibold">Rating</th><th className="py-2 pr-4 font-semibold">Trained?</th>
          </tr></thead>
          <tbody>
            {leaders.map((l) => (
              <tr key={l.id} className="border-b" style={{ borderColor: "#F5EFE3" }}>
                <td className="py-2 pr-4 font-semibold whitespace-nowrap" style={{ color: INK }}>{l.name}</td>
                {cols.map((c) => (
                  <td key={c} className="py-2 pr-4">
                    {isFull ? (
                      <select className="px-1.5 py-1 rounded border text-xs" style={{ borderColor: CARD_BORDER }} value={l[c]} onChange={(e) => update({ ...l, [c]: e.target.value })}><option>No</option><option>Potential</option><option>Yes</option></select>
                    ) : (
                      <Pill bg={l[c] === "Yes" ? "#E9F1EB" : l[c] === "Potential" ? "#FBF2E1" : "#F5EFE3"} color={l[c] === "Yes" ? GREEN_DEEP : l[c] === "Potential" ? GOLD : MUTED}>{l[c]}</Pill>
                    )}
                  </td>
                ))}
                <td className="py-2 pr-4 whitespace-nowrap">{LEADER_RATING.find((r) => r.v === Number(l.leadershipRating))?.label || l.leadershipRating}</td>
                <td className="py-2 pr-4">{l.trainingCompleted}</td>
              </tr>
            ))}
            {leaders.length === 0 && <tr><td colSpan={11} className="py-6 text-center" style={{ color: MUTED }}>No leaders tracked yet.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function LeaderEditor({ l, onSave, onCancel, isNew }) {
  const [f, setF] = useState(l);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const roleFields = [["elderCandidate", "Elder Candidate"], ["houseChurchLeader", "House Church Leader"], ["apprenticeLeader", "Apprentice Leader"], ["kidsLeader", "Kids Leader"], ["worshipLeader", "Worship Leader"], ["prayerLeader", "Prayer Leader"], ["marketplaceLeader", "Marketplace Leader"], ["portugueseTeam", "Portuguese Team"]];
  return (
    <Card className="p-6">
      <h3 className="text-xl mb-3" style={{ fontFamily: "Georgia, serif", color: INK, fontWeight: 700 }}>{isNew ? "Add Leader" : f.name}</h3>
      <Field label="Name"><input className={inputCls} style={inputStyle} value={f.name} onChange={set("name")} /></Field>
      <div className="grid sm:grid-cols-2 gap-x-4">
        {roleFields.map(([k, label]) => (
          <Field key={k} label={label}><select className={inputCls} style={inputStyle} value={f[k]} onChange={set(k)}><option>No</option><option>Potential</option><option>Yes</option></select></Field>
        ))}
        <Field label="Leadership Rating"><select className={inputCls} style={inputStyle} value={f.leadershipRating} onChange={set("leadershipRating")}>{LEADER_RATING.map((r) => <option key={r.v} value={r.v}>{r.label}</option>)}</select></Field>
        <Field label="Training Completed?"><select className={inputCls} style={inputStyle} value={f.trainingCompleted} onChange={set("trainingCompleted")}><option>No</option><option>Yes</option></select></Field>
      </div>
      <Field label="Notes"><textarea className={inputCls} style={inputStyle} rows={2} value={f.notes} onChange={set("notes")} /></Field>
      <div className="flex gap-3"><button onClick={() => onSave(f)} className={btnPrimary} style={{ background: INK }}>Save</button><button onClick={onCancel} className={btnGhost} style={{ borderColor: CARD_BORDER, color: INK }}>Cancel</button></div>
    </Card>
  );
}

const emptyPartner = () => ({ id: uid("P"), name: "", familyId: "", category: FIN_CATEGORIES[0], monthlyCommitment: "", oneTimeGift: "", pledged: "", received: "", startDate: "", endDate: "", followUpDate: "", notes: "" });

function FinancialTab({ financial, setFinancial, families }) {
  const [showNew, setShowNew] = useState(false);
  const create = (p) => { setFinancial([...financial, p]); setShowNew(false); };
  const remove = (id) => setFinancial(financial.filter((x) => x.id !== id));
  return (
    <div className="space-y-4">
      <div className="rounded-lg p-3 text-sm flex items-center gap-2" style={{ background: "#FBF2E1", color: "#8A6314", border: "1px solid #E8CE96" }}><ShieldCheck size={16} /> This tab is only visible to full-access admins — financial partnership data stays protected.</div>
      <div className="flex justify-end"><button onClick={() => setShowNew(true)} className={btnPrimary + " flex items-center gap-1"} style={{ background: INK }}><Plus size={15} /> Add Partner</button></div>
      {showNew && <PartnerEditor p={emptyPartner()} families={families} onSave={create} onCancel={() => setShowNew(false)} isNew />}
      <Card className="p-4 overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead><tr className="text-left border-b" style={{ color: MUTED, borderColor: CARD_BORDER }}>{["Name", "Category", "Monthly", "One-Time", "Pledged", "Received", "Follow-Up", ""].map((h) => <th key={h} className="py-2 pr-4 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {financial.map((p) => (
              <tr key={p.id} className="border-b" style={{ borderColor: "#F5EFE3" }}>
                <td className="py-2 pr-4 font-semibold" style={{ color: INK }}>{p.name || "—"}</td>
                <td className="py-2 pr-4"><Pill color={WOOD} bg="#F0E6D6">{p.category}</Pill></td>
                <td className="py-2 pr-4">{p.monthlyCommitment}</td><td className="py-2 pr-4">{p.oneTimeGift}</td>
                <td className="py-2 pr-4">{p.pledged}</td><td className="py-2 pr-4">{p.received}</td><td className="py-2 pr-4">{p.followUpDate}</td>
                <td className="py-2 pr-4"><button onClick={() => remove(p.id)} style={{ color: ERROR }} className="text-xs">Remove</button></td>
              </tr>
            ))}
            {financial.length === 0 && <tr><td colSpan={8} className="py-6 text-center" style={{ color: MUTED }}>No financial partners tracked yet.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function PartnerEditor({ p, families, onSave, onCancel, isNew }) {
  const [f, setF] = useState(p);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Card className="p-6">
      <h3 className="text-xl mb-3" style={{ fontFamily: "Georgia, serif", color: INK, fontWeight: 700 }}>{isNew ? "Add Financial Partner" : f.name}</h3>
      <div className="grid sm:grid-cols-2 gap-x-4">
        <Field label="Name"><input className={inputCls} style={inputStyle} value={f.name} onChange={set("name")} /></Field>
        <Field label="Linked Family (optional)"><select className={inputCls} style={inputStyle} value={f.familyId} onChange={set("familyId")}><option value="">N/A</option>{families.map((fam) => <option key={fam.id} value={fam.id}>{fam.lastName}</option>)}</select></Field>
        <Field label="Category"><select className={inputCls} style={inputStyle} value={f.category} onChange={set("category")}>{FIN_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Monthly Commitment"><input className={inputCls} style={inputStyle} value={f.monthlyCommitment} onChange={set("monthlyCommitment")} /></Field>
        <Field label="One-Time Gift"><input className={inputCls} style={inputStyle} value={f.oneTimeGift} onChange={set("oneTimeGift")} /></Field>
        <Field label="Pledged"><input className={inputCls} style={inputStyle} value={f.pledged} onChange={set("pledged")} /></Field>
        <Field label="Received"><input className={inputCls} style={inputStyle} value={f.received} onChange={set("received")} /></Field>
        <Field label="Follow-Up Date"><input className={inputCls} style={inputStyle} value={f.followUpDate} onChange={set("followUpDate")} /></Field>
      </div>
      <Field label="Notes"><textarea className={inputCls} style={inputStyle} rows={2} value={f.notes} onChange={set("notes")} /></Field>
      <div className="flex gap-3"><button onClick={() => onSave(f)} className={btnPrimary} style={{ background: INK }}>Save</button><button onClick={onCancel} className={btnGhost} style={{ borderColor: CARD_BORDER, color: INK }}>Cancel</button></div>
    </Card>
  );
}
