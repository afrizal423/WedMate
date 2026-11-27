import { useState } from 'react';
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { LoadingState } from '@/components/common/LoadingState';
import { ErrorState } from '@/components/common/ErrorState';
import { EmptyState } from '@/components/common/EmptyState';
import { useWorkspaceData } from '@/hooks/useWorkspaceData';
import { useAppStore } from '@/store/app.store';
import { removeTask, upsertTask } from '@/services/firebase/firestore.service';
import { formatDateShort } from '@/utils/format';
import type { TaskPriority, WeddingTask } from '@/types';

type TaskFilter = 'all' | 'pending' | 'completed' | 'overdue';

export function TasksPage() {
  const user = useAppStore((s) => s.user);
  const { workspace, isDemo, tasks, loading, error, reload, setLocalTasks } =
    useWorkspaceData();

  const [filter, setFilter] = useState<TaskFilter>('all');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('2027-01-15');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [assignedName, setAssignedName] = useState('');

  if (loading) return <LoadingState message="Loading wedding tasks..." />;
  if (error) return <ErrorState message={error} />;

  const todayIso = new Date().toISOString().slice(0, 10);

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'completed') return t.status === 'completed';
    if (filter === 'pending') return t.status !== 'completed';
    if (filter === 'overdue') return t.status !== 'completed' && t.dueDate < todayIso;
    return true;
  });

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTask: WeddingTask = {
      id: `task-${Date.now()}`,
      workspaceId: workspace.id,
      title: title.trim(),
      dueDate,
      status: 'pending',
      priority,
      assignedName: assignedName.trim() || user?.displayName || 'Couple',
      updatedAt: new Date().toISOString(),
      updatedBy: user?.uid ?? 'demo-user',
    };

    if (isDemo) {
      setLocalTasks((prev) => [newTask, ...prev]);
    } else {
      await upsertTask(newTask);
      await reload();
    }
    setTitle('');
    setAssignedName('');
  };

  const handleToggleComplete = async (task: WeddingTask) => {
    const nextStatus: WeddingTask['status'] =
      task.status === 'completed' ? 'pending' : 'completed';
    const updated: WeddingTask = {
      ...task,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
      updatedBy: user?.uid ?? 'demo-user',
    };

    if (isDemo) {
      setLocalTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    } else {
      await upsertTask(updated);
      await reload();
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (isDemo) {
      setLocalTasks((prev) => prev.filter((t) => t.id !== id));
    } else {
      await removeTask(workspace.id, id);
      await reload();
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Task Management"
        subtitle="Track shared wedding milestones, due dates, and partner assignments."
      />

      <section className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5">
        <form onSubmit={handleAddTask} className="grid gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-5">
            <label htmlFor="task-title" className="block text-xs font-semibold text-[#6B6257]">
              Task Title
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Confirm photographer timeline"
              className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="task-due" className="block text-xs font-semibold text-[#6B6257]">
              Due Date
            </label>
            <input
              id="task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-2.5 py-2 text-sm text-[#38332E]"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="task-priority" className="block text-xs font-semibold text-[#6B6257]">
              Priority
            </label>
            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-2.5 py-2 text-sm text-[#38332E]"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="task-assignee" className="block text-xs font-semibold text-[#6B6257]">
              Assigned To
            </label>
            <input
              id="task-assignee"
              type="text"
              value={assignedName}
              onChange={(e) => setAssignedName(e.target.value)}
              placeholder="Partner"
              className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
            />
          </div>
          <div className="sm:col-span-1">
            <button
              type="submit"
              aria-label="Add task"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#493E33] px-3 text-[#FFFDF9] hover:bg-[#38332E]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </section>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Task filters">
        {(['all', 'pending', 'completed', 'overdue'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={filter === tab}
            onClick={() => setFilter(tab)}
            className={`min-h-[40px] rounded-lg border px-4 py-1.5 text-xs font-semibold capitalize transition-colors ${
              filter === tab
                ? 'border-[#493E33] bg-[#493E33] text-[#FFFDF9]'
                : 'border-[#E9E1D5] bg-[#FFFDF9] text-[#38332E] hover:bg-[#F8F5EF]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filteredTasks.length === 0 ? (
        <EmptyState
          title="No tasks match this filter"
          description="Add a task above or switch to another filter."
        />
      ) : (
        <ul className="space-y-2.5">
          {filteredTasks.map((task) => {
            const isOverdue = task.status !== 'completed' && task.dueDate < todayIso;
            return (
              <li
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] px-4 py-3.5"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    aria-label={
                      task.status === 'completed'
                        ? `Mark ${task.title} pending`
                        : `Mark ${task.title} completed`
                    }
                    onClick={() => handleToggleComplete(task)}
                    className="mt-0.5 text-[#493E33]"
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="h-5 w-5 text-[#46664C]" aria-hidden="true" />
                    ) : (
                      <Circle className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        task.status === 'completed'
                          ? 'line-through text-[#6B6257]'
                          : 'text-[#38332E]'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-[#6B6257]">
                      Due {formatDateShort(task.dueDate)}
                      {task.assignedName ? ` · ${task.assignedName}` : ''}
                      {isOverdue ? ' · Overdue' : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded border border-[#E9E1D5] bg-[#F8F5EF] px-2 py-0.5 text-[11px] font-semibold uppercase text-[#493E33]">
                    {task.priority}
                  </span>
                  <button
                    type="button"
                    aria-label={`Delete ${task.title}`}
                    onClick={() => handleDeleteTask(task.id)}
                    className="inline-flex items-center rounded border border-[#E9E1D5] p-1.5 text-[#9B433D]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
