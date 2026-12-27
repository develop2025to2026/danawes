
import { useAsync } from '../../lib/useAsync'
import { adminApi } from '../../lib/api/admin'
import { Select } from '../../components/ui'
import { LoadingState, ErrorState, EmptyState } from '../../components/ui/PageState'
import { useState } from 'react'
import {
  ShieldCheck,
  History,
  Database,
  Clock3,
  User,
  FileText,
  ChevronDown,
  Filter,
  Activity,
} from 'lucide-react'
import { formatColombo } from '../../lib/billing'

export function AdminAudit() {
  const { data, loading, error, reload } = useAsync(() => adminApi.listAuditLogs(), [])
  const [entity, setEntity] = useState('all')

  if (loading && !data) return <LoadingState label="Loading audit logs…" />
  if (error) return <ErrorState message={error} onRetry={reload} />

  const rows = (data ?? []).filter((r) => entity === 'all' || r.entity === entity)
  const entities = [...new Set((data ?? []).map((r) => r.entity))]

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-8">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
              <ShieldCheck size={14} />
              Security & Activity Monitoring
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Audit Logs
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Monitor sensitive system changes including registrations, payments, submissions and profile updates.
              These records are written by database triggers, not by the browser.
            </p>
          </div>

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm">
            <History size={31} strokeWidth={1.5} />
          </div>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Activity size={21} />
            </div>
            <span className="text-xs font-semibold text-violet-600">Activity records</span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-900">{rows.length}</p>
          <p className="mt-1 text-sm text-slate-500">Entries matching the selected filter</p>
        </div>

        <div className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Database size={21} />
            </div>
            <span className="text-xs font-semibold text-indigo-600">Entity types</span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-900">{entities.length}</p>
          <p className="mt-1 text-sm text-slate-500">Different database entities recorded</p>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">System activity</h2>
            <p className="mt-1 text-sm text-slate-500">
              Review recorded changes and inspect their details.
            </p>
          </div>

          <div className="w-full sm:w-60">
            <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
              <Filter size={14} className="text-violet-600" />
              Filter by entity
            </label>

            <Select
              value={entity}
              onChange={(e) => setEntity(e.target.value)}
              className="w-full"
              aria-label="Filter by entity"
            >
              <option value="all">All entities</option>
              {entities.map((e) => (
                <option key={e} value={e}>{e}</option>
              ))}
            </Select>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <EmptyState
              title="No audit entries"
              description="Actions recorded in the database will appear here."
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50/80">
                    <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-5 py-4">Time (SL)</th>
                      <th className="px-5 py-4">Entity</th>
                      <th className="px-5 py-4">Action</th>
                      <th className="px-5 py-4">Actor</th>
                      <th className="px-5 py-4">Record</th>
                      <th className="px-5 py-4">Details</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {rows.map((r) => (
                      <tr key={r.id} className="align-top transition-colors hover:bg-violet-50/30">
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                          <span className="flex items-center gap-2">
                            <Clock3 size={13} className="shrink-0 text-violet-500" />
                            {formatColombo(r.created_at)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-2 rounded-lg border border-violet-100 bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-700">
                            <Database size={12} />
                            {r.entity}
                          </span>
                        </td>

                        <td className="px-5 py-4 font-semibold text-slate-800">
                          {r.action}
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                            <User size={13} className="text-slate-400" />
                            {r.actor ? r.actor.slice(0, 8) + '…' : 'system'}
                          </span>
                        </td>

                        <td className="px-5 py-4 font-mono text-xs text-slate-500">
                          {r.entity_id ? r.entity_id.slice(0, 8) : '—'}
                        </td>

                        <td className="max-w-md px-5 py-4">
                          <details className="group">
                            <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-lg border border-violet-100 bg-violet-50/60 px-3 py-2 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-100">
                              <FileText size={13} />
                              View data
                              <ChevronDown size={13} className="transition-transform group-open:rotate-180" />
                            </summary>

                            <pre className="mt-3 max-h-64 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
                              {JSON.stringify(r.details, null, 2)}
                            </pre>
                          </details>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid gap-3 lg:hidden">
              {rows.map((r) => (
                <article
                  key={r.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-4">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-2 rounded-lg border border-violet-100 bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-700">
                        <Database size={12} />
                        {r.entity}
                      </span>
                      <h3 className="mt-2 break-words font-bold text-slate-900">{r.action}</h3>
                    </div>

                    <span className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-500">
                      {r.entity_id ? r.entity_id.slice(0, 8) : '—'}
                    </span>
                  </div>

                  <div className="space-y-3 p-4">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <Clock3 size={13} className="text-violet-500" />
                        Time (SL)
                      </span>
                      <span className="text-right font-medium text-slate-700">
                        {formatColombo(r.created_at)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <User size={13} />
                        Actor
                      </span>
                      <span className="font-medium text-slate-700">
                        {r.actor ? r.actor.slice(0, 8) + '…' : 'system'}
                      </span>
                    </div>

                    <details className="group border-t border-slate-100 pt-3">
                      <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl bg-violet-50/70 p-3 text-xs font-semibold text-violet-700">
                        <span className="flex items-center gap-2">
                          <FileText size={14} />
                          View details
                        </span>
                        <ChevronDown size={14} className="transition-transform group-open:rotate-180" />
                      </summary>

                      <pre className="mt-2 max-h-64 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
                        {JSON.stringify(r.details, null, 2)}
                      </pre>
                    </details>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <p className="flex items-center gap-2 text-xs text-slate-400">
        <ShieldCheck size={13} />
        Showing the latest {rows.length} entries (max 200).
      </p>
    </div>
  )
}
