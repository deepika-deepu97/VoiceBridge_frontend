import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe2,
  Mic,
  PauseCircle,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { LANGUAGE_LABELS } from '../data/mockData';
import { ActivityRecord, ActivityStatus } from '../types/voicebridge';

type FilterStatus = 'all' | ActivityStatus;

export const ActivityHistoryPage: React.FC = () => {
  const { activities, setPendingVoiceCommand, showToast } = useAppState();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const initialSelectedId = searchParams.get('selected') ?? activities[0]?.id ?? null;
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId);

  useEffect(() => {
    const paramId = searchParams.get('selected');
    if (paramId) {
      setSelectedId(paramId);
    }
  }, [searchParams]);

  const counts = useMemo(
    () => ({
      all: activities.length,
      completed: activities.filter((a) => a.status === 'completed').length,
      failed: activities.filter((a) => a.status === 'failed').length,
      interrupted: activities.filter((a) => a.status === 'interrupted').length,
    }),
    [activities]
  );

  const filteredActivities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activities.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.command.toLowerCase().includes(q) ||
        item.website.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [activities, query, statusFilter]);

  const selectedActivity: ActivityRecord | null =
    filteredActivities.find((a) => a.id === selectedId) ??
    filteredActivities[0] ??
    null;

  const handleSelectActivity = (id: string) => {
    setSelectedId(id);
    setSearchParams({ selected: id });
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      showToast('Activity log synced.', 'info');
    }, 550);
  };

  const handleRerun = (command: string) => {
    setPendingVoiceCommand(command);
    navigate('/voice-assistant');
  };

  const resetFilters = () => {
    setQuery('');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Toolbar */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 vb-card-shadow vb-surface">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <label htmlFor="history-search" className="sr-only">
            Search activity history
          </label>
          <input
            id="history-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search commands, websites, or summaries..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Filter activities by status"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#080C18] border border-slate-200 dark:border-slate-800"
          >
            {(
              [
                { id: 'all', label: `All (${counts.all})` },
                { id: 'completed', label: `Completed (${counts.completed})` },
                { id: 'interrupted', label: `Interrupted (${counts.interrupted})` },
                { id: 'failed', label: `Failed (${counts.failed})` },
              ] as { id: FilterStatus; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={statusFilter === tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Refresh activity history"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#12192E] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </section>

      {/* Main Split: Activity List + Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Activity List */}
        <section
          aria-label="Activity List"
          className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] overflow-hidden vb-card-shadow vb-surface"
        >
          <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Task Log
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums vb-muted">
              {filteredActivities.length} results
            </span>
          </div>

          {isRefreshing ? (
            <div
              className="divide-y divide-slate-200/70 dark:divide-slate-800/70"
              aria-busy="true"
              aria-label="Loading tasks"
            >
              {[1, 2, 3, 4].map((row) => (
                <div key={row} className="p-5 space-y-2.5 animate-pulse">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 dark:bg-slate-800/70 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="font-display text-base font-semibold text-slate-950 dark:text-white">
                No matching activities found
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto vb-muted">
                Try clearing your search terms or switching back to all task statuses.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 inline-flex items-center px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {filteredActivities.map((item) => {
                const isSelected = selectedActivity?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectActivity(item.id)}
                    className={`w-full text-left px-6 py-4 transition-colors flex flex-col gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-violet-50/80 dark:bg-violet-600/12'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/35'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                        {item.command}
                      </p>
                      <span className="shrink-0 inline-flex items-center gap-1.5 text-xs font-medium">
                        {item.status === 'completed' && (
                          <>
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                              aria-hidden="true"
                            />
                            <span className="text-emerald-700 dark:text-emerald-300">Completed</span>
                          </>
                        )}
                        {item.status === 'interrupted' && (
                          <>
                            <PauseCircle
                              className="w-4 h-4 text-amber-600 dark:text-amber-400"
                              aria-hidden="true"
                            />
                            <span className="text-amber-700 dark:text-amber-300">Interrupted</span>
                          </>
                        )}
                        {item.status === 'failed' && (
                          <>
                            <AlertTriangle
                              className="w-4 h-4 text-rose-600 dark:text-rose-400"
                              aria-hidden="true"
                            />
                            <span className="text-rose-700 dark:text-rose-300">Failed</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 vb-muted">
                      <span>{item.website}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {item.date} at {item.time}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {item.durationSeconds.toFixed(1)}s
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Activity Detail View */}
        <aside
          aria-label="Selected Activity Details"
          className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 space-y-5 lg:sticky lg:top-24 vb-card-shadow vb-surface"
        >
          {selectedActivity ? (
            <>
              <div className="space-y-2 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                    {selectedActivity.category} · {LANGUAGE_LABELS[selectedActivity.language].name}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                    {selectedActivity.status === 'completed' && (
                      <>
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span className="text-emerald-700 dark:text-emerald-300">Completed</span>
                      </>
                    )}
                    {selectedActivity.status === 'interrupted' && (
                      <>
                        <PauseCircle
                          className="w-4 h-4 text-amber-600 dark:text-amber-400"
                          aria-hidden="true"
                        />
                        <span className="text-amber-700 dark:text-amber-300">Interrupted</span>
                      </>
                    )}
                    {selectedActivity.status === 'failed' && (
                      <>
                        <AlertTriangle
                          className="w-4 h-4 text-rose-600 dark:text-rose-400"
                          aria-hidden="true"
                        />
                        <span className="text-rose-700 dark:text-rose-300">Failed</span>
                      </>
                    )}
                  </span>
                </div>

                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white leading-snug">
                  {selectedActivity.command}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed vb-muted">
                  {selectedActivity.summary}
                </p>
              </div>

              {/* Metadata Grid */}
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-3">
                  <dt className="text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5 vb-muted">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Date &amp; Time</span>
                  </dt>
                  <dd className="text-slate-900 dark:text-slate-100 font-medium tabular-nums">
                    {selectedActivity.date} · {selectedActivity.time}
                  </dd>
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-3">
                  <dt className="text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5 vb-muted">
                    <Globe2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Duration</span>
                  </dt>
                  <dd className="font-mono text-slate-900 dark:text-slate-100 font-medium tabular-nums">
                    {selectedActivity.durationSeconds.toFixed(1)} seconds
                  </dd>
                </div>
              </dl>

              <div className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5 vb-muted">
                    Target Webpage
                  </p>
                  <p className="text-xs font-mono text-cyan-700 dark:text-cyan-300 truncate">
                    {selectedActivity.url}
                  </p>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              </div>

              {selectedActivity.errorReason && (
                <div className="rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 p-4 space-y-1">
                  <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                    Diagnostic Note
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {selectedActivity.errorReason}
                  </p>
                </div>
              )}

              {/* Execution Steps */}
              <div className="space-y-3 pt-1">
                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Execution Trace
                </h4>
                <ol className="space-y-2.5">
                  {selectedActivity.steps.map((step) => (
                    <li
                      key={step.stepNumber}
                      className="rounded-xl bg-slate-50 dark:bg-[#151E34] border border-slate-200/80 dark:border-slate-800/90 p-3.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-900 dark:text-white">
                          0{step.stepNumber}. {step.label}
                        </span>
                        <span
                          className={`font-medium capitalize ${
                            step.outcome === 'success'
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : step.outcome === 'warning'
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {step.outcome}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed vb-muted">
                        {step.detail}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <button
                type="button"
                onClick={() => handleRerun(selectedActivity.command)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors cursor-pointer shadow-sm"
              >
                <Mic className="w-4 h-4" aria-hidden="true" />
                <span>Re-run in Assistant</span>
              </button>
            </>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Select a task to inspect its full details.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
};
