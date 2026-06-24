import { useState } from "react";
import {
  FlaskConical,
  TestTube,
  Microscope,
  ClipboardList,
  ChevronRight,
  Plus,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  User,
  LogOut,
  Bell,
  Search,
  LayoutDashboard,
  Database,
  Activity,
  Clock,
} from "lucide-react";

type Section = "dashboard" | "samples" | "experiments" | "results" | "compounds";
type Toast = { id: number; type: "success" | "error"; message: string };

const LAB_WORKER = { name: "Dr. Elena Vasquez", id: "LW-2847", role: "Senior Research Associate" };

const ALLERGENS = ["House Dust Mite", "Cat Dander", "Dog Dander", "Pollen (Birch)", "Pollen (Grass)", "Pollen (Ragweed)", "Mold (Aspergillus)", "Mold (Alternaria)", "Cockroach", "Shrimp", "Peanut", "Tree Nut", "Egg", "Milk", "Wheat", "Latex"];
const DRUG_COMPOUNDS = ["ALG-4521", "ALG-4522", "ALG-4523", "ALG-5001", "ALG-5002", "CTRL-PLACEBO"];
const SAMPLE_TYPES = ["Serum", "Plasma", "Whole Blood", "Nasal Lavage", "Bronchoalveolar Lavage", "Skin Biopsy"];

function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(" ");
}

function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const add = (type: Toast["type"], message: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  };
  return { toasts, success: (m: string) => add("success", m), error: (m: string) => add("error", m) };
}

// ─── History ─────────────────────────────────────────────────────────────────

type HistoryEntry = {
  ts: string;
  author: string;
  action: "created" | "edited";
  changes: { field: string; from: string; to: string }[];
};

function now() {
  return new Date().toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function diffFields(
  oldData: Record<string, string>,
  newData: Record<string, string>,
  labels: Record<string, string>
): { field: string; from: string; to: string }[] {
  return Object.keys(labels)
    .filter(k => (oldData[k] ?? "") !== (newData[k] ?? ""))
    .map(k => ({ field: labels[k], from: oldData[k] ?? "", to: newData[k] ?? "" }));
}

function HistoryPanel({ history }: { history: HistoryEntry[] }) {
  return (
    <div className="border-t border-border bg-muted/30 px-5 py-3 space-y-3">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Change history</p>
      <ol className="relative border-l border-border ml-2 space-y-3">
        {[...history].reverse().map((entry, i) => (
          <li key={i} className="pl-4 relative">
            <span className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full border-2 border-background bg-border" />
            <div className="flex items-center gap-2 mb-1">
              <span className={cn("text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded",
                entry.action === "created" ? "bg-primary/10 text-primary" : "bg-amber-50 text-amber-700"
              )}>{entry.action}</span>
              <span className="text-[11px] text-muted-foreground font-mono">{entry.ts}</span>
              <span className="text-[11px] text-muted-foreground">· {entry.author}</span>
            </div>
            {entry.changes.length > 0 && (
              <ul className="space-y-0.5">
                {entry.changes.map((c, j) => (
                  <li key={j} className="text-[11px] text-muted-foreground flex items-start gap-1.5">
                    <span className="font-medium text-foreground shrink-0">{c.field}:</span>
                    {c.from && <span className="line-through opacity-50 truncate max-w-[140px]">{c.from}</span>}
                    {c.from && <span className="opacity-40">→</span>}
                    <span className="text-foreground truncate max-w-[140px]">{c.to || <em className="opacity-40">empty</em>}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

const NAV = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "samples", label: "Sample Registration", Icon: TestTube },
  { id: "experiments", label: "Experiment Log", Icon: FlaskConical },
  { id: "results", label: "Test Results", Icon: Microscope },
  { id: "compounds", label: "Compound Records", Icon: Database },
];

function Sidebar({ active, onNav }: { active: Section; onNav: (s: Section) => void }) {
  return (
    <aside className="flex flex-col w-60 shrink-0 bg-sidebar text-sidebar-foreground border-r border-sidebar-border h-full">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-sidebar-primary flex items-center justify-center">
            <FlaskConical className="w-4 h-4 text-sidebar-primary-foreground" />
          </div>
          <div>
            <p className="text-white text-sm font-semibold tracking-tight leading-none">AllerGen Labs</p>
            <p className="text-sidebar-foreground text-[10px] mt-0.5 font-mono tracking-widest uppercase opacity-60">Research Division</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => onNav(id as Section)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-colors text-left",
              active === id
                ? "bg-sidebar-accent text-white"
                : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-white"
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
            {active === id && <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-50" />}
          </button>
        ))}
      </nav>

      {/* Worker badge */}
      <div className="px-4 py-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-sidebar-primary/30 flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-sidebar-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-white text-xs font-medium truncate">{LAB_WORKER.name}</p>
            <p className="text-sidebar-foreground text-[10px] font-mono opacity-60">{LAB_WORKER.id}</p>
          </div>
          <button className="ml-auto text-sidebar-foreground hover:text-white transition-colors">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}

// ─── Field components ─────────────────────────────────────────────────────────

function Field({ label, required, mono, children }: { label: string; required?: boolean; mono?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className={cn("text-xs font-semibold uppercase tracking-wider text-muted-foreground", mono && "font-mono")}>
        {label}{required && <span className="text-destructive ml-1">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputClass = "w-full px-3 py-2 text-sm bg-input-background border border-border rounded focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary transition-colors font-mono placeholder:font-sans placeholder:text-muted-foreground";
const selectClass = "w-full px-3 py-2 text-sm bg-input-background border border-border rounded focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary transition-colors appearance-none cursor-pointer";

// ─── Dashboard ────────────────────────────────────────────────────────────────

const STATS = [
  { label: "Samples Today", value: "14", delta: "+3", Icon: TestTube, color: "text-primary" },
  { label: "Active Experiments", value: "7", delta: "ongoing", Icon: FlaskConical, color: "text-accent" },
  { label: "Pending Results", value: "23", delta: "review", Icon: ClipboardList, color: "text-amber-600" },
  { label: "Compounds Logged", value: "6", delta: "this week", Icon: Database, color: "text-violet-600" },
];

const RECENT = [
  { id: "SMP-20240623-041", type: "Serum", allergen: "Cat Dander", patient: "PT-9912", ts: "09:42", status: "processed" },
  { id: "SMP-20240623-040", type: "Plasma", allergen: "Birch Pollen", patient: "PT-8831", ts: "09:15", status: "pending" },
  { id: "SMP-20240623-039", type: "Whole Blood", allergen: "Peanut", patient: "PT-7720", ts: "08:58", status: "processed" },
  { id: "SMP-20240623-038", type: "Nasal Lavage", allergen: "Dust Mite", patient: "PT-9205", ts: "08:30", status: "flagged" },
];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    processed: "bg-primary/10 text-primary",
    pending: "bg-amber-50 text-amber-700",
    flagged: "bg-red-50 text-red-600",
  };
  return (
    <span className={cn("px-2 py-0.5 rounded text-[11px] font-mono font-medium", map[status] || "bg-muted text-muted-foreground")}>
      {status}
    </span>
  );
}

function Dashboard({ onNav }: { onNav: (s: Section) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Good morning, Dr. Vasquez</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Monday, 23 June 2026 · Lab Station B-4</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {STATS.map(({ label, value, delta, Icon, color }) => (
          <div key={label} className="bg-card border border-border rounded p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">{label}</p>
                <p className="text-3xl font-light text-foreground mt-1">{value}</p>
                <p className="text-xs text-muted-foreground mt-1 font-mono">{delta}</p>
              </div>
              <div className={cn("mt-0.5", color)}>
                <Icon className="w-5 h-5 opacity-70" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="bg-card border border-border rounded p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Quick Entry</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Register Sample", section: "samples" as Section, Icon: TestTube },
            { label: "Log Experiment", section: "experiments" as Section, Icon: FlaskConical },
            { label: "Enter Results", section: "results" as Section, Icon: Microscope },
            { label: "Add Compound", section: "compounds" as Section, Icon: Database },
          ].map(({ label, section, Icon }) => (
            <button
              key={section}
              onClick={() => onNav(section)}
              className="flex flex-col items-center gap-2 py-4 px-3 rounded border border-border hover:border-primary hover:bg-primary/5 transition-all group"
            >
              <Icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="text-xs text-muted-foreground group-hover:text-primary font-medium transition-colors text-center">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent samples */}
      <div className="bg-card border border-border rounded">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Recent Samples</h2>
          <button onClick={() => onNav("samples")} className="text-xs text-primary hover:underline">View all</button>
        </div>
        <div className="divide-y divide-border">
          {RECENT.map((row) => (
            <div key={row.id} className="px-5 py-3 flex items-center gap-4 hover:bg-muted/40 transition-colors">
              <span className="font-mono text-xs text-muted-foreground w-40 shrink-0">{row.id}</span>
              <span className="text-sm text-foreground flex-1">{row.allergen}</span>
              <span className="text-xs text-muted-foreground w-24 shrink-0">{row.type}</span>
              <span className="font-mono text-xs text-muted-foreground w-16 shrink-0">{row.patient}</span>
              <StatusBadge status={row.status} />
              <span className="font-mono text-xs text-muted-foreground w-10 shrink-0 text-right">{row.ts}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Sample Registration ───────────────────────────────────────────────────────

type SampleRecord = {
  id: string; patientId: string; collectionDate: string; collectionTime: string;
  sampleType: string; allergen: string; volume: string; concentration: string;
  ph: string; storageTemp: string; collectedBy: string; notes: string;
  history: HistoryEntry[];
};

const EMPTY_SAMPLE = { patientId: "", collectionDate: "", collectionTime: "", sampleType: "", allergen: "", volume: "", concentration: "", ph: "", storageTemp: "", collectedBy: LAB_WORKER.name, notes: "" };

const SAMPLE_LABELS: Record<string, string> = { patientId: "Patient ID", collectionDate: "Collection Date", collectionTime: "Collection Time", sampleType: "Sample Type", allergen: "Allergen", volume: "Volume (mL)", concentration: "Concentration", ph: "pH", storageTemp: "Storage Temp", collectedBy: "Collected By", notes: "Notes" };

const DEMO_SAMPLES: SampleRecord[] = [
  { id: "SMP-20260623-041", patientId: "PT-9912", collectionDate: "2026-06-23", collectionTime: "09:42", sampleType: "Serum", allergen: "Cat Dander", volume: "2.5", concentration: "8.42", ph: "7.38", storageTemp: "-80", collectedBy: "Dr. Elena Vasquez", notes: "", history: [{ ts: "23 Jun 2026, 09:43", author: "Dr. Elena Vasquez", action: "created", changes: [] }] },
  { id: "SMP-20260623-040", patientId: "PT-8831", collectionDate: "2026-06-23", collectionTime: "09:15", sampleType: "Plasma", allergen: "Pollen (Birch)", volume: "3.0", concentration: "6.18", ph: "7.41", storageTemp: "-80", collectedBy: "Dr. Elena Vasquez", notes: "", history: [{ ts: "23 Jun 2026, 09:16", author: "Dr. Elena Vasquez", action: "created", changes: [] }] },
  { id: "SMP-20260623-039", patientId: "PT-7720", collectionDate: "2026-06-23", collectionTime: "08:58", sampleType: "Whole Blood", allergen: "Peanut", volume: "5.0", concentration: "", ph: "7.35", storageTemp: "4", collectedBy: "Dr. Elena Vasquez", notes: "Mild haemolysis observed — flagged for review.", history: [{ ts: "23 Jun 2026, 08:59", author: "Dr. Elena Vasquez", action: "created", changes: [] }, { ts: "23 Jun 2026, 10:12", author: "Dr. Elena Vasquez", action: "edited", changes: [{ field: "Storage Temp", from: "-80", to: "4" }, { field: "Notes", from: "", to: "Mild haemolysis observed — flagged for review." }] }] },
];

function SampleRegistration({ onSuccess }: { onSuccess: (msg: string) => void }) {
  const [form, setForm] = useState(EMPTY_SAMPLE);
  const [submitted, setSubmitted] = useState(false);
  const [records, setRecords] = useState<SampleRecord[]>(DEMO_SAMPLES);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedHistory, setExpandedHistory] = useState<string | null>(null);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const startEdit = (rec: SampleRecord) => {
    const { id, history, ...fields } = rec;
    setForm(fields);
    setEditingId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => { setForm(EMPTY_SAMPLE); setEditingId(null); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      const old = records.find(r => r.id === editingId)!;
      const changes = diffFields(old, form, SAMPLE_LABELS);
      const entry: HistoryEntry = { ts: now(), author: LAB_WORKER.name, action: "edited", changes };
      setRecords(rs => rs.map(r => r.id === editingId ? { id: editingId, ...form, history: [...r.history, entry] } : r));
      onSuccess(`Sample ${editingId} updated`);
      setEditingId(null);
      setForm(EMPTY_SAMPLE);
    } else {
      const id = `SMP-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(Math.floor(Math.random() * 900) + 100)}`;
      const entry: HistoryEntry = { ts: now(), author: LAB_WORKER.name, action: "created", changes: [] };
      setRecords(rs => [{ id, ...form, history: [entry] }, ...rs]);
      onSuccess(`Sample ${id} registered successfully`);
      setSubmitted(true);
      setTimeout(() => { setSubmitted(false); setForm(EMPTY_SAMPLE); }, 2000);
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Sample Registration</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Register a new biological sample for allergen testing</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Patient & Collection */}
        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Patient & Collection</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Patient ID" required>
              <input className={inputClass} placeholder="PT-XXXX" value={form.patientId} onChange={set("patientId")} required />
            </Field>
            <Field label="Sample Type" required>
              <select className={selectClass} value={form.sampleType} onChange={set("sampleType")} required>
                <option value="">Select type…</option>
                {SAMPLE_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Collection Date" required>
              <input type="date" className={inputClass} value={form.collectionDate} onChange={set("collectionDate")} required />
            </Field>
            <Field label="Collection Time" required>
              <input type="time" className={inputClass} value={form.collectionTime} onChange={set("collectionTime")} required />
            </Field>
          </div>
        </div>

        {/* Allergen */}
        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Allergen Profile</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Target Allergen" required>
              <select className={selectClass} value={form.allergen} onChange={set("allergen")} required>
                <option value="">Select allergen…</option>
                {ALLERGENS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </Field>
            <Field label="Drug Compound (if applicable)">
              <select className={selectClass} value={""} onChange={() => {}}>
                <option value="">None</option>
                {DRUG_COMPOUNDS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
          </div>
        </div>

        {/* Physical Properties */}
        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Physical Properties</h2>
          <div className="grid grid-cols-3 gap-4">
            <Field label="Volume (mL)" required>
              <input type="number" step="0.01" className={inputClass} placeholder="0.00" value={form.volume} onChange={set("volume")} required />
            </Field>
            <Field label="Concentration (mg/mL)">
              <input type="number" step="0.001" className={inputClass} placeholder="0.000" value={form.concentration} onChange={set("concentration")} />
            </Field>
            <Field label="pH">
              <input type="number" step="0.1" min="0" max="14" className={inputClass} placeholder="7.4" value={form.ph} onChange={set("ph")} />
            </Field>
            <Field label="Storage Temp (°C)" required>
              <input type="number" step="0.5" className={inputClass} placeholder="-80" value={form.storageTemp} onChange={set("storageTemp")} required />
            </Field>
            <Field label="Collected By">
              <input className={inputClass} value={form.collectedBy} onChange={set("collectedBy")} />
            </Field>
          </div>
        </div>

        {/* Notes */}
        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Notes</h2>
          <textarea
            className={cn(inputClass, "h-24 resize-none font-sans")}
            placeholder="Any observations, anomalies, or special handling instructions…"
            value={form.notes}
            onChange={set("notes")}
          />
        </div>

        {editingId && (
          <div className="bg-amber-50 border border-amber-200 rounded px-4 py-3 flex items-center gap-3">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <p className="text-xs text-amber-700 flex-1">Editing <span className="font-mono font-semibold">{editingId}</span> — save to apply changes.</p>
            <button type="button" onClick={cancelEdit} className="text-xs text-amber-700 underline">Cancel</button>
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitted}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground text-sm font-medium rounded hover:bg-primary/90 transition-colors disabled:opacity-60"
          >
            {submitted ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {submitted ? "Saved" : editingId ? "Save Changes" : "Register Sample"}
          </button>
          <button
            type="button"
            onClick={editingId ? cancelEdit : () => setForm(EMPTY_SAMPLE)}
            className="flex items-center gap-2 px-4 py-2.5 bg-secondary text-secondary-foreground text-sm rounded hover:bg-secondary/70 transition-colors"
          >
            <X className="w-4 h-4" />
            {editingId ? "Cancel" : "Clear"}
          </button>
        </div>
      </form>

      {records.length > 0 && (
        <div className="mt-8 bg-card border border-border rounded">
          <div className="px-5 py-3 border-b border-border">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Submitted this session</p>
          </div>
          <div className="divide-y divide-border">
            {records.map(rec => (
              <div key={rec.id}>
                <div className="px-5 py-3 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                  <span className="font-mono text-xs text-muted-foreground w-44 shrink-0">{rec.id}</span>
                  <span className="text-sm text-foreground flex-1">{rec.allergen || "—"}</span>
                  <span className="text-xs text-muted-foreground w-20 shrink-0">{rec.sampleType || "—"}</span>
                  <span className="font-mono text-xs text-muted-foreground w-16 shrink-0">{rec.patientId}</span>
                  <button onClick={() => setExpandedHistory(expandedHistory === rec.id ? null : rec.id)}
                    className={cn("flex items-center gap-1 text-xs shrink-0 transition-colors", expandedHistory === rec.id ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
                    <Clock className="w-3 h-3" />{rec.history.length}
                  </button>
                  <button onClick={() => startEdit(rec)} className="text-xs text-primary hover:underline shrink-0">Edit</button>
                </div>
                {expandedHistory === rec.id && <HistoryPanel history={rec.history} />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Experiment Log ───────────────────────────────────────────────────────────

type ExperimentRecord = {
  id: string; title: string; protocol: string; compound: string; concentration: string;
  allergen: string; startDate: string; endDate: string; temperature: string; humidity: string;
  controlGroup: string; treatmentGroup: string; primaryEndpoint: string; hypothesis: string; notes: string;
  history: HistoryEntry[];
};

const EMPTY_EXPERIMENT = { title: "", protocol: "", compound: "", concentration: "", allergen: "", startDate: "", endDate: "", temperature: "", humidity: "", controlGroup: "", treatmentGroup: "", primaryEndpoint: "", hypothesis: "", notes: "" };

const EXP_LABELS: Record<string, string> = { title: "Title", protocol: "Protocol", compound: "Compound", concentration: "Concentration", allergen: "Allergen", startDate: "Start Date", endDate: "End Date", temperature: "Temperature", humidity: "Humidity", controlGroup: "Control Group", treatmentGroup: "Treatment Group", primaryEndpoint: "Primary Endpoint", hypothesis: "Hypothesis", notes: "Notes" };

const DEMO_EXPERIMENTS: ExperimentRecord[] = [
  { id: "EXP-2026-0041", title: "ALG-4521 Dose-Response in Cat Dander", protocol: "IgE Immunoassay (ELISA)", compound: "ALG-4521", concentration: "10", allergen: "Cat Dander", startDate: "2026-03-12", endDate: "2026-06-12", temperature: "22.0", humidity: "45", controlGroup: "CTRL-PLACEBO, n=20", treatmentGroup: "ALG-4521 at 10μg/mL, n=20", primaryEndpoint: "IgE reduction at 12 weeks", hypothesis: "ALG-4521 will reduce IgE levels by ≥40% vs. placebo at 12 weeks.", notes: "", history: [{ ts: "12 Mar 2026, 08:00", author: "Dr. Elena Vasquez", action: "created", changes: [] }, { ts: "14 Mar 2026, 11:22", author: "Dr. Elena Vasquez", action: "edited", changes: [{ field: "Concentration", from: "5", to: "10" }, { field: "Primary Endpoint", from: "", to: "IgE reduction at 12 weeks" }] }] },
  { id: "EXP-2026-0038", title: "ALG-4522 PBMC Stimulation — Dust Mite", protocol: "Basophil Activation Test", compound: "ALG-4522", concentration: "5", allergen: "House Dust Mite", startDate: "2026-01-08", endDate: "2026-04-08", temperature: "21.5", humidity: "48", controlGroup: "CTRL-PLACEBO, n=15", treatmentGroup: "ALG-4522 at 5μg/mL, n=15", primaryEndpoint: "Basophil activation reduction", hypothesis: "ALG-4522 will significantly suppress basophil CD63 expression.", notes: "Slight protocol deviation on day 14 — temperature drifted to 23.1°C for 2h.", history: [{ ts: "08 Jan 2026, 09:00", author: "Dr. Elena Vasquez", action: "created", changes: [] }, { ts: "22 Jan 2026, 16:05", author: "Dr. Elena Vasquez", action: "edited", changes: [{ field: "Notes", from: "", to: "Slight protocol deviation on day 14 — temperature drifted to 23.1°C for 2h." }] }] },
];

function ExperimentLog({ onSuccess }: { onSuccess: (msg: string) => void }) {
  const [form, setForm] = useState(EMPTY_EXPERIMENT);
  const [records, setRecords] = useState<ExperimentRecord[]>(DEMO_EXPERIMENTS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedHistory, setExpandedHistory] = useState<string | null>(null);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const startEdit = (rec: ExperimentRecord) => {
    const { id, history, ...fields } = rec;
    setForm(fields);
    setEditingId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => { setForm(EMPTY_EXPERIMENT); setEditingId(null); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      const old = records.find(r => r.id === editingId)!;
      const changes = diffFields(old, form, EXP_LABELS);
      const entry: HistoryEntry = { ts: now(), author: LAB_WORKER.name, action: "edited", changes };
      setRecords(rs => rs.map(r => r.id === editingId ? { id: editingId, ...form, history: [...r.history, entry] } : r));
      onSuccess(`Experiment ${editingId} updated`);
      setEditingId(null);
      setForm(EMPTY_EXPERIMENT);
    } else {
      const id = `EXP-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
      const entry: HistoryEntry = { ts: now(), author: LAB_WORKER.name, action: "created", changes: [] };
      setRecords(rs => [{ id, ...form, history: [entry] }, ...rs]);
      onSuccess(`Experiment ${id} logged successfully`);
      setForm(EMPTY_EXPERIMENT);
    }
  };

  const PROTOCOLS = ["IgE Immunoassay (ELISA)", "Basophil Activation Test", "Skin Prick Test Correlation", "Nasal Provocation", "Bronchial Challenge", "Double-Blind Placebo-Controlled", "ISAC Microarray", "Custom Protocol"];

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Experiment Log</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Document experimental procedures and parameters</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Experiment Identity</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Experiment Title" required>
              <input className={cn(inputClass, "font-sans")} placeholder="e.g. ALG-4521 Dose-Response in Cat Dander" value={form.title} onChange={set("title")} required />
            </Field>
            <Field label="Protocol" required>
              <select className={selectClass} value={form.protocol} onChange={set("protocol")} required>
                <option value="">Select protocol…</option>
                {PROTOCOLS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Start Date" required>
              <input type="date" className={inputClass} value={form.startDate} onChange={set("startDate")} required />
            </Field>
            <Field label="Projected End Date">
              <input type="date" className={inputClass} value={form.endDate} onChange={set("endDate")} />
            </Field>
          </div>
        </div>

        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Drug & Allergen</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Drug Compound" required>
              <select className={selectClass} value={form.compound} onChange={set("compound")} required>
                <option value="">Select compound…</option>
                {DRUG_COMPOUNDS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Dose Concentration (μg/mL)" required>
              <input type="number" step="0.01" className={inputClass} placeholder="0.00" value={form.concentration} onChange={set("concentration")} required />
            </Field>
            <Field label="Allergen Challenge" required>
              <select className={selectClass} value={form.allergen} onChange={set("allergen")} required>
                <option value="">Select allergen…</option>
                {ALLERGENS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </Field>
            <Field label="Primary Endpoint">
              <input className={cn(inputClass, "font-sans")} placeholder="e.g. IgE reduction at 12 weeks" value={form.primaryEndpoint} onChange={set("primaryEndpoint")} />
            </Field>
          </div>
        </div>

        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Conditions & Groups</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Ambient Temperature (°C)">
              <input type="number" step="0.1" className={inputClass} placeholder="22.0" value={form.temperature} onChange={set("temperature")} />
            </Field>
            <Field label="Relative Humidity (%)">
              <input type="number" step="1" min="0" max="100" className={inputClass} placeholder="45" value={form.humidity} onChange={set("humidity")} />
            </Field>
            <Field label="Control Group Description">
              <input className={cn(inputClass, "font-sans")} placeholder="e.g. CTRL-PLACEBO, n=20" value={form.controlGroup} onChange={set("controlGroup")} />
            </Field>
            <Field label="Treatment Group Description">
              <input className={cn(inputClass, "font-sans")} placeholder="e.g. ALG-4521 at 10μg/mL, n=20" value={form.treatmentGroup} onChange={set("treatmentGroup")} />
            </Field>
          </div>
        </div>

        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Hypothesis & Notes</h2>
          <Field label="Hypothesis">
            <textarea className={cn(inputClass, "h-20 resize-none font-sans")} placeholder="State the experimental hypothesis…" value={form.hypothesis} onChange={set("hypothesis")} />
          </Field>
          <Field label="Additional Notes">
            <textarea className={cn(inputClass, "h-20 resize-none font-sans")} placeholder="Observations, deviations from protocol, special conditions…" value={form.notes} onChange={set("notes")} />
          </Field>
        </div>

        {editingId && (
          <div className="bg-amber-50 border border-amber-200 rounded px-4 py-3 flex items-center gap-3">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <p className="text-xs text-amber-700 flex-1">Editing <span className="font-mono font-semibold">{editingId}</span> — save to apply changes.</p>
            <button type="button" onClick={cancelEdit} className="text-xs text-amber-700 underline">Cancel</button>
          </div>
        )}

        <div className="flex gap-3">
          <button type="submit" className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground text-sm font-medium rounded hover:bg-primary/90 transition-colors">
            <Save className="w-4 h-4" />
            {editingId ? "Save Changes" : "Log Experiment"}
          </button>
          <button type="button" onClick={editingId ? cancelEdit : () => setForm(EMPTY_EXPERIMENT)}
            className="flex items-center gap-2 px-4 py-2.5 bg-secondary text-secondary-foreground text-sm rounded hover:bg-secondary/70 transition-colors">
            <X className="w-4 h-4" />
            {editingId ? "Cancel" : "Clear"}
          </button>
        </div>
      </form>

      {records.length > 0 && (
        <div className="mt-8 bg-card border border-border rounded">
          <div className="px-5 py-3 border-b border-border">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Submitted this session</p>
          </div>
          <div className="divide-y divide-border">
            {records.map(rec => (
              <div key={rec.id}>
                <div className="px-5 py-3 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                  <span className="font-mono text-xs text-muted-foreground w-32 shrink-0">{rec.id}</span>
                  <span className="text-sm text-foreground flex-1 truncate">{rec.title}</span>
                  <span className="font-mono text-xs text-primary shrink-0">{rec.compound}</span>
                  <span className="text-xs text-muted-foreground w-24 shrink-0 truncate">{rec.allergen}</span>
                  <button onClick={() => setExpandedHistory(expandedHistory === rec.id ? null : rec.id)}
                    className={cn("flex items-center gap-1 text-xs shrink-0 transition-colors", expandedHistory === rec.id ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
                    <Clock className="w-3 h-3" />{rec.history.length}
                  </button>
                  <button onClick={() => startEdit(rec)} className="text-xs text-primary hover:underline shrink-0">Edit</button>
                </div>
                {expandedHistory === rec.id && <HistoryPanel history={rec.history} />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Test Results ─────────────────────────────────────────────────────────────

type ResultRecord = {
  id: string; sampleId: string; experimentId: string; testDate: string; testMethod: string;
  operator: string; igELevel: string; histamineRelease: string; inhibition: string;
  cytokine: string; cellViability: string; outcome: string; confidence: string; notes: string;
  history: HistoryEntry[];
};

const EMPTY_RESULT = { sampleId: "", experimentId: "", testDate: "", testMethod: "", operator: LAB_WORKER.name, igELevel: "", histamineRelease: "", inhibition: "", cytokine: "", cellViability: "", outcome: "", confidence: "", notes: "" };

const RESULT_LABELS: Record<string, string> = { sampleId: "Sample ID", experimentId: "Experiment ID", testDate: "Test Date", testMethod: "Method", operator: "Operator", igELevel: "IgE Level", histamineRelease: "Histamine Release", inhibition: "% Inhibition", cytokine: "Cytokine", cellViability: "Cell Viability", outcome: "Outcome", confidence: "Confidence", notes: "Notes" };

const DEMO_RESULTS: ResultRecord[] = [
  { id: "RES-20260623-041", sampleId: "SMP-20260623-041", experimentId: "EXP-2026-0041", testDate: "2026-06-23", testMethod: "ELISA (IgE)", operator: "Dr. Elena Vasquez", igELevel: "74.3", histamineRelease: "18.2", inhibition: "47.7", cytokine: "5.1", cellViability: "97.4", outcome: "Positive Response", confidence: "High (>95%)", notes: "Strong IgE suppression consistent with W12 projection.", history: [{ ts: "23 Jun 2026, 11:05", author: "Dr. Elena Vasquez", action: "created", changes: [] }] },
  { id: "RES-20260623-039", sampleId: "SMP-20260623-039", experimentId: "EXP-2026-0041", testDate: "2026-06-23", testMethod: "ELISA (IgE)", operator: "Dr. Elena Vasquez", igELevel: "131.2", histamineRelease: "38.9", inhibition: "7.6", cytokine: "11.8", cellViability: "91.0", outcome: "Inconclusive", confidence: "Low (<80%)", notes: "Haemolysis in source sample may have skewed IgE reading. Repeat recommended.", history: [{ ts: "23 Jun 2026, 11:18", author: "Dr. Elena Vasquez", action: "created", changes: [] }, { ts: "23 Jun 2026, 14:02", author: "Dr. Elena Vasquez", action: "edited", changes: [{ field: "Outcome", from: "Requires Repeat", to: "Inconclusive" }, { field: "Confidence", from: "Moderate (80–95%)", to: "Low (<80%)" }, { field: "Notes", from: "", to: "Haemolysis in source sample may have skewed IgE reading. Repeat recommended." }] }] },
];

function TestResults({ onSuccess }: { onSuccess: (msg: string) => void }) {
  const [form, setForm] = useState(EMPTY_RESULT);
  const [records, setRecords] = useState<ResultRecord[]>(DEMO_RESULTS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedHistory, setExpandedHistory] = useState<string | null>(null);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const startEdit = (rec: ResultRecord) => {
    const { id, history, ...fields } = rec;
    setForm(fields);
    setEditingId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => { setForm(EMPTY_RESULT); setEditingId(null); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      const old = records.find(r => r.id === editingId)!;
      const changes = diffFields(old, form, RESULT_LABELS);
      const entry: HistoryEntry = { ts: now(), author: LAB_WORKER.name, action: "edited", changes };
      setRecords(rs => rs.map(r => r.id === editingId ? { id: editingId, ...form, history: [...r.history, entry] } : r));
      onSuccess(`Result ${editingId} updated`);
      setEditingId(null);
      setForm(EMPTY_RESULT);
    } else {
      const id = `RES-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(Math.floor(Math.random() * 900) + 100)}`;
      const entry: HistoryEntry = { ts: now(), author: LAB_WORKER.name, action: "created", changes: [] };
      setRecords(rs => [{ id, ...form, history: [entry] }, ...rs]);
      onSuccess(`Test result for ${form.sampleId} recorded`);
      setForm(EMPTY_RESULT);
    }
  };

  const METHODS = ["ELISA (IgE)", "ELISA (IgG4)", "FACS / Flow Cytometry", "Luminex Multiplex", "Western Blot", "RAST Score", "SPT Wheal Measurement", "PBMC Stimulation Assay"];
  const OUTCOMES = ["Positive Response", "Negative Response", "Partial Inhibition", "Full Inhibition", "Inconclusive", "Requires Repeat"];

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Test Results Entry</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Record immunological assay results and measurements</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">References</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Sample ID" required mono>
              <input className={inputClass} placeholder="SMP-YYYYMMDD-XXX" value={form.sampleId} onChange={set("sampleId")} required />
            </Field>
            <Field label="Experiment ID" mono>
              <input className={inputClass} placeholder="EXP-YYYY-XXXX" value={form.experimentId} onChange={set("experimentId")} />
            </Field>
            <Field label="Test Date" required>
              <input type="date" className={inputClass} value={form.testDate} onChange={set("testDate")} required />
            </Field>
            <Field label="Test Method" required>
              <select className={selectClass} value={form.testMethod} onChange={set("testMethod")} required>
                <option value="">Select method…</option>
                {METHODS.map((m) => <option key={m}>{m}</option>)}
              </select>
            </Field>
            <Field label="Operator">
              <input className={cn(inputClass, "font-sans")} value={form.operator} onChange={set("operator")} />
            </Field>
          </div>
        </div>

        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Measurements</h2>
          <div className="grid grid-cols-3 gap-4">
            <Field label="IgE Level (IU/mL)">
              <input type="number" step="0.01" className={inputClass} placeholder="0.00" value={form.igELevel} onChange={set("igELevel")} />
            </Field>
            <Field label="Histamine Release (%)">
              <input type="number" step="0.1" min="0" max="100" className={inputClass} placeholder="0.0" value={form.histamineRelease} onChange={set("histamineRelease")} />
            </Field>
            <Field label="% Inhibition">
              <input type="number" step="0.1" min="0" max="100" className={inputClass} placeholder="0.0" value={form.inhibition} onChange={set("inhibition")} />
            </Field>
            <Field label="Cytokine (pg/mL)">
              <input type="number" step="0.01" className={inputClass} placeholder="0.00" value={form.cytokine} onChange={set("cytokine")} />
            </Field>
            <Field label="Cell Viability (%)">
              <input type="number" step="0.1" min="0" max="100" className={inputClass} placeholder="95.0" value={form.cellViability} onChange={set("cellViability")} />
            </Field>
          </div>
        </div>

        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Outcome Assessment</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Outcome" required>
              <select className={selectClass} value={form.outcome} onChange={set("outcome")} required>
                <option value="">Select outcome…</option>
                {OUTCOMES.map((o) => <option key={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="Confidence Level">
              <select className={selectClass} value={form.confidence} onChange={set("confidence")}>
                <option value="">Select…</option>
                <option>High (&gt;95%)</option>
                <option>Moderate (80–95%)</option>
                <option>Low (&lt;80%)</option>
              </select>
            </Field>
          </div>
          <Field label="Interpretation Notes">
            <textarea className={cn(inputClass, "h-24 resize-none font-sans")} placeholder="Describe the result interpretation, any anomalies, or next steps…" value={form.notes} onChange={set("notes")} />
          </Field>
        </div>

        {editingId && (
          <div className="bg-amber-50 border border-amber-200 rounded px-4 py-3 flex items-center gap-3">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <p className="text-xs text-amber-700 flex-1">Editing <span className="font-mono font-semibold">{editingId}</span> — save to apply changes.</p>
            <button type="button" onClick={cancelEdit} className="text-xs text-amber-700 underline">Cancel</button>
          </div>
        )}

        <div className="flex gap-3">
          <button type="submit" className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground text-sm font-medium rounded hover:bg-primary/90 transition-colors">
            <Save className="w-4 h-4" />
            {editingId ? "Save Changes" : "Submit Results"}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="flex items-center gap-2 px-4 py-2.5 bg-secondary text-secondary-foreground text-sm rounded hover:bg-secondary/70 transition-colors">
              <X className="w-4 h-4" />
              Cancel
            </button>
          )}
        </div>
      </form>

      {records.length > 0 && (
        <div className="mt-8 bg-card border border-border rounded">
          <div className="px-5 py-3 border-b border-border">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Submitted this session</p>
          </div>
          <div className="divide-y divide-border">
            {records.map(rec => (
              <div key={rec.id}>
                <div className="px-5 py-3 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                  <span className="font-mono text-xs text-muted-foreground w-44 shrink-0">{rec.id}</span>
                  <span className="font-mono text-xs text-foreground w-40 shrink-0">{rec.sampleId || "—"}</span>
                  <span className="text-xs text-muted-foreground flex-1">{rec.testMethod || "—"}</span>
                  <span className={cn("text-[11px] font-mono px-1.5 py-0.5 rounded shrink-0",
                    rec.outcome === "Positive Response" || rec.outcome === "Full Inhibition" ? "bg-primary/10 text-primary" :
                    rec.outcome === "Inconclusive" || rec.outcome === "Requires Repeat" ? "bg-amber-50 text-amber-700" :
                    "bg-muted text-muted-foreground"
                  )}>{rec.outcome || "—"}</span>
                  <button onClick={() => setExpandedHistory(expandedHistory === rec.id ? null : rec.id)}
                    className={cn("flex items-center gap-1 text-xs shrink-0 transition-colors", expandedHistory === rec.id ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
                    <Clock className="w-3 h-3" />{rec.history.length}
                  </button>
                  <button onClick={() => startEdit(rec)} className="text-xs text-primary hover:underline shrink-0">Edit</button>
                </div>
                {expandedHistory === rec.id && <HistoryPanel history={rec.history} />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Compound Records ─────────────────────────────────────────────────────────

type CompoundRecord = {
  id: string; compoundId: string; name: string; cas: string; formula: string; mw: string;
  solubility: string; purity: string; lotNumber: string; manufacturer: string;
  expiryDate: string; storageConditions: string; mechanism: string; targetAllergen: string;
  phase: string; notes: string;
  history: HistoryEntry[];
};

const EMPTY_COMPOUND = { compoundId: "", name: "", cas: "", formula: "", mw: "", solubility: "", purity: "", lotNumber: "", manufacturer: "", expiryDate: "", storageConditions: "", mechanism: "", targetAllergen: "", phase: "", notes: "" };

const COMPOUND_LABELS: Record<string, string> = { compoundId: "ID", name: "Name", cas: "CAS", formula: "Formula", mw: "Mol. Weight", solubility: "Solubility", purity: "Purity", lotNumber: "Lot Number", manufacturer: "Manufacturer", expiryDate: "Expiry Date", storageConditions: "Storage", mechanism: "Mechanism", targetAllergen: "Target", phase: "Phase", notes: "Notes" };

const DEMO_COMPOUNDS: CompoundRecord[] = [
  { id: "cmp-1", compoundId: "ALG-4521", name: "Algezitinib", cas: "2341876-12-4", formula: "C22H24FN5O3", mw: "441.46", solubility: "12.400", purity: "99.20", lotNumber: "LOT-240301", manufacturer: "ChemBridge Corp.", expiryDate: "2027-03-01", storageConditions: "-20°C, protect from light", mechanism: "IL-4/IL-13 Inhibitor", targetAllergen: "Inhalant Allergens (broad)", phase: "Phase II", notes: "Primary candidate. Excellent aqueous solubility at physiological pH.", history: [{ ts: "01 Mar 2024, 10:00", author: "Dr. Elena Vasquez", action: "created", changes: [] }, { ts: "15 May 2024, 09:30", author: "Dr. Elena Vasquez", action: "edited", changes: [{ field: "Phase", from: "Phase I", to: "Phase II" }, { field: "Purity", from: "98.70", to: "99.20" }] }] },
  { id: "cmp-2", compoundId: "ALG-4522", name: "Brometazolide", cas: "1987432-05-2", formula: "C18H19BrN4O2", mw: "419.27", solubility: "6.800", purity: "98.50", lotNumber: "LOT-240115", manufacturer: "Sigma-Aldrich", expiryDate: "2026-12-31", storageConditions: "-20°C, desiccate", mechanism: "Mast Cell Stabilizer", targetAllergen: "House Dust Mite", phase: "Pre-clinical", notes: "", history: [{ ts: "15 Jan 2024, 14:20", author: "Dr. Elena Vasquez", action: "created", changes: [] }] },
  { id: "cmp-3", compoundId: "CTRL-PLACEBO", name: "Microcrystalline Cellulose (Placebo)", cas: "9004-34-6", formula: "C6H10O5·n", mw: "—", solubility: "—", purity: "99.90", lotNumber: "LOT-231101", manufacturer: "FMC BioPolymer", expiryDate: "2028-11-01", storageConditions: "Room temp, dry", mechanism: "Other", targetAllergen: "", phase: "Approved", notes: "Control arm for all blinded trials.", history: [{ ts: "01 Nov 2023, 08:00", author: "Dr. Elena Vasquez", action: "created", changes: [] }] },
];

function CompoundRecords({ onSuccess }: { onSuccess: (msg: string) => void }) {
  const [form, setForm] = useState(EMPTY_COMPOUND);
  const [records, setRecords] = useState<CompoundRecord[]>(DEMO_COMPOUNDS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedHistory, setExpandedHistory] = useState<string | null>(null);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const startEdit = (rec: CompoundRecord) => {
    const { id, history, ...fields } = rec;
    setForm(fields);
    setEditingId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => { setForm(EMPTY_COMPOUND); setEditingId(null); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      const old = records.find(r => r.id === editingId)!;
      const changes = diffFields(old, form, COMPOUND_LABELS);
      const entry: HistoryEntry = { ts: now(), author: LAB_WORKER.name, action: "edited", changes };
      setRecords(rs => rs.map(r => r.id === editingId ? { id: editingId, ...form, history: [...r.history, entry] } : r));
      onSuccess(`Compound ${form.compoundId} updated`);
      setEditingId(null);
      setForm(EMPTY_COMPOUND);
    } else {
      const id = `cmp-${Date.now()}`;
      const entry: HistoryEntry = { ts: now(), author: LAB_WORKER.name, action: "created", changes: [] };
      setRecords(rs => [{ id, ...form, history: [entry] }, ...rs]);
      onSuccess(`Compound ${form.compoundId || form.name} added to database`);
      setForm(EMPTY_COMPOUND);
    }
  };

  const PHASES = ["Discovery", "Pre-clinical", "Phase I", "Phase II", "Phase III", "Approved", "Discontinued"];
  const MECHANISMS = ["IgE Blocking", "Mast Cell Stabilizer", "Anti-Histamine", "IL-4/IL-13 Inhibitor", "JAK Inhibitor", "CRTH2 Antagonist", "Biologic (mAb)", "Small Molecule", "Other"];

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Compound Records</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Add or update drug compound entries in the database</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Compound Identity</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Internal ID" required mono>
              <input className={inputClass} placeholder="ALG-XXXX" value={form.compoundId} onChange={set("compoundId")} required />
            </Field>
            <Field label="IUPAC / Common Name" required>
              <input className={cn(inputClass, "font-sans")} placeholder="Compound name" value={form.name} onChange={set("name")} required />
            </Field>
            <Field label="CAS Number" mono>
              <input className={inputClass} placeholder="XXXXXXX-XX-X" value={form.cas} onChange={set("cas")} />
            </Field>
            <Field label="Molecular Formula" mono>
              <input className={inputClass} placeholder="e.g. C₂₁H₂₇NO₃" value={form.formula} onChange={set("formula")} />
            </Field>
            <Field label="Molecular Weight (g/mol)">
              <input type="number" step="0.01" className={inputClass} placeholder="0.00" value={form.mw} onChange={set("mw")} />
            </Field>
            <Field label="Development Phase">
              <select className={selectClass} value={form.phase} onChange={set("phase")}>
                <option value="">Select phase…</option>
                {PHASES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
          </div>
        </div>

        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Physical & Chemical Properties</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Solubility (mg/mL)">
              <input type="number" step="0.001" className={inputClass} placeholder="0.000" value={form.solubility} onChange={set("solubility")} />
            </Field>
            <Field label="Purity (%)">
              <input type="number" step="0.01" min="0" max="100" className={inputClass} placeholder="99.00" value={form.purity} onChange={set("purity")} />
            </Field>
            <Field label="Lot Number" mono>
              <input className={inputClass} placeholder="LOT-XXXXXX" value={form.lotNumber} onChange={set("lotNumber")} />
            </Field>
            <Field label="Manufacturer">
              <input className={cn(inputClass, "font-sans")} placeholder="Supplier name" value={form.manufacturer} onChange={set("manufacturer")} />
            </Field>
            <Field label="Expiry Date">
              <input type="date" className={inputClass} value={form.expiryDate} onChange={set("expiryDate")} />
            </Field>
            <Field label="Storage Conditions">
              <input className={cn(inputClass, "font-sans")} placeholder="e.g. -20°C, protect from light" value={form.storageConditions} onChange={set("storageConditions")} />
            </Field>
          </div>
        </div>

        <div className="bg-card border border-border rounded p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pharmacology</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Mechanism of Action">
              <select className={selectClass} value={form.mechanism} onChange={set("mechanism")}>
                <option value="">Select mechanism…</option>
                {MECHANISMS.map((m) => <option key={m}>{m}</option>)}
              </select>
            </Field>
            <Field label="Target Allergen Class">
              <select className={selectClass} value={form.targetAllergen} onChange={set("targetAllergen")}>
                <option value="">Select target…</option>
                <option>Inhalant Allergens (broad)</option>
                <option>Food Allergens (broad)</option>
                {ALLERGENS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Notes">
            <textarea className={cn(inputClass, "h-24 resize-none font-sans")} placeholder="Mechanism details, observed effects, known interactions…" value={form.notes} onChange={set("notes")} />
          </Field>
        </div>

        {editingId && (
          <div className="bg-amber-50 border border-amber-200 rounded px-4 py-3 flex items-center gap-3">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <p className="text-xs text-amber-700 flex-1">Editing <span className="font-mono font-semibold">{form.compoundId}</span> — save to apply changes.</p>
            <button type="button" onClick={cancelEdit} className="text-xs text-amber-700 underline">Cancel</button>
          </div>
        )}

        <div className="flex gap-3">
          <button type="submit" className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground text-sm font-medium rounded hover:bg-primary/90 transition-colors">
            {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {editingId ? "Save Changes" : "Add to Database"}
          </button>
          <button type="button" onClick={editingId ? cancelEdit : () => setForm(EMPTY_COMPOUND)}
            className="flex items-center gap-2 px-4 py-2.5 bg-secondary text-secondary-foreground text-sm rounded hover:bg-secondary/70 transition-colors">
            <X className="w-4 h-4" />
            {editingId ? "Cancel" : "Clear"}
          </button>
        </div>
      </form>

      {records.length > 0 && (
        <div className="mt-8 bg-card border border-border rounded">
          <div className="px-5 py-3 border-b border-border">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Submitted this session</p>
          </div>
          <div className="divide-y divide-border">
            {records.map(rec => (
              <div key={rec.id}>
                <div className="px-5 py-3 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                  <span className="font-mono text-xs font-medium text-primary w-24 shrink-0">{rec.compoundId}</span>
                  <span className="text-sm text-foreground flex-1">{rec.name}</span>
                  <span className="text-xs text-muted-foreground w-24 shrink-0">{rec.mechanism || "—"}</span>
                  <span className={cn("text-[11px] font-mono px-1.5 py-0.5 rounded shrink-0",
                    rec.phase === "Phase II" || rec.phase === "Phase III" || rec.phase === "Approved" ? "bg-primary/10 text-primary" :
                    rec.phase === "Discovery" ? "bg-amber-50 text-amber-700" :
                    "bg-muted text-muted-foreground"
                  )}>{rec.phase || "—"}</span>
                  <button onClick={() => setExpandedHistory(expandedHistory === rec.id ? null : rec.id)}
                    className={cn("flex items-center gap-1 text-xs shrink-0 transition-colors", expandedHistory === rec.id ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
                    <Clock className="w-3 h-3" />{rec.history.length}
                  </button>
                  <button onClick={() => startEdit(rec)} className="text-xs text-primary hover:underline shrink-0">Edit</button>
                </div>
                {expandedHistory === rec.id && <HistoryPanel history={rec.history} />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function ToastStack({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "flex items-center gap-3 px-4 py-3 rounded shadow-lg text-sm font-medium pointer-events-auto animate-in slide-in-from-bottom-4",
            t.type === "success" ? "bg-primary text-primary-foreground" : "bg-destructive text-destructive-foreground"
          )}
        >
          {t.type === "success" ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          {t.message}
        </div>
      ))}
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [section, setSection] = useState<Section>("dashboard");
  const [searchValue, setSearchValue] = useState("");
  const { toasts, success } = useToasts();

  const TITLES: Record<Section, string> = {
    dashboard: "Overview",
    samples: "Sample Registration",
    experiments: "Experiment Log",
    results: "Test Results",
    compounds: "Compound Records",
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background" style={{ fontFamily: "'Inter', sans-serif" }}>
      <Sidebar active={section} onNav={setSection} />

      <div className="flex flex-col flex-1 min-w-0">
        {/* Topbar */}
        <header className="h-14 shrink-0 bg-card border-b border-border flex items-center px-6 gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>AllerGen Labs</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-medium">{TITLES[section]}</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <input
                className="pl-8 pr-3 py-1.5 text-xs bg-muted rounded border border-border focus:outline-none focus:ring-1 focus:ring-ring/30 focus:border-primary w-52 transition-all"
                placeholder="Search samples, experiments…"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
            </div>
            <button className="relative p-2 rounded hover:bg-muted transition-colors">
              <Bell className="w-4 h-4 text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-destructive rounded-full" />
            </button>
            <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center">
              <Activity className="w-3.5 h-3.5 text-primary" />
            </div>
          </div>
        </header>

        {/* Main */}
        <main className="flex-1 overflow-y-auto p-8">
          {section === "dashboard" && <Dashboard onNav={setSection} />}
          {section === "samples" && <SampleRegistration onSuccess={success} />}
          {section === "experiments" && <ExperimentLog onSuccess={success} />}
          {section === "results" && <TestResults onSuccess={success} />}
          {section === "compounds" && <CompoundRecords onSuccess={success} />}
        </main>
      </div>

      <ToastStack toasts={toasts} />
    </div>
  );
}
