import { useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  Activity,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  ChevronRight,
  Download,
  FileText,
  GraduationCap,
  Leaf,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "@/lib/recharts";
import { Button } from "@/components/ui/button";
import { apiGet, apiGetBlob, apiPost } from "@/lib/api";
import type { ResearchResponse, ResearchResponseCreate, SampleResetResponse } from "@/types/research";
import { InstitutionComparePanel, PilotTracker } from "@/components/WorkspacePanels";

type View = "overview" | "survey" | "insights";
type RoleFilter = "All roles" | "Educator" | "Student" | "Administrator";
type AdoptionFilter = "All levels" | "High adoption" | "Moderate" | "Low / hesitant";

const roleOptions: { value: RoleFilter; label: string }[] = [
  { value: "All roles", label: "All stakeholders" },
  { value: "Educator", label: "Educators" },
  { value: "Student", label: "Students" },
  { value: "Administrator", label: "Administrators" },
];
const threatOptions = ["Job displacement", "Cognitive over-reliance", "Evaluation fairness", "Data privacy", "Digital inequity"];
const benefitOptions = ["Personalized support", "Faster content creation", "Accessibility", "Tutoring access", "Administrative efficiency"];
const concernOptions = ["Privacy and IP", "Accuracy", "Over-reliance", "Academic integrity", "Unequal access"];

const fetchResponses = () => apiGet<ResearchResponse[]>("/research/responses");

function average(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function formatPercent(value: number) {
  return `${Math.round((value / 5) * 100)}%`;
}

function MetricCard({ label, value, detail, icon, accent, testId }: { label: string; value: string; detail: string; icon: ReactNode; accent: string; testId: string }) {
  return (
    <motion.div whileHover={{ y: -3 }} className="paper-card flex min-h-[142px] flex-col justify-between p-5" data-testid={testId}>
      <div className="flex items-start justify-between gap-3">
        <span className="eyebrow" data-testid={`${testId}-label`}>{label}</span>
        <span className={`metric-icon ${accent}`} data-testid={`${testId}-icon`}>{icon}</span>
      </div>
      <div>
        <p className="font-heading text-3xl font-bold tracking-tight text-[#064E3B]" data-testid={`${testId}-value`}>{value}</p>
        <p className="mt-1 text-xs leading-relaxed text-[#61766A]" data-testid={`${testId}-detail`}>{detail}</p>
      </div>
    </motion.div>
  );
}

function ChartShell({ title, eyebrow, children, testId, className = "" }: { title: string; eyebrow: string; children: ReactNode; testId: string; className?: string }) {
  return (
    <section className={`paper-card p-5 sm:p-6 ${className}`} data-testid={testId}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow" data-testid={`${testId}-eyebrow`}>{eyebrow}</p>
          <h3 className="mt-1 font-heading text-lg font-bold tracking-tight text-[#163B2A]" data-testid={`${testId}-title`}>{title}</h3>
        </div>
        <span className="chart-mark" data-testid={`${testId}-mark`}><Activity size={16} /></span>
      </div>
      {children}
    </section>
  );
}

function EmptyState({ message }: { message: string }) {
  return <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-[#CFE0D4] bg-[#F8FBF9] px-6 text-center text-sm text-[#61766A]" data-testid="analytics-empty-state">{message}</div>;
}

function SurveyForm({ onSuccess }: { onSuccess: () => void }) {
  const queryClient = useQueryClient();
  const [role, setRole] = useState("Educator");
  const [institution, setInstitution] = useState("Public University");
  const [adoption, setAdoption] = useState(3);
  const [threats, setThreats] = useState<string[]>(["Data privacy"]);
  const [training, setTraining] = useState(3);
  const [guidelines, setGuidelines] = useState(3);
  const [support, setSupport] = useState(3);
  const [access, setAccess] = useState(3);
  const [inclusion, setInclusion] = useState(3);
  const [affordability, setAffordability] = useState(3);
  const [benefits, setBenefits] = useState<string[]>(["Personalized support"]);
  const [concerns, setConcerns] = useState<string[]>(["Privacy and IP"]);
  const [feedback, setFeedback] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (payload: ResearchResponseCreate) => apiPost<ResearchResponse>("/research/responses", payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["research-responses"] });
      setSubmittedId(response.id.slice(0, 8).toUpperCase());
      toast.success("Response added to the live research sample", { description: "The overview metrics have been refreshed." });
      onSuccess();
    },
    onError: () => toast.error("We could not save this response", { description: "Please check the required fields and try again." }),
  });

  const toggle = (items: string[], item: string, setter: (next: string[]) => void) => setter(items.includes(item) ? items.filter((value) => value !== item) : [...items, item]);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!threats.length) {
      toast.error("Select at least one perceived threat");
      return;
    }
    mutation.mutate({ respondent_role: role, institution_type: institution, adoption_level: adoption, perceived_threats: threats, km_training: training, km_guidelines: guidelines, km_support: support, sustainability_access: access, sustainability_inclusion: inclusion, sustainability_affordability: affordability, benefits, concerns, qualitative_feedback: feedback });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]" data-testid="survey-container">
      <form onSubmit={submit} className="paper-card p-5 sm:p-8" data-testid="survey-form">
        {submittedId && <div className="mb-7 flex items-start gap-3 rounded-2xl border border-[#B7E5CF] bg-[#ECFDF5] p-4 text-[#065F46]" data-testid="survey-success-banner"><span className="mt-0.5 grid size-7 place-items-center rounded-full bg-[#059669] text-white"><Check size={16} /></span><div><p className="font-semibold" data-testid="survey-success-title">Response recorded</p><p className="mt-1 text-sm" data-testid="survey-success-copy">Research ID {submittedId} is now included in your live sample.</p></div></div>}
        <div className="mb-8 border-b border-[#E2EBE5] pb-6"><p className="eyebrow" data-testid="survey-form-eyebrow">Data capture · 2 minutes</p><h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-[#0F291E]" data-testid="survey-form-title">Share your experience with generative AI</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#61766A]" data-testid="survey-form-description">Your perspective helps institutions design AI practices that protect trust, access, and the human work of learning.</p></div>

        <fieldset className="survey-section" data-testid="survey-role-select"><legend className="section-label">01 · Your context</legend><div className="grid gap-3 sm:grid-cols-3">{["Educator", "Student", "Administrator"].map((option) => <label key={option} className={`choice-card ${role === option ? "choice-card-active" : ""}`} data-testid={`survey-role-${option.toLowerCase()}`}><input type="radio" name="role" value={option} checked={role === option} onChange={() => setRole(option)} /><span className="choice-icon">{option === "Educator" ? <BookOpenCheck size={17} /> : option === "Student" ? <GraduationCap size={17} /> : <Users size={17} />}</span><span><strong>{option}</strong><small>{option === "Educator" ? "Faculty or teaching staff" : option === "Student" ? "Undergraduate or graduate" : "Academic decision-maker"}</small></span></label>)}</div><select className="field-control mt-4 w-full" value={institution} onChange={(event) => setInstitution(event.target.value)} data-testid="survey-institution-type"><option>Public University</option><option>Private College</option><option>Community College</option><option>Research Institute</option></select></fieldset>

        <fieldset className="survey-section" data-testid="survey-adoption-level"><legend className="section-label">02 · Current adoption</legend><div className="flex items-end justify-between gap-4"><div><p className="text-sm font-semibold text-[#163B2A]" data-testid="survey-adoption-question">How embedded is AI in your current workflow?</p><p className="mt-1 text-xs text-[#71857A]" data-testid="survey-adoption-helper">1 = Never · 5 = Daily workflow</p></div><span className="rounded-full bg-[#EAEFEA] px-3 py-1 text-sm font-bold text-[#064E3B]" data-testid="survey-adoption-value">{adoption} / 5</span></div><input className="mt-5 w-full accent-[#064E3B]" type="range" min="1" max="5" value={adoption} onChange={(event) => setAdoption(Number(event.target.value))} data-testid="survey-adoption-slider" /><div className="mt-2 flex justify-between text-[11px] text-[#82958A]"><span>Exploring</span><span>Experimenting</span><span>Embedded</span></div></fieldset>

        <fieldset className="survey-section" data-testid="survey-threats-checkboxes"><legend className="section-label">03 · Perceived threats <span className="normal-case tracking-normal text-[#82958A]">(select all that apply)</span></legend><div className="grid gap-2 sm:grid-cols-2">{threatOptions.map((item) => <label key={item} className="check-row" data-testid={`survey-threat-${item.toLowerCase().replaceAll(" ", "-")}`}><input type="checkbox" checked={threats.includes(item)} onChange={() => toggle(threats, item, setThreats)} /><span className="check-box"><Check size={13} /></span><span>{item}</span></label>)}</div></fieldset>

        <fieldset className="survey-section" data-testid="survey-km-rating"><legend className="section-label">04 · Knowledge management readiness</legend><RatingRow label="Formal AI training" value={training} onChange={setTraining} testId="survey-km-training" /><RatingRow label="Clear ethical guidelines" value={guidelines} onChange={setGuidelines} testId="survey-km-guidelines" /><RatingRow label="IT support & shared resources" value={support} onChange={setSupport} testId="survey-km-support" /></fieldset>

        <fieldset className="survey-section" data-testid="survey-sustainability-rating"><legend className="section-label">05 · Social sustainability</legend><RatingRow label="Improves access for diverse learners" value={access} onChange={setAccess} testId="survey-sustainability-access" /><RatingRow label="Supports inclusive learning" value={inclusion} onChange={setInclusion} testId="survey-sustainability-inclusion" /><RatingRow label="Feels affordable and equitable" value={affordability} onChange={setAffordability} testId="survey-sustainability-affordability" /></fieldset>

        <fieldset className="survey-section"><legend className="section-label">06 · Benefits & concerns</legend><TagSelector label="Most visible benefits" options={benefitOptions} items={benefits} setItems={setBenefits} testId="survey-benefits" /><TagSelector label="Still needs attention" options={concernOptions} items={concerns} setItems={setConcerns} testId="survey-concerns" /></fieldset>

        <fieldset className="survey-section"><legend className="section-label">07 · One recommendation</legend><textarea className="field-control min-h-28 w-full resize-y" maxLength={1000} value={feedback} onChange={(event) => setFeedback(event.target.value)} placeholder="What should your institution do to make AI more trustworthy and inclusive?" data-testid="survey-feedback-text" /><div className="mt-2 text-right text-xs text-[#82958A]" data-testid="survey-feedback-count">{feedback.length} / 1000</div></fieldset>
        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#E2EBE5] pt-6 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs leading-relaxed text-[#71857A]" data-testid="survey-privacy-note">No names or identifying details are collected in this prototype.</p><Button type="submit" disabled={mutation.isPending} className="h-11 rounded-xl bg-[#064E3B] px-5 text-white shadow-[0_5px_16px_rgba(6,78,59,0.18)] hover:bg-[#022C22]" data-testid="survey-submit-button">{mutation.isPending ? "Saving response…" : "Submit response"}<ArrowUpRight size={16} /></Button></div>
      </form>
      <aside className="space-y-4" data-testid="survey-sidebar"><div className="paper-card overflow-hidden bg-[#064E3B] p-6 text-white"><div className="mb-6 flex size-10 items-center justify-center rounded-xl bg-white/10 text-[#A7F3D0]"><Leaf size={20} /></div><p className="eyebrow text-[#A7F3D0]" data-testid="survey-sidebar-eyebrow">Why this matters</p><h3 className="mt-2 font-heading text-xl font-bold" data-testid="survey-sidebar-title">Good governance turns uncertainty into confidence.</h3><p className="mt-3 text-sm leading-relaxed text-[#CFE9D9]" data-testid="survey-sidebar-copy">Each response helps compare adoption with the training, policy, and access conditions that make it sustainable.</p></div><div className="paper-card p-5"><p className="eyebrow" data-testid="survey-scale-eyebrow">Rating guide</p><div className="mt-4 space-y-3">{[[1, "Not in place"], [3, "Emerging"], [5, "Strongly established"]].map(([value, label]) => <div key={value} className="flex items-center gap-3 text-sm" data-testid={`survey-scale-${value}`}><span className="grid size-7 place-items-center rounded-full bg-[#EAEFEA] text-xs font-bold text-[#064E3B]">{value}</span><span className="text-[#526B5D]">{label}</span></div>)}</div></div></aside>
    </div>
  );
}

function RatingRow({ label, value, onChange, testId }: { label: string; value: number; onChange: (value: number) => void; testId: string }) {
  return <div className="mb-4 last:mb-0" data-testid={testId}><div className="mb-2 flex items-center justify-between gap-4"><span className="text-sm text-[#334E41]" data-testid={`${testId}-label`}>{label}</span><span className="text-xs font-bold text-[#064E3B]" data-testid={`${testId}-value`}>{value} / 5</span></div><div className="flex gap-2">{[1, 2, 3, 4, 5].map((item) => <button type="button" key={item} onClick={() => onChange(item)} className={`rating-dot ${value >= item ? "rating-dot-active" : ""}`} data-testid={`${testId}-option-${item}`} aria-label={`${label}: ${item} out of 5`}>{item}</button>)}</div></div>;
}

function TagSelector({ label, options, items, setItems, testId }: { label: string; options: string[]; items: string[]; setItems: (next: string[]) => void; testId: string }) {
  return <div className="mb-5 last:mb-0" data-testid={testId}><p className="mb-2 text-sm font-semibold text-[#334E41]" data-testid={`${testId}-label`}>{label}</p><div className="flex flex-wrap gap-2">{options.map((option) => <button type="button" key={option} onClick={() => setItems(items.includes(option) ? items.filter((item) => item !== option) : [...items, option])} className={`tag-button ${items.includes(option) ? "tag-button-active" : ""}`} data-testid={`${testId}-${option.toLowerCase().replaceAll(" ", "-")}`}>{items.includes(option) && <Check size={13} />}{option}</button>)}</div></div>;
}

export default function ResearchDashboard() {
  const [view, setView] = useState<View>("overview");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("All roles");
  const [adoptionFilter, setAdoptionFilter] = useState<AdoptionFilter>("All levels");
  const queryClient = useQueryClient();
  const { data: responses = [], isLoading, isError } = useQuery({ queryKey: ["research-responses"], queryFn: fetchResponses, retry: false });
  const resetMutation = useMutation({ mutationFn: () => apiPost<SampleResetResponse>("/research/reset-sample"), onSuccess: (result) => { queryClient.invalidateQueries({ queryKey: ["research-responses"] }); setRoleFilter("All roles"); setAdoptionFilter("All levels"); toast.success(`${result.count} sample responses restored`); } });

  const filteredResponses = useMemo(() => responses.filter((item) => (roleFilter === "All roles" || item.respondent_role === roleFilter) && (adoptionFilter === "All levels" || (adoptionFilter === "High adoption" ? item.adoption_level >= 4 : adoptionFilter === "Moderate" ? item.adoption_level === 3 : item.adoption_level <= 2))), [responses, roleFilter, adoptionFilter]);
  const metrics = useMemo(() => ({ adoption: average(filteredResponses.map((item) => item.adoption_level)), threat: average(filteredResponses.flatMap((item) => item.perceived_threats.map(() => 0)).length ? filteredResponses.map((item) => item.perceived_threats.length / 5 * 5) : []), km: average(filteredResponses.flatMap((item) => [item.km_training, item.km_guidelines, item.km_support])) }), [filteredResponses]);
  const adoptionByRole = useMemo(() => ["Educator", "Student", "Administrator"].map((role) => { const group = filteredResponses.filter((item) => item.respondent_role === role); return { role: role === "Administrator" ? "Admin" : `${role}s`, adoption: Math.round(average(group.map((item) => item.adoption_level)) * 20), threat: Number(average(group.map((item) => item.perceived_threats.length / 5 * 5)).toFixed(1)) }; }), [filteredResponses]);
  const threatsData = useMemo(() => threatOptions.map((threat) => ({ name: threat.replace("Cognitive over-reliance", "Cognitive reliance"), value: filteredResponses.filter((item) => item.perceived_threats.includes(threat)).length })), [filteredResponses]);
  const kmData = useMemo(() => [{ subject: "Training", value: average(filteredResponses.map((item) => item.km_training)) }, { subject: "Ethics", value: average(filteredResponses.map((item) => item.km_guidelines)) }, { subject: "Support", value: average(filteredResponses.map((item) => item.km_support)) }, { subject: "Access", value: average(filteredResponses.map((item) => item.sustainability_access)) }, { subject: "Inclusion", value: average(filteredResponses.map((item) => item.sustainability_inclusion)) }].map((item) => ({ ...item, value: Number(item.value.toFixed(1)), fullMark: 5 })), [filteredResponses]);
  const socialData = useMemo(() => [{ name: "Access", score: average(filteredResponses.map((item) => item.sustainability_access)) }, { name: "Inclusion", score: average(filteredResponses.map((item) => item.sustainability_inclusion)) }, { name: "Affordability", score: average(filteredResponses.map((item) => item.sustainability_affordability)) }].map((item) => ({ ...item, score: Number(item.score.toFixed(1)) })), [filteredResponses]);
  const benefitLeaders = useMemo(() => benefitOptions.map((name) => ({ name, count: filteredResponses.filter((item) => item.benefits.includes(name)).length })).sort((a, b) => b.count - a.count).slice(0, 3), [filteredResponses]);

  const exportSummary = () => { const summary = `EduSustain AI — Research summary\nGenerated from ${filteredResponses.length} responses\nAverage adoption: ${formatPercent(metrics.adoption)}\nPerceived threat index: ${metrics.threat.toFixed(1)} / 5\nKnowledge management readiness: ${formatPercent(metrics.km)}\n\nTop benefits:\n${benefitLeaders.map((item) => `- ${item.name}: ${item.count} mentions`).join("\n")}`; const url = URL.createObjectURL(new Blob([summary], { type: "text/plain" })); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "edusustain-research-summary.txt"; anchor.click(); URL.revokeObjectURL(url); toast.success("Summary downloaded"); };
  const downloadPdf = async () => { try { const params = new URLSearchParams({ role: roleFilter, adoption_level: adoptionFilter }); const blob = await apiGetBlob(`/research/report.pdf?${params.toString()}`); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "edusustain-executive-summary.pdf"; anchor.click(); URL.revokeObjectURL(url); toast.success("Executive summary downloaded"); } catch { toast.error("The PDF could not be generated", { description: "Please try again after the research sample loads." }); } };
  const pageTitle = view === "overview" ? "A clearer view of AI readiness in education" : view === "survey" ? "Capture the human context behind the data" : "Turn findings into responsible action";
  const pageCopy = view === "overview" ? "Explore how adoption, perceived threats, and knowledge management move together across your research sample." : view === "survey" ? "Collect grounded perspectives from the people who teach, learn, and steward educational systems." : "Use the evidence to guide a practical pilot that protects trust, access, and inclusion.";

  return <div className="min-h-svh bg-[#F4F7F5] text-[#112211]" data-testid="research-dashboard"><header className="sticky top-0 z-50 border-b border-[#D4E0D7] bg-white/90 backdrop-blur-xl" data-testid="dashboard-header"><div className="mx-auto flex max-w-[1440px] items-center gap-4 px-4 py-3 sm:px-6 lg:px-8"><button className="flex min-w-0 items-center gap-3 text-left" onClick={() => setView("overview")} data-testid="brand-home-button"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#064E3B] text-[#A7F3D0] shadow-[0_4px_14px_rgba(6,78,59,0.18)]"><Leaf size={20} /></span><span className="hidden min-w-0 sm:block"><strong className="block truncate font-heading text-sm font-bold tracking-tight text-[#064E3B]" data-testid="brand-name">EduSustain AI</strong><small className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#82958A]" data-testid="brand-badge">Research lab · 2026</small></span></button><nav className="ml-auto flex items-center gap-1 rounded-xl bg-[#F4F7F5] p-1" data-testid="dashboard-navigation">{([["overview", "Overview"], ["survey", "Survey tool"], ["insights", "Deep insights"]] as [View, string][]).map(([item, label]) => <button key={item} onClick={() => setView(item)} className={`nav-tab ${view === item ? "nav-tab-active" : ""}`} data-testid={`nav-tab-${item}`}>{label}</button>)}</nav></div></header><main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 sm:py-10 lg:px-8"><div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between" data-testid="page-introduction"><div><div className="mb-3 flex items-center gap-2"><span className="status-dot" data-testid="live-sample-dot" /><span className="eyebrow text-[#047857]" data-testid="live-sample-label">Live research sample · {responses.length || "…"} responses</span></div><h1 className="max-w-3xl font-heading text-3xl font-bold leading-tight tracking-tight text-[#064E3B] sm:text-4xl lg:text-[3.25rem]" data-testid="page-title">{pageTitle}</h1><p className="mt-3 max-w-2xl text-base leading-relaxed text-[#526B5D]" data-testid="page-description">{pageCopy}</p></div><div className="flex flex-wrap items-center gap-2" data-testid="dashboard-actions"><Button variant="outline" size="sm" onClick={exportSummary} className="border-[#D4E0D7] bg-white text-[#064E3B] hover:bg-[#EAEFEA]" data-testid="export-summary-btn"><Download size={14} />Export summary</Button><Button variant="outline" size="sm" onClick={downloadPdf} className="border-[#B7DACA] bg-[#ECFDF5] text-[#064E3B] hover:bg-[#D9F5E8]" data-testid="download-pdf-btn"><FileText size={14} />Download PDF</Button><Button variant="ghost" size="sm" onClick={() => resetMutation.mutate()} disabled={resetMutation.isPending} className="text-[#61766A]" data-testid="reset-sample-data-btn"><RotateCcw size={14} />Reset sample</Button><span className="rounded-full border border-[#D4E0D7] bg-white px-3 py-1.5 text-xs font-semibold text-[#526B5D]" data-testid="sample-status-pill"><Sparkles size={13} className="mr-1.5 inline text-[#10B981]" />{roleFilter === "All roles" ? "All stakeholders" : roleFilter}</span></div></div>{view === "overview" && <><div className="mb-7 flex flex-col gap-4 rounded-2xl border border-[#D4E0D7] bg-white/70 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4" data-testid="dashboard-filter-bar"><div className="flex flex-wrap items-center gap-2"><span className="mr-1 text-xs font-semibold uppercase tracking-[0.13em] text-[#82958A]" data-testid="filter-label">Compare</span>{roleOptions.map((option) => <button key={option.value} onClick={() => setRoleFilter(option.value)} className={`filter-pill ${roleFilter === option.value ? "filter-pill-active" : ""}`} data-testid={option.value === "All roles" ? "filter-role-all" : `filter-role-${option.value.toLowerCase()}s`}>{option.label}</button>)}</div><div className="flex items-center gap-2"><label htmlFor="adoption-filter" className="text-xs font-semibold text-[#82958A]" data-testid="adoption-filter-label">Adoption</label><select id="adoption-filter" value={adoptionFilter} onChange={(event) => setAdoptionFilter(event.target.value as AdoptionFilter)} className="filter-select" data-testid="filter-adoption-level"><option>All levels</option><option>High adoption</option><option>Moderate</option><option>Low / hesitant</option></select><button onClick={() => { setRoleFilter("All roles"); setAdoptionFilter("All levels"); }} className="grid size-8 place-items-center rounded-lg text-[#61766A] hover:bg-[#EAEFEA]" aria-label="Reset filters" data-testid="reset-filters-button"><X size={15} /></button></div></div><div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" data-testid="kpi-metrics-row"><MetricCard label="Total survey sample" value={filteredResponses.length.toString()} detail="Cross-sectional responses in view" icon={<Users size={18} />} accent="metric-icon-emerald" testId="kpi-total-responses" /><MetricCard label="Avg. AI adoption" value={formatPercent(metrics.adoption)} detail="Daily workflow integration signal" icon={<Sparkles size={18} />} accent="metric-icon-teal" testId="kpi-avg-adoption" /><MetricCard label="Perceived threat index" value={`${metrics.threat.toFixed(1)} / 5`} detail="Concerns need visible governance" icon={<ShieldAlert size={18} />} accent="metric-icon-rose" testId="kpi-threat-level" /><MetricCard label="KM readiness" value={formatPercent(metrics.km)} detail="Training, ethics, and support" icon={<BookOpenCheck size={18} />} accent="metric-icon-amber" testId="kpi-km-readiness" /></div>{isLoading ? <div className="paper-card flex h-72 items-center justify-center text-sm text-[#61766A]" data-testid="analytics-loading-state">Loading research sample…</div> : isError ? <div className="paper-card flex h-72 items-center justify-center text-sm text-[#A33A50]" data-testid="analytics-error-state">The research sample is temporarily unavailable. The dashboard shell is ready when the connection returns.</div> : !filteredResponses.length ? <EmptyState message="No responses match these filters. Try resetting the comparison." /> : <div className="grid gap-4 xl:grid-cols-2"><ChartShell title="Adoption and perceived threat by role" eyebrow="Role comparison" testId="chart-adoption-threat-role"><ResponsiveContainer width="100%" height={285}><BarChart data={adoptionByRole} barGap={8} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}><CartesianGrid stroke="#E2EBE5" vertical={false} /><XAxis dataKey="role" tick={{ fill: "#61766A", fontSize: 12 }} axisLine={false} tickLine={false} /><YAxis yAxisId="left" domain={[0, 100]} tick={{ fill: "#82958A", fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis yAxisId="right" orientation="right" domain={[0, 5]} tick={{ fill: "#82958A", fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip /><Bar yAxisId="left" dataKey="adoption" name="Adoption %" fill="#064E3B" radius={[5, 5, 0, 0]} /><Bar yAxisId="right" dataKey="threat" name="Threat score" fill="#F43F5E" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer><div className="mt-3 flex flex-wrap gap-4 text-xs text-[#61766A]" data-testid="chart-adoption-threat-legend"><span><i className="legend-dot bg-[#064E3B]" />Adoption %</span><span><i className="legend-dot bg-[#F43F5E]" />Threat score / 5</span></div></ChartShell><ChartShell title="What people are most concerned about" eyebrow="Perceived threats" testId="chart-perceived-threats"><ResponsiveContainer width="100%" height={285}><BarChart data={threatsData} layout="vertical" margin={{ top: 4, right: 8, left: 44, bottom: 0 }}><CartesianGrid stroke="#E2EBE5" horizontal={false} /><XAxis type="number" hide /><YAxis type="category" dataKey="name" width={118} tick={{ fill: "#61766A", fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="value" name="Mentions" fill="#0D9488" radius={[0, 5, 5, 0]} barSize={18} /></BarChart></ResponsiveContainer><p className="mt-3 text-xs text-[#82958A]" data-testid="chart-perceived-threats-note">Counts update with role and adoption filters.</p></ChartShell><ChartShell title="Knowledge management maturity" eyebrow="Institutional enablers" testId="chart-km-practices"><ResponsiveContainer width="100%" height={285}><RadarChart data={kmData} cx="50%" cy="52%" outerRadius="68%"><PolarGrid stroke="#D4E0D7" /><PolarAngleAxis dataKey="subject" tick={{ fill: "#61766A", fontSize: 11 }} /><Radar name="Readiness" dataKey="value" stroke="#064E3B" fill="#6EE7B7" fillOpacity={0.42} strokeWidth={2} /><Tooltip /></RadarChart></ResponsiveContainer><div className="mt-3 flex items-center justify-between text-xs text-[#82958A]" data-testid="chart-km-practices-note"><span>Average score across five dimensions</span><strong className="text-[#064E3B]">{metrics.km.toFixed(1)} / 5</strong></div></ChartShell><ChartShell title="Social sustainability signal" eyebrow="Equity & inclusion" testId="chart-social-sustainability"><ResponsiveContainer width="100%" height={285}><AreaChart data={socialData} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}><defs><linearGradient id="socialFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10B981" stopOpacity={0.32} /><stop offset="100%" stopColor="#10B981" stopOpacity={0.02} /></linearGradient></defs><CartesianGrid stroke="#E2EBE5" vertical={false} /><XAxis dataKey="name" tick={{ fill: "#61766A", fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis domain={[0, 5]} tick={{ fill: "#82958A", fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip /><Area type="monotone" dataKey="score" name="Score / 5" stroke="#059669" fill="url(#socialFill)" strokeWidth={3} /></AreaChart></ResponsiveContainer><p className="mt-3 text-xs text-[#82958A]" data-testid="chart-social-sustainability-note">Higher scores indicate stronger perceived social value.</p></ChartShell></div>}<InstitutionComparePanel responses={responses} /></>}{view === "survey" && <SurveyForm onSuccess={() => {}} />}{view === "insights" && <Insights responses={filteredResponses} metrics={metrics} onSurvey={() => setView("survey")} />}</main><footer className="mx-auto flex max-w-[1440px] flex-col gap-2 border-t border-[#D4E0D7] px-4 py-6 text-xs text-[#82958A] sm:flex-row sm:items-center sm:justify-between sm:px-8" data-testid="dashboard-footer"><span data-testid="footer-copy">EduSustain AI · A prototype for responsible educational innovation</span><span data-testid="footer-method">Sample-backed research dashboard · No sign-in required</span></footer></div>;
}

function Insights({ responses, metrics, onSurvey }: { responses: ResearchResponse[]; metrics: { adoption: number; threat: number; km: number }; onSurvey: () => void }) {
  const hasData = responses.length > 0;
  return <div className="space-y-6" data-testid="insights-page"><section className="relative overflow-hidden rounded-3xl bg-[#064E3B] p-6 text-white sm:p-9" data-testid="insights-hero"><div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full border-[36px] border-[#10B981]/15" /><div className="relative max-w-3xl"><p className="eyebrow text-[#A7F3D0]" data-testid="insights-hero-eyebrow">Strategic interpretation</p><h2 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-4xl" data-testid="insights-hero-title">The sustainable adoption equation</h2><p className="mt-4 max-w-2xl text-base leading-relaxed text-[#D5EEE0]" data-testid="insights-hero-copy">Threat perception does not have to stop innovation. With the right knowledge management, fear becomes a design input: people know what is safe, supported, and fair.</p><div className="mt-7 flex flex-wrap items-center gap-3 text-sm font-semibold" data-testid="insights-equation"><span className="rounded-full bg-white/10 px-3 py-2">Threat perception</span><ChevronRight size={16} className="text-[#A7F3D0]" /><span className="rounded-full bg-[#10B981]/25 px-3 py-2">Knowledge management</span><ChevronRight size={16} className="text-[#A7F3D0]" /><span className="rounded-full bg-white/10 px-3 py-2">Sustainable adoption</span></div></div></section><div className="grid gap-4 lg:grid-cols-3"><InsightCard index="01" title="Make policy visible" copy="High adoption is only sustainable when ethical guidance is easy to find. Publish a living AI playbook with approved tools, privacy boundaries, and assessment examples." accent="emerald" testId="insight-policy" /><InsightCard index="02" title="Fund the access layer" copy="Accessibility gains disappear when learners cannot reach the same tools. Pair every pilot with device, licensing, and assistive-technology support." accent="teal" testId="insight-access" /><InsightCard index="03" title="Keep people in the loop" copy="Training should focus on judgement, not just prompts. Build faculty and student feedback into a quarterly social sustainability review." accent="amber" testId="insight-people" /></div><section className="paper-card p-6 sm:p-8" data-testid="pilot-framework-accordion"><div className="flex flex-col gap-4 border-b border-[#E2EBE5] pb-6 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow" data-testid="pilot-eyebrow">Small-scale pilot framework</p><h3 className="mt-2 font-heading text-2xl font-bold tracking-tight text-[#0F291E]" data-testid="pilot-title">A five-stage path from audit to learning</h3></div><Button onClick={onSurvey} variant="outline" className="w-fit border-[#CFE0D4] text-[#064E3B]" data-testid="pilot-start-survey-button">Add a field response <ArrowUpRight size={15} /></Button></div><div className="mt-6 grid gap-3 md:grid-cols-5">{[["01", "Audit", "Map current tools, threats, and confidence."], ["02", "Open knowledge", "Launch a shared prompt and policy library."], ["03", "Co-design", "Build assessment rubrics with faculty."], ["04", "Equity sandbox", "Remove licensing and access barriers."], ["05", "Review", "Run a quarterly social impact audit."]].map(([step, title, copy]) => <div key={step} className="pilot-step" data-testid={`pilot-stage-${step}`}><span className="grid size-8 place-items-center rounded-lg bg-[#EAEFEA] text-xs font-bold text-[#064E3B]">{step}</span><h4 className="mt-4 font-heading font-bold text-[#163B2A]">{title}</h4><p className="mt-2 text-xs leading-relaxed text-[#71857A]">{copy}</p></div>)}</div></section><PilotTracker /><section className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]"><div className="paper-card p-6" data-testid="viva-defense-summary"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-[#EAEFEA] text-[#064E3B]"><FileText size={18} /></span><div><p className="eyebrow" data-testid="viva-eyebrow">Viva-ready talking points</p><h3 className="mt-1 font-heading text-lg font-bold text-[#163B2A]" data-testid="viva-title">Explain the prototype in three signals</h3></div></div><div className="mt-6 grid gap-3 sm:grid-cols-3">{[["Adoption", formatPercent(metrics.adoption), "Usage is growing"], ["Threat", `${metrics.threat.toFixed(1)} / 5`, "Governance is needed"], ["KM", formatPercent(metrics.km), "Readiness is the lever"]].map(([label, value, copy]) => <div className="rounded-xl bg-[#F4F7F5] p-4" key={label} data-testid={`viva-metric-${label.toLowerCase()}`}><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#82958A]">{label}</p><p className="mt-2 font-heading text-2xl font-bold text-[#064E3B]">{value}</p><p className="mt-1 text-xs text-[#71857A]">{copy}</p></div>)}</div></div><div className="paper-card bg-[#FFFDF7] p-6" data-testid="insights-method-card"><p className="eyebrow text-[#A16207]" data-testid="method-eyebrow">Method note</p><h3 className="mt-2 font-heading text-lg font-bold text-[#49351C]" data-testid="method-title">Use this as directional evidence</h3><p className="mt-3 text-sm leading-relaxed text-[#765C35]" data-testid="method-copy">The prototype demonstrates the research instrument and decision logic. Validate with a broader sample before making institutional policy.</p><p className="mt-5 text-xs font-semibold text-[#A16207]" data-testid="method-count">{hasData ? `${responses.length} responses currently in view` : "No responses in view"}</p></div></section></div>;
}

function InsightCard({ index, title, copy, accent, testId }: { index: string; title: string; copy: string; accent: string; testId: string }) {
  return <motion.article whileHover={{ y: -3 }} className="paper-card p-6" data-testid={testId}><div className={`insight-number insight-${accent}`} data-testid={`${testId}-number`}>{index}</div><h3 className="mt-5 font-heading text-lg font-bold text-[#163B2A]" data-testid={`${testId}-title`}>{title}</h3><p className="mt-3 text-sm leading-relaxed text-[#61766A]" data-testid={`${testId}-copy`}>{copy}</p></motion.article>;
}