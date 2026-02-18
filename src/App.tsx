import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RefreshCcw,
  Trophy,
  XCircle,
  Zap,
} from "lucide-react";

// =====================================================
// App Grammaire FLE — Les adjectifs indéfinis
// Focus : CHAQUE vs TOUT / TOUTE / TOUS / TOUTES + TOUT (pronom neutre)
// ✅ Version sans Tailwind (styles inline)
// =====================================================

type Option = { id: string; text: string };

type Question = {
  id: string;
  type: string;
  prompt: string;
  options: Option[];
  correctId: string;
  explanation: string;
  tip?: string;
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function normalizeApostrophe(s: string): string {
  return String(s ?? "").replaceAll("'", "’");
}

function buildQuiz(): Question[] {
  // Shuffle questions + shuffle options for each question
  const shuffledQuestions = shuffle(QUESTIONS);
  return shuffledQuestions.map((q) => ({ ...q, options: shuffle(q.options) }));
}

// Petites vérifications (dev) : cohérence des questions
function devAssertQuestions(questions: Question[]) {
  if (typeof window === "undefined") return;

  if (!Array.isArray(questions) || questions.length !== 20) {
    // eslint-disable-next-line no-console
    console.warn(
      `QUESTIONS devrait contenir 20 items (actuel: ${questions?.length}).`
    );
  }

  const ids = new Set<string>();

  for (const q of questions) {
    if (!q?.id || !q?.prompt || !q?.options?.length || !q?.correctId) {
      // eslint-disable-next-line no-console
      console.warn("Question invalide:", q);
      continue;
    }

    if (ids.has(q.id)) {
      // eslint-disable-next-line no-console
      console.warn("ID dupliqué:", q.id);
    }
    ids.add(q.id);

    const optionIds = new Set(q.options.map((o) => o.id));
    if (!optionIds.has(q.correctId)) {
      // eslint-disable-next-line no-console
      console.warn("correctId absent des options:", q.id);
    }

    if (optionIds.size !== q.options.length) {
      // eslint-disable-next-line no-console
      console.warn("Option id dupliqué:", q.id);
    }
  }
}

// =====================
// 20 questions
// =====================
const QUESTIONS: Question[] = [
  {
    id: "q1",
    type: "Chaque + nom (sing.)",
    prompt: "___ étudiant doit apporter son passeport.",
    options: [
      { id: "a", text: "Chaque" },
      { id: "b", text: "Tous" },
      { id: "c", text: "Toutes" },
    ],
    correctId: "a",
    explanation:
      "‘Chaque’ est invariable et se construit toujours avec un nom au singulier : chaque étudiant.",
    tip: "Chaque + nom singulier",
  },
  {
    id: "q2",
    type: "Tout/Toute/Tous/Toutes (accord)",
    prompt: "___ les étudiants sont prêts.",
    options: [
      { id: "a", text: "Tout" },
      { id: "b", text: "Tous" },
      { id: "c", text: "Chaque" },
    ],
    correctId: "b",
    explanation:
      "Nom pluriel masculin (‘les étudiants’) → ‘tous’. ‘Chaque’ ne va pas avec un nom pluriel.",
    tip: "Masc. pluriel → tous",
  },
  {
    id: "q3",
    type: "Tout/Toute (accord)",
    prompt: "___ la journée, il pleut à Paris.",
    options: [
      { id: "a", text: "Toute" },
      { id: "b", text: "Tous" },
      { id: "c", text: "Chaque" },
    ],
    correctId: "a",
    explanation: "‘La journée’ est féminin singulier → ‘toute la journée’.",
    tip: "Fém. singulier → toute",
  },
  {
    id: "q4",
    type: "Tout/Toute (accord)",
    prompt: "___ le monde adore Paris.",
    options: [
      { id: "a", text: "Tout" },
      { id: "b", text: "Tous" },
      { id: "c", text: "Chaque" },
    ],
    correctId: "a",
    explanation:
      "Expression figée : ‘tout le monde’ (singulier) = tout le monde.",
    tip: "Expression : tout le monde",
  },
  {
    id: "q5",
    type: "Chaque (singulier)",
    prompt: "___ personne a un ticket.",
    options: [
      { id: "a", text: "Chaque" },
      { id: "b", text: "Toutes" },
      { id: "c", text: "Tous" },
    ],
    correctId: "a",
    explanation:
      "‘Chaque’ + nom singulier : chaque personne. ‘Toutes’ exigerait un nom pluriel (toutes les personnes).",
    tip: "Chaque ≠ pluriel",
  },
  {
    id: "q6",
    type: "Tous/Toutes (accord)",
    prompt: "___ les voitures électriques sont chères.",
    options: [
      { id: "a", text: "Tous" },
      { id: "b", text: "Toutes" },
      { id: "c", text: "Tout" },
    ],
    correctId: "b",
    explanation: "‘Les voitures’ = féminin pluriel → ‘toutes’.",
    tip: "Fém. pluriel → toutes",
  },
  {
    id: "q7",
    type: "Tout/Toute (accord)",
    prompt: "___ ville a ses traditions.",
    options: [
      { id: "a", text: "Tout" },
      { id: "b", text: "Toute" },
      { id: "c", text: "Tous" },
    ],
    correctId: "b",
    explanation: "‘Ville’ est féminin singulier → ‘toute ville’.",
    tip: "Fém. singulier → toute",
  },
  {
    id: "q8",
    type: "Tout/Toute (accord)",
    prompt: "___ problème a une solution.",
    options: [
      { id: "a", text: "Tout" },
      { id: "b", text: "Toute" },
      { id: "c", text: "Chaque" },
    ],
    correctId: "a",
    explanation: "‘Problème’ est masculin singulier → ‘tout problème’.",
    tip: "Masc. singulier → tout",
  },
  {
    id: "q9",
    type: "Tout (pronom neutre)",
    prompt: "Ne t’inquiète pas : ___ va bien.",
    options: [
      { id: "a", text: "Tout" },
      { id: "b", text: "Tous" },
      { id: "c", text: "Toute" },
    ],
    correctId: "a",
    explanation:
      "Ici ‘tout’ est un pronom neutre (= toutes les choses). Il est invariable : ‘tout va bien’.",
    tip: "Tout pronom neutre = invariable",
  },
  {
    id: "q10",
    type: "Tout (pronom neutre)",
    prompt: "J’ai ___ compris.",
    options: [
      { id: "a", text: "tout" },
      { id: "b", text: "tous" },
      { id: "c", text: "toute" },
    ],
    correctId: "a",
    explanation:
      "‘Tout’ = pronom neutre (= tout ce que tu as dit). On dit : ‘J’ai tout compris’.",
    tip: "Comprendre tout (pronom)",
  },
  {
    id: "q11",
    type: "Chaque (singulier)",
    prompt: "Le professeur corrige ___ copie.",
    options: [
      { id: "a", text: "chaque" },
      { id: "b", text: "toutes" },
      { id: "c", text: "tous" },
    ],
    correctId: "a",
    explanation:
      "‘Copie’ au singulier → ‘chaque copie’. ‘Toutes’ demanderait : toutes les copies.",
    tip: "Chaque + singulier",
  },
  {
    id: "q12",
    type: "Tous/Toutes (accord)",
    prompt: "___ les jours, je prends le métro.",
    options: [
      { id: "a", text: "Tous" },
      { id: "b", text: "Tout" },
      { id: "c", text: "Chaque" },
    ],
    correctId: "a",
    explanation:
      "Expression : ‘tous les jours’ (pluriel masculin). ‘Chaque jour’ est aussi possible mais ce n’est pas la même structure.",
    tip: "Tous les jours / Chaque jour",
  },
  {
    id: "q13",
    type: "Chaque (singulier)",
    prompt: "___ jour, il y a beaucoup de monde.",
    options: [
      { id: "a", text: "Chaque" },
      { id: "b", text: "Tous" },
      { id: "c", text: "Toutes" },
    ],
    correctId: "a",
    explanation: "‘Jour’ est au singulier → ‘chaque jour’.",
    tip: "Chaque jour",
  },
  {
    id: "q14",
    type: "Tout/Toute (accord)",
    prompt: "J’ai visité ___ la France.",
    options: [
      { id: "a", text: "tout" },
      { id: "b", text: "toute" },
      { id: "c", text: "tous" },
    ],
    correctId: "b",
    explanation: "‘La France’ est féminin singulier → ‘toute la France’.",
    tip: "Fém. singulier → toute",
  },
  {
    id: "q15",
    type: "Tous/Toutes (accord)",
    prompt: "Nous avons aimé ___ les musées.",
    options: [
      { id: "a", text: "tous" },
      { id: "b", text: "toute" },
      { id: "c", text: "chaque" },
    ],
    correctId: "a",
    explanation: "‘Les musées’ = masculin pluriel → ‘tous les musées’.",
    tip: "Masc. pluriel → tous",
  },
  {
    id: "q16",
    type: "Accord (fém. plur.)",
    prompt: "___ les stations sont ouvertes.",
    options: [
      { id: "a", text: "Tous" },
      { id: "b", text: "Toutes" },
      { id: "c", text: "Tout" },
    ],
    correctId: "b",
    explanation: "‘Les stations’ = féminin pluriel → ‘toutes’.",
    tip: "Fém. pluriel → toutes",
  },
  {
    id: "q17",
    type: "Tout/Toute (accord)",
    prompt: "___ le trajet est long.",
    options: [
      { id: "a", text: "Tout" },
      { id: "b", text: "Toute" },
      { id: "c", text: "Tous" },
    ],
    correctId: "a",
    explanation: "‘Le trajet’ est masculin singulier → ‘tout le trajet’.",
    tip: "Masc. singulier → tout",
  },
  {
    id: "q18",
    type: "Tout (pronom) + négation",
    prompt: "Je n’ai pas ___ compris.",
    options: [
      { id: "a", text: "tout" },
      { id: "b", text: "tous" },
      { id: "c", text: "toute" },
    ],
    correctId: "a",
    explanation: "Ici ‘tout’ est un pronom neutre : ‘Je n’ai pas tout compris’.",
    tip: "Pas tout + verbe",
  },
  {
    id: "q19",
    type: "Tout/Toute (accord)",
    prompt: "___ idée est intéressante.",
    options: [
      { id: "a", text: "Tout" },
      { id: "b", text: "Toute" },
      { id: "c", text: "Tous" },
    ],
    correctId: "b",
    explanation: "‘Idée’ est féminin singulier → ‘toute idée’.",
    tip: "Fém. singulier → toute",
  },
  {
    id: "q20",
    type: "Tout/Toute/Tous/Toutes (récap)",
    prompt: "___ les bus ne sont pas chers.",
    options: [
      { id: "a", text: "Tous" },
      { id: "b", text: "Tout" },
      { id: "c", text: "Chaque" },
    ],
    correctId: "a",
    explanation: "‘Les bus’ = masculin pluriel → ‘tous les bus’.",
    tip: "Masc. pluriel → tous",
  },
];

devAssertQuestions(QUESTIONS);

const RULES = [
  {
    title: "Chaque",
    text: "‘Chaque’ est invariable et est toujours suivi d’un nom au singulier : chaque étudiant, chaque voiture.",
  },
  {
    title: "Tout / Toute / Tous / Toutes",
    text: "Ils s’accordent avec le nom : tout (m.s.) / toute (f.s.) / tous (m.pl.) / toutes (f.pl.).",
  },
  {
    title: "Remarque : tout (pronom)",
    text: "‘Tout’ peut être un pronom neutre (= toutes les choses). Il est alors invariable : Tout va bien. J’ai tout compris.",
  },
];

// =====================
// Styles
// =====================
const S = {
  page: {
    height: "100vh",
    width: "100%",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    padding: 20,
    margin: 0,
    background:
      "linear-gradient(135deg, #0f172a 0%, #0b2a6d 45%, #312e81 100%)",
    color: "#e5e7eb",
    fontFamily:
      'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"',
  } as React.CSSProperties,

  card: {
    width: "100%",
    maxWidth: 1100,
    maxHeight: "calc(100vh - 40px)",
    display: "flex",
    flexDirection: "column",
    borderRadius: 24,
    overflow: "hidden",
    background: "rgba(255,255,255,0.96)",
    color: "#0f172a",
    boxShadow: "0 20px 40px rgba(2,6,23,0.18)",
    border: "1px solid rgba(255,255,255,0.22)",
    margin: "0 auto",
  } as React.CSSProperties,

  header: {
    padding: "18px 20px",
    borderBottom: "1px solid rgba(15,23,42,0.12)",
    display: "flex",
    gap: 12,
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
  } as React.CSSProperties,

  titleWrap: {
    display: "flex",
    gap: 12,
    alignItems: "center",
  } as React.CSSProperties,

  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    border: "1px solid rgba(15,23,42,0.18)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  } as React.CSSProperties,

  title: {
    fontSize: 18,
    fontWeight: 900,
    lineHeight: 1.1,
  } as React.CSSProperties,

  subtitle: {
    marginTop: 4,
    fontSize: 13,
    color: "#475569",
    fontWeight: 600,
  } as React.CSSProperties,

  pillRow: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    flexWrap: "wrap",
  } as React.CSSProperties,

  pill: {
    border: "1px solid rgba(15,23,42,0.18)",
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 800,
    background: "rgba(255,255,255,0.75)",
    color: "#334155",
  } as React.CSSProperties,

  body: {
    padding: 20,
    flex: 1,
    overflow: "hidden",
  } as React.CSSProperties,

  grid3: {
    display: "grid",
    gap: 12,
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  } as React.CSSProperties,

  ruleCard: {
    borderRadius: 18,
    padding: 14,
    border: "1px solid rgba(59,130,246,0.28)",
    background: "linear-gradient(90deg, #f8fafc 0%, #dbeafe 100%)",
    boxShadow: "0 8px 18px rgba(2,6,23,0.08)",
  } as React.CSSProperties,

  section: {
    borderRadius: 18,
    padding: 14,
    border: "1px solid rgba(59,130,246,0.28)",
    background: "linear-gradient(90deg, #f8fafc 0%, #dbeafe 100%)",
    boxShadow: "0 8px 18px rgba(2,6,23,0.08)",
  } as React.CSSProperties,

  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    flexWrap: "wrap",
  } as React.CSSProperties,

  h3: {
    fontWeight: 900,
    color: "#0f172a",
  } as React.CSSProperties,

  small: {
    fontSize: 13,
    color: "#334155",
    lineHeight: 1.45,
    fontWeight: 600,
  } as React.CSSProperties,

  exampleGrid: {
    marginTop: 12,
    display: "grid",
    gap: 12,
    gridTemplateColumns: "repeat(2, minmax(280px, 1fr))",
  } as React.CSSProperties,

  exampleBox: {
    borderRadius: 14,
    padding: 12,
    background: "#f1f5f9",
    border: "1px solid rgba(15,23,42,0.10)",
    fontSize: 14,
    color: "#0f172a",
    fontWeight: 650,
  } as React.CSSProperties,

  btnRow: {
    marginTop: 14,
    display: "flex",
    gap: 12,
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
  } as React.CSSProperties,

  btnBlue: {
    border: 0,
    borderRadius: 18,
    padding: "12px 16px",
    fontWeight: 900,
    color: "#fff",
    background: "linear-gradient(90deg, #1d4ed8 0%, #111827 100%)",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 10,
  } as React.CSSProperties,

  btnGreen: {
    border: 0,
    borderRadius: 18,
    padding: "12px 18px",
    fontWeight: 900,
    color: "#fff",
    background: "linear-gradient(90deg, #10b981 0%, #16a34a 100%)",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 10,
  } as React.CSSProperties,

  btnOrange: {
    border: 0,
    borderRadius: 18,
    padding: "12px 18px",
    fontWeight: 900,
    color: "#fff",
    background: "linear-gradient(90deg, #f59e0b 0%, #ea580c 100%)",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 10,
  } as React.CSSProperties,

  btnOutline: {
    border: "1px solid rgba(15,23,42,0.18)",
    borderRadius: 14,
    padding: "10px 14px",
    fontWeight: 900,
    fontSize: 14,
    lineHeight: 1,
    color: "#0f172a",
    background: "#ffffff",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    appearance: "none",
    WebkitAppearance: "none",
  } as React.CSSProperties,

  quizTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    flexWrap: "wrap",
  } as React.CSSProperties,

  qTitle: {
    fontSize: 22,
    fontWeight: 950,
    lineHeight: 1.2,
  } as React.CSSProperties,

  optionGrid: {
    display: "grid",
    gap: 12,
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  } as React.CSSProperties,

  optBase: {
    borderRadius: 18,
    border: "1px solid rgba(29,78,216,0.55)",
    padding: "14px 12px",
    fontSize: 18,
    fontWeight: 950,
    color: "#fff",
    background: "linear-gradient(90deg, #1e40af 0%, #111827 100%)",
    cursor: "pointer",
    textAlign: "center" as const,
  } as React.CSSProperties,

  optCorrect: {
    border: "1px solid rgba(16,185,129,0.9)",
    background: "linear-gradient(90deg, #10b981 0%, #16a34a 100%)",
  } as React.CSSProperties,

  optWrong: {
    border: "1px solid rgba(239,68,68,0.9)",
    background: "#dc2626",
  } as React.CSSProperties,

  feedbackBox: {
    borderRadius: 18,
    border: "1px solid rgba(15,23,42,0.12)",
    padding: 14,
    background: "#fff",
  } as React.CSSProperties,

  feedbackOk: {
    border: "1px solid rgba(16,185,129,0.55)",
    background: "linear-gradient(90deg, #ecfdf5 0%, #dcfce7 100%)",
  } as React.CSSProperties,

  feedbackKo: {
    border: "1px solid rgba(239,68,68,0.55)",
    background: "#fef2f2",
  } as React.CSSProperties,

  footer: {
    padding: "14px 20px",
    borderTop: "1px solid rgba(15,23,42,0.12)",
    color: "#64748b",
    fontSize: 12,
    textAlign: "center" as const,
    fontWeight: 700,
  } as React.CSSProperties,
};

function Pill({ children }: { children: React.ReactNode }) {
  return <span style={S.pill}>{children}</span>;
}

function StatCard({
  label,
  value,
  icon: Icon,
  variant,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
  variant?: "score" | "xp";
}) {
  const base: React.CSSProperties = {
    borderRadius: 18,
    border: "1px solid rgba(15,23,42,0.12)",
    background: "#fff",
    padding: 14,
    boxShadow: "0 10px 20px rgba(2,6,23,0.08)",
  };

  const colored: React.CSSProperties =
    variant === "score"
      ? {
          border: "1px solid rgba(16,185,129,0.7)",
          background: "linear-gradient(90deg,#ecfdf5 0%, #bbf7d0 100%)",
        }
      : variant === "xp"
      ? {
          border: "1px solid rgba(59,130,246,0.7)",
          background: "linear-gradient(90deg,#eff6ff 0%, #bfdbfe 100%)",
        }
      : {};

  return (
    <div style={{ ...base, ...colored }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          color: "#475569",
        }}
      >
        <Icon size={16} />
        <span style={{ fontSize: 13, fontWeight: 800 }}>{label}</span>
      </div>
      <div
        style={{
          marginTop: 8,
          fontSize: 28,
          fontWeight: 950,
          color: "#0f172a",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function ProgressBar({ value, max }: { value: number; max: number }) {
  const denom = Math.max(1, max);
  const pct = Math.max(0, Math.min(100, (value / denom) * 100));
  return (
    <div
      style={{
        width: 220,
        height: 8,
        borderRadius: 999,
        background: "#e2e8f0",
        overflow: "hidden",
      }}
    >
      <div style={{ height: "100%", width: `${pct}%`, background: "#0f172a" }} />
    </div>
  );
}

export default function App() {
  // Empêche le scroll global (page) + évite le scroll horizontal dû à 100vw.
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const root = document.getElementById("root");

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyMargin = body.style.margin;

    const prevRootMaxWidth = root?.style.maxWidth;
    const prevRootPadding = root?.style.padding;
    const prevRootMargin = root?.style.margin;
    const prevRootWidth = root?.style.width;
    const prevRootHeight = root?.style.height;
    const prevRootTextAlign = root?.style.textAlign;

    // Empêche le scroll global
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.margin = "0";

    // Neutralise les styles Vite par défaut (#root { max-width/padding })
    if (root) {
      root.style.maxWidth = "none";
      root.style.padding = "0";
      root.style.margin = "0";
      root.style.width = "100%";
      root.style.height = "100%";
      root.style.textAlign = "left";
    }

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.margin = prevBodyMargin;

      if (root) {
        root.style.maxWidth = prevRootMaxWidth || "";
        root.style.padding = prevRootPadding || "";
        root.style.margin = prevRootMargin || "";
        root.style.width = prevRootWidth || "";
        root.style.height = prevRootHeight || "";
        root.style.textAlign = prevRootTextAlign || "";
      }
    };
  }, []);

  const [screen, setScreen] = useState<"home" | "quiz" | "end">("home");
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<
    Record<string, { chosenId: string; isCorrect: boolean }>
  >({});
  const [showRappel, setShowRappel] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [showReview, setShowReview] = useState(false);

  const [quiz, setQuiz] = useState<Question[]>(() => buildQuiz());

  const current = quiz[idx];
  const total = quiz.length;

  const score = useMemo(
    () => Object.values(answers).filter((a) => a?.isCorrect).length,
    [answers]
  );

  const xp = useMemo(() => {
    const base = score * 10;
    const bonus = score >= 16 ? 40 : score >= 12 ? 20 : 0;
    return base + bonus;
  }, [score]);

  function resetAll() {
    // Nouvelle session => on mélange les questions + options
    setQuiz(buildQuiz());
    setIdx(0);
    setAnswers({});
    setSelectedId(null);
    setLocked(false);
    setShowReview(false);
    setShowRappel(false);
    setScreen("home");
  }

  const hasProgress = useMemo(() => {
    return idx > 0 || Object.keys(answers).length > 0;
  }, [idx, answers]);

  function syncQuestionState(targetIdx: number) {
    const q = quiz[targetIdx];
    const a = answers[q.id];
    if (a) {
      setSelectedId(a.chosenId);
      setLocked(true);
    } else {
      setSelectedId(null);
      setLocked(false);
    }
  }

  function goHome() {
    // On garde la progression (idx + answers) : on change juste d’écran.
    setScreen("home");
    setShowReview(false);
  }

  function startOrResumeQuiz() {
    // Si pas de progression, on démarre une nouvelle session mélangée.
    if (!hasProgress) {
      setQuiz(buildQuiz());
      setIdx(0);
      setAnswers({});
      setSelectedId(null);
      setLocked(false);
      setShowReview(false);
    }

    setScreen("quiz");
    // Restaure la réponse si elle existe (cas reprise)
    syncQuestionState(hasProgress ? idx : 0);
  }

  function choose(optionId: string) {
    if (locked) return;
    setSelectedId(optionId);
    const isCorrect = optionId === current.correctId;
    setAnswers((prev) => ({
      ...prev,
      [current.id]: { chosenId: optionId, isCorrect },
    }));
    setLocked(true);
  }

  function next() {
    if (!locked) return;
    const isLast = idx === total - 1;
    if (isLast) {
      setScreen("end");
      return;
    }

    const newIdx = idx + 1;
    setIdx(newIdx);

    // Par défaut, question suivante = pas encore répondu
    setSelectedId(null);
    setLocked(false);

    // Si déjà répondu, on restaure l’état (utile si l’élève navigue)
    const q = quiz[newIdx];
    const a = answers[q.id];
    if (a) {
      setSelectedId(a.chosenId);
      setLocked(true);
    }
  }

  // ✅ Bouton “Précédent”
  function prev() {
    if (idx === 0) return;

    const newIdx = idx - 1;
    setIdx(newIdx);

    // Restaure la réponse si elle existe
    const q = quiz[newIdx];
    const a = answers[q.id];

    if (a) {
      setSelectedId(a.chosenId);
      setLocked(true);
    } else {
      setSelectedId(null);
      setLocked(false);
    }
  }

  return (
    <div style={S.page}>
      <div style={S.card}>
        {/* Header */}
        <div style={S.header}>
          <div style={S.titleWrap}>
            <div style={S.iconBox}>
              <BookOpen size={18} />
            </div>
            <div>
              <div style={S.title}>Les adjectifs indéfinis</div>
              <div style={S.subtitle}>
                Objectif : choisir « chaque » et « tout / toute / tous / toutes » +
                « tout » (pronom)
              </div>
            </div>
          </div>
          <div style={S.pillRow}>
            <Pill>20 questions</Pill>
            <Pill>Feedback immédiat</Pill>
          </div>
        </div>

        {/* Body */}
        <div style={S.body}>
          {screen === "home" && (
            <div style={{ display: "grid", gap: 14 }}>
              <div style={S.grid3}>
                {RULES.map((r) => (
                  <div key={r.title} style={S.ruleCard}>
                    <div style={{ fontWeight: 950 }}>{r.title}</div>
                    <div style={{ marginTop: 8, ...S.small }}>
                      {normalizeApostrophe(r.text)}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{...S.section, maxWidth: 820, margin: "0 auto"}}>
                <div style={S.sectionHeader}>
                  <div style={S.h3}>Exemples rapides</div>
                </div>

                <div style={S.exampleGrid}>
                  <div style={S.exampleBox}>
                    <b>Chaque</b> étudiant a son ticket.
                  </div>
                  <div style={S.exampleBox}>
                    <b>Tous</b> les étudiants sont prêts.
                  </div>
                  <div style={S.exampleBox}>
                    <b>Toute</b> la journée, il pleut.
                  </div>
                  <div style={S.exampleBox}>
                    <b>Tout</b> va bien. / J’ai <b>tout</b> compris.
                  </div>
                </div>

                

                <div style={S.btnRow}>
                  <button style={S.btnBlue} onClick={resetAll}>
                    <RefreshCcw size={16} /> Réinitialiser
                  </button>
                  <button style={S.btnGreen} onClick={startOrResumeQuiz}>
                    {hasProgress ? "Reprendre" : "S’entraîner"} <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {screen === "quiz" && (
            <div style={{ display: "grid", gap: 14 }}>
              <div style={S.quizTop}>
                <div style={{ display: "grid", gap: 10 }}>
                  <div style={S.pillRow}>
                    <Pill>
                      Question {idx + 1}/{total}
                    </Pill>
                    <Pill>{current.type}</Pill>
                  </div>
                  <div style={S.qTitle}>{normalizeApostrophe(current.prompt)}</div>
                </div>
                <div style={{ display: "grid", gap: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#475569" }}>
                    Progression
                  </div>
                  <ProgressBar value={idx} max={total - 1} />
                  <button
                    style={{...S.btnOutline, marginTop: 8}}
                    onClick={() => setShowRappel(true)}
                  >
                    Rappel express <ChevronDown size={16} />
                  </button>
                </div>
              </div>

              <div style={S.optionGrid}>
                {current.options.map((opt) => {
                  const chosen = selectedId === opt.id;
                  const isCorrect = opt.id === current.correctId;
                  const showState = locked;

                  const style: React.CSSProperties = { ...S.optBase };

                  if (showState) {
                    if (isCorrect) Object.assign(style, S.optCorrect);
                    else if (chosen && !isCorrect) Object.assign(style, S.optWrong);
                    else style.opacity = 0.78;
                  } else if (chosen) {
                    style.boxShadow = "0 0 0 3px rgba(226,232,240,0.9)";
                  }

                  return (
                    <button key={opt.id} style={style} onClick={() => choose(opt.id)}>
                      {normalizeApostrophe(opt.text)}
                    </button>
                  );
                })}
              </div>

              <div
                style={{
                  ...S.feedbackBox,
                  ...(locked
                    ? answers[current.id]?.isCorrect
                      ? S.feedbackOk
                      : S.feedbackKo
                    : null),
                }}
              >
                {!locked ? (
                  <div style={{ ...S.small }}>
                    Choisis une réponse. Ensuite, tu verras l’explication.
                  </div>
                ) : (
                  <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                    {answers[current.id]?.isCorrect ? (
                      <CheckCircle2 size={20} color="#047857" />
                    ) : (
                      <XCircle size={20} color="#b91c1c" />
                    )}
                    <div style={{ display: "grid", gap: 6 }}>
                      <div style={{ fontWeight: 950 }}>
                        {answers[current.id]?.isCorrect ? "Bravo !" : "Attention !"}
                      </div>
                      <div style={{ ...S.small }}>
                        {normalizeApostrophe(current.explanation)}
                      </div>
                      {current.tip && (
                        <div style={{ fontSize: 12, color: "#475569", fontWeight: 800 }}>
                          💡 {normalizeApostrophe(current.tip)}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {showRappel && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(2,6,23,0.55)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 18,
                  zIndex: 50,
                }}
                onClick={() => setShowRappel(false)}
              >
                <div
                  style={{
                    width: "min(720px, 100%)",
                    maxHeight: "80vh",
                    overflow: "auto",
                    borderRadius: 18,
                    border: "1px solid rgba(15,23,42,0.12)",
                    background: "#fff",
                    padding: 14,
                    boxShadow: "0 20px 40px rgba(2,6,23,0.25)",
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 12,
                      marginBottom: 10,
                    }}
                  >
                    <div style={{ fontWeight: 950 }}>Rappel express</div>
                    <button style={S.btnOutline} onClick={() => setShowRappel(false)}>
                      Fermer <ChevronUp size={16} />
                    </button>
                  </div>

                  <div style={{ display: "grid", gap: 8, ...S.small }}>
                    {RULES.map((r) => (
                      <div key={r.title}>
                        <b>{r.title}</b> : {normalizeApostrophe(r.text)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", gap: 12 }}>
                  <button style={S.btnOutline} onClick={goHome}>
                    Accueil
                  </button>
                  <button
                    style={{
                      ...S.btnBlue,
                      opacity: idx > 0 ? 1 : 0.45,
                      cursor: idx > 0 ? "pointer" : "not-allowed",
                    }}
                    onClick={prev}
                    disabled={idx === 0}
                  >
                    Précédent
                  </button>
                </div>

                <button
                  style={{
                    ...S.btnGreen,
                    opacity: locked ? 1 : 0.45,
                    cursor: locked ? "pointer" : "not-allowed",
                  }}
                  onClick={next}
                  disabled={!locked}
                >
                  Suivant <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {screen === "end" && (
            <div style={{ display: "grid", gap: 14 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <Trophy size={22} />
                    <div style={{ fontSize: 26, fontWeight: 950 }}>Résultat</div>
                  </div>
                  <div style={{ marginTop: 6, ...S.small, color: "#475569" }}>
                    Score final sur {total} questions
                  </div>
                </div>

                <button style={S.btnOutline} onClick={() => setShowReview((v) => !v)}>
                  {showReview ? "Fermer" : "Revoir les réponses"}{" "}
                  {showReview ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>

              <div
                style={{
                  display: "grid",
                  gap: 12,
                  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                }}
              >
                <StatCard label="Score" value={`${score}/${total}`} icon={CheckCircle2} variant="score" />
                <StatCard label="XP" value={`${xp}`} icon={Zap} variant="xp" />
              </div>

              {showReview && (
                <div
                  style={{
                    position: "fixed",
                    inset: 0,
                    background: "rgba(2,6,23,0.55)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 18,
                    zIndex: 50,
                  }}
                  onClick={() => setShowReview(false)}
                >
                  <div
                    style={{
                      width: "min(980px, 100%)",
                      maxHeight: "80vh",
                      overflow: "auto",
                      borderRadius: 18,
                      border: "1px solid rgba(15,23,42,0.12)",
                      background: "#fff",
                      padding: 14,
                      boxShadow: "0 20px 40px rgba(2,6,23,0.25)",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                        marginBottom: 10,
                      }}
                    >
                      <div style={{ fontWeight: 950 }}>Revoir</div>
                      <button style={S.btnOutline} onClick={() => setShowReview(false)}>
                        Fermer <ChevronUp size={16} />
                      </button>
                    </div>

                    <div style={{ display: "grid", gap: 12 }}>
                      {quiz.map((q, i) => {
                        const a = answers[q.id];
                        const chosenText = q.options.find((o) => o.id === a?.chosenId)?.text;
                        const correctText = q.options.find((o) => o.id === q.correctId)?.text;
                        const ok = a?.isCorrect;

                        return (
                          <div
                            key={q.id}
                            style={{
                              borderRadius: 18,
                              border: ok
                                ? "1px solid rgba(16,185,129,0.55)"
                                : "1px solid rgba(239,68,68,0.55)",
                              background: ok
                                ? "linear-gradient(90deg,#ecfdf5 0%, #dcfce7 100%)"
                                : "#fef2f2",
                              padding: 14,
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                gap: 10,
                                flexWrap: "wrap",
                              }}
                            >
                              <div>
                                <div style={{ fontSize: 12, color: "#475569", fontWeight: 800 }}>
                                  Q{i + 1} • {q.type}
                                </div>
                                <div style={{ marginTop: 6, fontWeight: 950 }}>
                                  {normalizeApostrophe(q.prompt)}
                                </div>
                              </div>
                              <div
                                style={{
                                  borderRadius: 999,
                                  padding: "6px 10px",
                                  fontSize: 12,
                                  fontWeight: 950,
                                  color: "#fff",
                                  background: ok
                                    ? "linear-gradient(90deg,#10b981 0%, #16a34a 100%)"
                                    : "#dc2626",
                                  alignSelf: "flex-start",
                                }}
                              >
                                {ok ? "OK" : "À revoir"}
                              </div>
                            </div>

                            <div style={{ marginTop: 10, ...S.small }}>
                              <div>
                                <b>Ta réponse :</b> {chosenText ? normalizeApostrophe(chosenText) : "—"}
                              </div>
                              <div>
                                <b>Bonne réponse :</b> {normalizeApostrophe(correctText || "—")}
                              </div>
                              <div
                                style={{
                                  marginTop: 8,
                                  fontSize: 12,
                                  color: "#475569",
                                  fontWeight: 800,
                                }}
                              >
                                {normalizeApostrophe(q.explanation)}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <button style={S.btnOrange} onClick={resetAll}>
                  <RefreshCcw size={16} /> Recommencer
                </button>
                <button style={S.btnGreen} onClick={goHome}>
                  Accueil <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={S.footer}>© Felipe VL- Produit Grammaire FLE</div>
      </div>
    </div>
  );
}
