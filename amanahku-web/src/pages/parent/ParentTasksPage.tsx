import { Calendar, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ParentShell } from '@/components/layout/ParentShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppData } from '@/lib/data/DataContext';
import type { Task, TaskInstance, TaskStatus } from '@/lib/data/types';
import { todayIsoDate } from '@/lib/utils';

export function ParentTasksPage() {
  const { state, children, createTask, updateTask, deleteTask, updateTaskInstance, deleteTaskInstance } = useAppData();
  const today = todayIsoDate();
  const [historyDateFilter, setHistoryDateFilter] = useState<string>('all');
  const todayInstances = state.taskInstances.filter((ti) => ti.date === today);
  const historyInstances = state.taskInstances.filter((ti) => ti.date < today);

  const historyDates = useMemo(
    () => Array.from(new Set(historyInstances.map((ti) => ti.date))).sort((a, b) => b.localeCompare(a)),
    [historyInstances],
  );

  const historyGrouped = useMemo(() => {
    const filtered =
      historyDateFilter === 'all'
        ? historyInstances
        : historyInstances.filter((ti) => ti.date === historyDateFilter);
    const map = new Map<string, TaskInstance[]>();
    for (const ti of filtered) {
      const list = map.get(ti.date) ?? [];
      list.push(ti);
      map.set(ti.date, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [historyInstances, historyDateFilter]);
  const [title, setTitle] = useState('');
  const [points, setPoints] = useState(10);
  const [requiresApproval, setRequiresApproval] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>(children.map((c) => c.id));

  // Edit Master Task Modal
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPoints, setEditPoints] = useState(10);
  const [editRequiresApproval, setEditRequiresApproval] = useState(true);
  const [editMemberIds, setEditMemberIds] = useState<string[]>([]);

  // Edit Task Instance Modal (task yang sudah dikerjakan)
  const [editingInst, setEditingInst] = useState<TaskInstance | null>(null);
  const [instStatus, setInstStatus] = useState<TaskStatus>('approved');
  const [instPoints, setInstPoints] = useState(10);

  const toggleMember = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleEditMember = (id: string) => {
    setEditMemberIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || selectedIds.length === 0) return;
    createTask(title.trim(), Number(points) || 5, requiresApproval, selectedIds);
    setTitle('');
  };

  const openEditTask = (t: Task) => {
    setEditingTask(t);
    setEditTitle(t.title);
    setEditPoints(t.points);
    setEditRequiresApproval(t.requiresApproval);
    setEditMemberIds(t.memberIds);
  };

  const submitEditTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim() || editMemberIds.length === 0) return;
    updateTask(editingTask.id, {
      title: editTitle,
      points: editPoints,
      requiresApproval: editRequiresApproval,
      memberIds: editMemberIds,
    });
    setEditingTask(null);
  };

  const openEditInst = (ti: TaskInstance) => {
    setEditingInst(ti);
    setInstStatus(ti.status);
    setInstPoints(ti.points);
  };

  const submitEditInst = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInst) return;
    updateTaskInstance(editingInst.id, { status: instStatus, points: instPoints });
    setEditingInst(null);
  };

  return (
    <ParentShell title="Kelola Task" subtitle="Buat, edit, dan hapus task harian maupun riwayat task yang sudah dikerjakan">
      <div className="space-y-5">
        <div className="grid gap-5 lg:grid-cols-12">
          <form onSubmit={handleSubmit} className="bento-card space-y-4 p-5 lg:col-span-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Tambah Task Baru</h2>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Judul Task</label>
              <Input placeholder="Contoh: Menyiram tanaman sore" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Poin</label>
              <Input type="number" min={1} value={points} onChange={(e) => setPoints(Number(e.target.value))} required />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Untuk Anak</label>
              <div className="flex flex-wrap gap-2">
                {children.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleMember(c.id)}
                    className={`min-h-10 rounded-xl border px-3 text-xs font-medium transition ${
                      selectedIds.includes(c.id)
                        ? 'border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input type="checkbox" checked={requiresApproval} onChange={(e) => setRequiresApproval(e.target.checked)} />
              Perlu persetujuan ortu sebelum poin masuk
            </label>
            <Button type="submit" className="w-full">
              <Plus className="h-4 w-4" />
              Simpan Task
            </Button>
          </form>

          <div className="bento-card p-5 lg:col-span-7">
            <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">Daftar Task Aktif ({state.tasks.length})</h2>
            <div className="space-y-2.5">
              {state.tasks.map((t) => (
                <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{t.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.requiresApproval ? 'Verifikasi ortu' : 'Auto-approve'} ·{' '}
                      {t.memberIds.map((id) => state.members.find((m) => m.id === id)?.name).filter(Boolean).join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="emerald">+{t.points} poin</Badge>
                    <Button variant="ghost" size="icon" onClick={() => openEditTask(t)} title="Edit task">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-rose-600" onClick={() => deleteTask(t.id)} title="Hapus task">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Task Hari Ini & Riwayat Kemarin */}
        <div className="bento-card p-5">
          <div className="mb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Task Anak Hari Ini &amp; Riwayat
            </h2>
            <p className="text-xs text-slate-500">
              Task rutin otomatis diperbarui setiap hari ({today}). Task hari sebelumnya tersimpan di tab Riwayat.
            </p>
          </div>
          <Tabs defaultValue="today">
            <TabsList className="mb-3">
              <TabsTrigger value="today">Hari Ini ({todayInstances.length})</TabsTrigger>
              <TabsTrigger value="history">Riwayat Kemarin ({historyInstances.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="today" className="space-y-2.5">
              {todayInstances.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500 dark:bg-slate-800/40">
                  Belum ada task anak untuk hari ini.
                </p>
              ) : (
                todayInstances.map((ti) => (
                  <div key={ti.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{ti.taskTitle}</p>
                      <p className="text-xs text-slate-500">
                        {ti.memberName} · {ti.date} · +{ti.points} poin
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant={ti.status === 'approved' ? 'emerald' : ti.status === 'pending' ? 'amber' : ti.status === 'rejected' ? 'rose' : 'slate'}>
                        {ti.status}
                      </Badge>
                      <Button variant="ghost" size="icon" onClick={() => openEditInst(ti)} title="Edit status/poin">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-rose-600" onClick={() => deleteTaskInstance(ti.id)} title="Hapus catatan">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </TabsContent>

            <TabsContent value="history" className="space-y-3">
              {historyInstances.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500 dark:bg-slate-800/40">
                  Belum ada riwayat task dari hari-hari sebelumnya.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/40">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                      Pilih Tanggal Riwayat
                    </span>
                    <select
                      value={historyDateFilter}
                      onChange={(e) => setHistoryDateFilter(e.target.value)}
                      className="min-h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="all">Semua Tanggal ({historyDates.length} hari)</option>
                      {historyDates.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  {historyGrouped.map(([date, list]) => {
                    const doneCount = list.filter((ti) => ti.status === 'approved').length;
                    return (
                      <div key={date} className="space-y-2 rounded-2xl border border-slate-200/80 p-3.5 dark:border-slate-800">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 dark:border-slate-800">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{date}</p>
                          <Badge variant="emerald">{doneCount}/{list.length} selesai</Badge>
                        </div>
                        {list.map((ti) => (
                          <div key={ti.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/60 p-3 dark:border-slate-800">
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">{ti.taskTitle}</p>
                              <p className="text-xs text-slate-500">
                                {ti.memberName} · +{ti.points} poin
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Badge variant={ti.status === 'approved' ? 'emerald' : ti.status === 'pending' ? 'amber' : ti.status === 'rejected' ? 'rose' : 'slate'}>
                                {ti.status}
                              </Badge>
                              <Button variant="ghost" size="icon" onClick={() => openEditInst(ti)} title="Edit status/poin">
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="text-rose-600" onClick={() => deleteTaskInstance(ti.id)} title="Hapus catatan">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Modal Edit Master Task */}
      <Dialog open={Boolean(editingTask)} onOpenChange={(o) => !o && setEditingTask(null)}>
        <DialogContent>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogDescription>Perubahan juga diterapkan pada task hari ini yang belum selesai.</DialogDescription>
          <form onSubmit={submitEditTask} className="mt-4 space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Judul Task</label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Poin</label>
              <Input type="number" min={1} value={editPoints} onChange={(e) => setEditPoints(Number(e.target.value))} required />
            </div>
            <div className="flex flex-wrap gap-2">
              {children.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleEditMember(c.id)}
                  className={`min-h-9 rounded-xl border px-3 text-xs font-medium ${
                    editMemberIds.includes(c.id)
                      ? 'border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
                      : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input type="checkbox" checked={editRequiresApproval} onChange={(e) => setEditRequiresApproval(e.target.checked)} />
              Perlu persetujuan ortu sebelum poin masuk
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditingTask(null)}>Batal</Button>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Edit Task Dikerjakan */}
      <Dialog open={Boolean(editingInst)} onOpenChange={(o) => !o && setEditingInst(null)}>
        <DialogContent>
          <DialogTitle>Edit Status Task Anak</DialogTitle>
          <DialogDescription>{editingInst?.taskTitle} — {editingInst?.memberName}</DialogDescription>
          <form onSubmit={submitEditInst} className="mt-4 space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Status</label>
              <select
                value={instStatus}
                onChange={(e) => setInstStatus(e.target.value as TaskStatus)}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="todo">todo (Belum dikerjakan)</option>
                <option value="pending">pending (Menunggu verifikasi)</option>
                <option value="approved">approved (Disetujui)</option>
                <option value="rejected">rejected (Ditolak / Ulang)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Poin</label>
              <Input type="number" min={1} value={instPoints} onChange={(e) => setInstPoints(Number(e.target.value))} required />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditingInst(null)}>Batal</Button>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </ParentShell>
  );
}
