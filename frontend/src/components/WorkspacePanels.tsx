import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, ClipboardCheck, Database, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api";
import type { InstitutionSnapshot, InstitutionSnapshotCreate, PilotTask, PilotTaskUpdate, ResearchResponse } from "@/types/research";

const INSTITUTIONS = ["Public University", "Private College", "Community College", "Research Institute"];

function mean(values: number[]) {
  return values.length ? values.reduce((total, value) => total + value, 0) / values.length : 0;
}

export function InstitutionComparePanel({ responses }: { responses: ResearchResponse[] }) {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<string[]>(INSTITUTIONS);
  const [name, setName] = useState("");
  const { data: snapshots = [] } = useQuery({ queryKey: ["institution-snapshots"], queryFn: () => apiGet<InstitutionSnapshot[]>("/research/snapshots") });
  const saveMutation = useMutation({
    mutationFn: (payload: InstitutionSnapshotCreate) => apiPost<InstitutionSnapshot>("/research/snapshots", payload),
    onSuccess: (snapshot) => {
      queryClient.invalidateQueries({ queryKey: ["institution-snapshots"] });
      setName("");
      toast.success(`Saved “${snapshot.name}” comparison`);
    },
    onError: () => toast.error("Add a name and choose at least two institutions"),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiDelete<void>(`/research/snapshots/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["institution-snapshots"] }),
  });
  const rows = useMemo(() => selected.map((institution) => {
    const group = responses.filter((item) => item.institution_type === institution);
    return { institution, responses: group.length, adoption: mean(group.map((item) => item.adoption_level)), km: mean(group.flatMap((item) => [item.km_training, item.km_guidelines, item.km_support])) };
  }), [responses, selected]);
  const toggleInstitution = (institution: string) => setSelected((current) => current.includes(institution) ? current.filter((item) => item !== institution) : [...current, institution]);
  const saveSnapshot = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || selected.length < 2) {
      toast.error("Name this comparison and choose at least two institutions");
      return;
    }
    saveMutation.mutate({ name: name.trim(), institutions: selected });
  };

  return <section className="paper-card mt-4 p-5 sm:p-6" data-testid="institution-compare-panel"><div className="flex flex-col gap-4 border-b border-[#E2EBE5] pb-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow" data-testid="institution-compare-eyebrow">Workspace · institution compare</p><h3 className="mt-1 font-heading text-xl font-bold tracking-tight text-[#163B2A]" data-testid="institution-compare-title">Compare context, not just averages</h3><p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#61766A]" data-testid="institution-compare-copy">Select two or more institution types to explain where adoption is being supported — or where the readiness gap is widening.</p></div><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#EAEFEA] text-[#064E3B]" data-testid="institution-compare-icon"><Database size={18} /></span></div><div className="mt-5 flex flex-wrap gap-2" data-testid="institution-selector">{INSTITUTIONS.map((institution) => <button type="button" key={institution} onClick={() => toggleInstitution(institution)} className={`filter-pill ${selected.includes(institution) ? "filter-pill-active" : ""}`} data-testid={`institution-option-${institution.toLowerCase().replaceAll(" ", "-")}`}>{selected.includes(institution) && <Check size={13} />}{institution}</button>)}</div><div className="mt-5 overflow-x-auto rounded-xl border border-[#E2EBE5]"><table className="w-full min-w-[620px] text-left text-sm" data-testid="institution-compare-table"><thead className="bg-[#F4F7F5] text-xs uppercase tracking-[0.12em] text-[#82958A]"><tr><th className="px-4 py-3">Institution</th><th className="px-4 py-3">Responses</th><th className="px-4 py-3">Adoption</th><th className="px-4 py-3">KM readiness</th></tr></thead><tbody>{rows.map((row) => <tr key={row.institution} className="border-t border-[#E2EBE5]" data-testid={`institution-row-${row.institution.toLowerCase().replaceAll(" ", "-")}`}><td className="px-4 py-3 font-semibold text-[#334E41]">{row.institution}</td><td className="px-4 py-3 text-[#61766A]">{row.responses}</td><td className="px-4 py-3 text-[#064E3B]"><span className="font-semibold">{Math.round(row.adoption / 5 * 100)}%</span><span className="metric-bar"><i style={{ width: `${row.adoption / 5 * 100}%` }} /></span></td><td className="px-4 py-3 text-[#064E3B]"><span className="font-semibold">{Math.round(row.km / 5 * 100)}%</span><span className="metric-bar"><i className="metric-bar-sage" style={{ width: `${row.km / 5 * 100}%` }} /></span></td></tr>)}</tbody></table></div><form onSubmit={saveSnapshot} className="mt-5 flex flex-col gap-3 sm:flex-row" data-testid="snapshot-save-form"><input className="field-control flex-1" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name this comparison, e.g. Access gap review" data-testid="snapshot-name-input" /><Button type="submit" disabled={saveMutation.isPending} className="bg-[#064E3B] text-white hover:bg-[#022C22]" data-testid="snapshot-save-button"><Save size={15} />{saveMutation.isPending ? "Saving…" : "Save snapshot"}</Button></form>{snapshots.length > 0 && <div className="mt-5 rounded-xl bg-[#F8FBF9] p-4" data-testid="saved-snapshots"><p className="eyebrow" data-testid="saved-snapshots-label">Saved comparisons</p><div className="mt-3 flex flex-wrap gap-2">{snapshots.map((snapshot) => <div key={snapshot.id} className="flex items-center gap-1 rounded-full border border-[#D4E0D7] bg-white pl-3 text-xs font-semibold text-[#526B5D]" data-testid={`saved-snapshot-${snapshot.id}`}><button type="button" onClick={() => { setSelected(snapshot.institutions); setName(snapshot.name); }} className="py-1.5" data-testid={`load-snapshot-${snapshot.id}`}>{snapshot.name}</button><button type="button" onClick={() => deleteMutation.mutate(snapshot.id)} className="grid size-7 place-items-center rounded-full text-[#82958A] hover:bg-[#FFF1F2] hover:text-[#E11D48]" aria-label={`Delete ${snapshot.name}`} data-testid={`delete-snapshot-${snapshot.id}`}><Trash2 size={13} /></button></div>)}</div></div>}</section>;
}

export function PilotTracker() {
  const queryClient = useQueryClient();
  const { data: tasks = [], isLoading } = useQuery({ queryKey: ["pilot-tasks"], queryFn: () => apiGet<PilotTask[]>("/research/pilot-tasks") });
  const mutation = useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) => apiPatch<PilotTask>(`/research/pilot-tasks/${id}`, { completed } satisfies PilotTaskUpdate),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["pilot-tasks"] }),
  });
  const completed = tasks.filter((task) => task.completed).length;
  return <section className="paper-card p-6 sm:p-8" data-testid="pilot-tracker"><div className="flex flex-col gap-3 border-b border-[#E2EBE5] pb-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow" data-testid="pilot-tracker-eyebrow">Shared workspace · pilot tracker</p><h3 className="mt-1 font-heading text-xl font-bold tracking-tight text-[#163B2A]" data-testid="pilot-tracker-title">Move the recommendation into action</h3><p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#61766A]" data-testid="pilot-tracker-copy">Check off each stage as your responsible-AI pilot develops. Progress is shared in this no-login project workspace.</p></div><div className="rounded-full bg-[#EAEFEA] px-3 py-1.5 text-xs font-bold text-[#064E3B]" data-testid="pilot-tracker-progress">{completed} / {tasks.length || 5} complete</div></div>{isLoading ? <p className="py-8 text-sm text-[#61766A]" data-testid="pilot-tracker-loading">Loading pilot stages…</p> : <div className="mt-5 space-y-3">{tasks.map((task) => <button type="button" key={task.id} onClick={() => mutation.mutate({ id: task.id, completed: !task.completed })} className={`pilot-task ${task.completed ? "pilot-task-complete" : ""}`} data-testid={`pilot-task-${task.stage}`}><span className="pilot-task-check">{task.completed && <Check size={15} />}</span><span className="min-w-0 text-left"><strong className="block text-sm font-bold text-[#163B2A]">{task.stage} · {task.title}</strong><small className="mt-1 block text-xs leading-relaxed text-[#71857A]">{task.description}</small></span><ClipboardCheck className="ml-auto shrink-0 text-[#9AB1A3]" size={17} /></button>)}</div>}</section>;
}