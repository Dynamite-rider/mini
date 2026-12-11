import React, { useEffect, useState, useCallback } from 'react';
import { DbRecordsResponse } from '../types';
import { Database, RefreshCw, AlertCircle, Loader2, ChevronDown } from 'lucide-react';

type TableKey =
  | 'corporate_benchmarks'
  | 'candidate_audits'
  | 'ast_verifications'
  | 'skills_passports';

const TABLE_UI_NAMES: Record<TableKey, string> = {
  corporate_benchmarks: 'Role Benchmarks',
  candidate_audits: 'Resume Checks',
  ast_verifications: 'Code Checks',
  skills_passports: 'Verified Profiles',
};

export const DatabaseInspector: React.FC = () => {
  const [data, setData] = useState<DbRecordsResponse | null>(null);
  const [activeTable, setActiveTable] = useState<TableKey>('candidate_audits');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<string | null>(null);
  const [showSchemaDetails, setShowSchemaDetails] = useState(false);

  const fetchRecords = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/db/records');
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || payload?.details || `HTTP ${response.status}`);
      }
      setData(payload as DbRecordsResponse);
      setLastRefreshed(new Date().toLocaleTimeString());
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load saved records right now.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="rounded-xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#57554E] dark:text-[#A19E95]">
            <Database className="w-4 h-4 text-[#FF4F17]" aria-hidden="true" />
            <span className="font-mono">{data?.database_file || 'sovereign_engine.db'}</span>
            {lastRefreshed && <span className="font-mono">· Synced at {lastRefreshed}</span>}
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#0C0C0B] dark:text-[#F4F1EA] tracking-[-0.025em]">
            Saved Records
          </h1>
          <p className="text-sm text-[#57554E] dark:text-[#A19E95]">
            Inspect role benchmarks, resume checks, code verifications, and verified profiles saved in SQLite.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchRecords}
          disabled={isLoading}
          className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white disabled:opacity-60 text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="w-4 h-4" aria-hidden="true" />}
          <span>Refresh Records</span>
        </button>
      </section>

      {errorMsg && (
        <div role="alert" className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-700 dark:text-rose-400 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Row Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {(Object.keys(TABLE_UI_NAMES) as TableKey[]).map(key => {
          const count = data?.counts[key] ?? 0;
          const isSelected = activeTable === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTable(key)}
              className={`p-5 min-h-[44px] rounded-xl border text-left transition-colors ${
                isSelected
                  ? 'bg-white dark:bg-[#151513] border-[#FF4F17]'
                  : 'bg-white dark:bg-[#151513] border-[#E2DED5] dark:border-[#272724] hover:border-[#A19E95] dark:hover:border-[#57554E]'
              }`}
            >
              <div className="text-sm font-medium text-[#57554E] dark:text-[#A19E95]">
                {TABLE_UI_NAMES[key]}
              </div>
              <div className="text-2xl font-display font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA] mt-1 tabular-nums">
                {count}
              </div>
              <div className="text-xs font-mono text-[#57554E] dark:text-[#A19E95] mt-1 truncate">
                {key}
              </div>
            </button>
          );
        })}
      </div>

      {/* Data Table */}
      <section className="rounded-xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] overflow-hidden">
        <div className="flex flex-wrap items-center gap-1.5 px-5 py-3 bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border-b border-[#E2DED5] dark:border-[#272724]">
          {(Object.keys(TABLE_UI_NAMES) as TableKey[]).map(key => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTable(key)}
              className={`px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-medium transition-colors ${
                activeTable === key
                  ? 'bg-[#0C0C0B] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#0C0C0B]'
                  : 'text-[#57554E] dark:text-[#A19E95] hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA] hover:bg-[#E2DED5]/50 dark:hover:bg-[#272724]'
              }`}
            >
              {TABLE_UI_NAMES[key]} ({data?.counts[key] ?? 0})
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          {!data ? (
            <div className="p-8 text-center text-sm text-[#57554E] dark:text-[#A19E95]">
              {isLoading ? 'Loading saved records...' : 'No records loaded yet.'}
            </div>
          ) : activeTable === 'corporate_benchmarks' ? (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F1EA]/70 dark:bg-[#1C1C19] text-[#57554E] dark:text-[#A19E95] border-b border-[#E2DED5] dark:border-[#272724] font-mono">
                <tr>
                  <th className="px-4 py-3">node_id</th>
                  <th className="px-4 py-3">company</th>
                  <th className="px-4 py-3">role_title</th>
                  <th className="px-4 py-3">required_tokens</th>
                  <th className="px-4 py-3">sponsorship</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DED5] dark:divide-[#272724]">
                {data.records.corporate_benchmarks.map(row => (
                  <tr key={row.node_id} className="hover:bg-[#F4F1EA]/50 dark:hover:bg-[#1C1C19]/60">
                    <td className="px-4 py-3 font-mono font-semibold text-[#FF4F17] whitespace-nowrap">{row.node_id}</td>
                    <td className="px-4 py-3 text-[#0C0C0B] dark:text-[#F4F1EA] whitespace-nowrap">{row.company}</td>
                    <td className="px-4 py-3 text-[#57554E] dark:text-[#A19E95]">{row.role_title}</td>
                    <td className="px-4 py-3 font-mono">
                      <div className="flex flex-wrap gap-1">
                        {row.required_tokens.map(tok => (
                          <span key={tok} className="px-2 py-0.5 rounded bg-[#F4F1EA] dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] text-[11px]">{tok}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#57554E] dark:text-[#A19E95]">{row.sponsorship}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : activeTable === 'candidate_audits' ? (
            data.records.candidate_audits.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#57554E] dark:text-[#A19E95]">
                No resume checks saved yet. Complete Step 1 (Resume Check) to save a record here.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F1EA]/70 dark:bg-[#1C1C19] text-[#57554E] dark:text-[#A19E95] border-b border-[#E2DED5] dark:border-[#272724] font-mono">
                  <tr>
                    <th className="px-4 py-3">id</th>
                    <th className="px-4 py-3">candidate_name</th>
                    <th className="px-4 py-3">matched_node_id</th>
                    <th className="px-4 py-3">ats_score</th>
                    <th className="px-4 py-3">euclidean_distance</th>
                    <th className="px-4 py-3">deficit_tokens</th>
                    <th className="px-4 py-3">created_at</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DED5] dark:divide-[#272724]">
                  {data.records.candidate_audits.map(row => (
                    <tr key={row.id} className="hover:bg-[#F4F1EA]/50 dark:hover:bg-[#1C1C19]/60">
                      <td className="px-4 py-3 font-mono font-semibold text-[#FF4F17]">#{row.id}</td>
                      <td className="px-4 py-3 text-[#0C0C0B] dark:text-[#F4F1EA] whitespace-nowrap">{row.candidate_name}</td>
                      <td className="px-4 py-3 font-mono text-[#57554E] dark:text-[#A19E95] whitespace-nowrap">{row.matched_node_id}</td>
                      <td className="px-4 py-3 font-mono font-semibold text-emerald-700 dark:text-emerald-400">{row.ats_score}%</td>
                      <td className="px-4 py-3 font-mono tabular-nums">{row.euclidean_distance.toFixed(4)}</td>
                      <td className="px-4 py-3 font-mono">
                        <div className="flex flex-wrap gap-1">
                          {row.deficit_tokens.map(tok => (
                            <span key={tok} className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-[11px]">{tok}</span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[#57554E] dark:text-[#A19E95] whitespace-nowrap">{row.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : activeTable === 'ast_verifications' ? (
            data.records.ast_verifications.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#57554E] dark:text-[#A19E95]">
                No code checks saved yet. Complete Step 3 (Verify Code) to save a record here.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F1EA]/70 dark:bg-[#1C1C19] text-[#57554E] dark:text-[#A19E95] border-b border-[#E2DED5] dark:border-[#272724] font-mono">
                  <tr>
                    <th className="px-4 py-3">id</th>
                    <th className="px-4 py-3">audit_id</th>
                    <th className="px-4 py-3">language</th>
                    <th className="px-4 py-3">status</th>
                    <th className="px-4 py-3">plagiarism_score</th>
                    <th className="px-4 py-3">metrics</th>
                    <th className="px-4 py-3">created_at</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DED5] dark:divide-[#272724]">
                  {data.records.ast_verifications.map(row => (
                    <tr key={row.id} className="hover:bg-[#F4F1EA]/50 dark:hover:bg-[#1C1C19]/60">
                      <td className="px-4 py-3 font-mono font-semibold text-[#FF4F17]">#{row.id}</td>
                      <td className="px-4 py-3 font-mono">{row.audit_id ? `#${row.audit_id}` : 'standalone'}</td>
                      <td className="px-4 py-3 font-mono">{row.language}</td>
                      <td className="px-4 py-3 font-mono">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          row.status === 'AST_VERIFIED_ORIGINAL_CODEBASE'
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                        }`}>
                          {row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums">{row.plagiarism_score}%</td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#57554E] dark:text-[#A19E95]">
                        nodes:{row.structural_metrics?.total_nodes ?? '-'} depth:{row.structural_metrics?.max_depth ?? '-'} fn:{row.structural_metrics?.function_count ?? '-'}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#57554E] dark:text-[#A19E95] whitespace-nowrap">{row.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : data.records.skills_passports.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#57554E] dark:text-[#A19E95]">
              No verified profiles saved yet. Pass Step 3 (Verify Code) to generate one.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F1EA]/70 dark:bg-[#1C1C19] text-[#57554E] dark:text-[#A19E95] border-b border-[#E2DED5] dark:border-[#272724] font-mono">
                <tr>
                  <th className="px-4 py-3">passport_id (SHA-256)</th>
                  <th className="px-4 py-3">audit_id</th>
                  <th className="px-4 py-3">candidate_name</th>
                  <th className="px-4 py-3">verified_tokens</th>
                  <th className="px-4 py-3">ast_status</th>
                  <th className="px-4 py-3">issued_at</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DED5] dark:divide-[#272724]">
                {data.records.skills_passports.map(row => (
                  <tr key={row.passport_id} className="hover:bg-[#F4F1EA]/50 dark:hover:bg-[#1C1C19]/60">
                    <td className="px-4 py-3 font-mono font-semibold text-emerald-700 dark:text-emerald-400 max-w-[220px] truncate" title={row.passport_id}>
                      {row.passport_id}
                    </td>
                    <td className="px-4 py-3 font-mono">{row.audit_id ? `#${row.audit_id}` : 'standalone'}</td>
                    <td className="px-4 py-3 text-[#0C0C0B] dark:text-[#F4F1EA] whitespace-nowrap">{row.candidate_name}</td>
                    <td className="px-4 py-3 font-mono">
                      <div className="flex flex-wrap gap-1">
                        {row.verified_tokens.map(tok => (
                          <span key={tok} className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-[11px]">{tok}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-emerald-700 dark:text-emerald-400">{row.ast_status}</td>
                    <td className="px-4 py-3 font-mono text-[#57554E] dark:text-[#A19E95] whitespace-nowrap">{row.issued_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Collapsible Technical Details (ER Schema Summary) */}
      {data?.schema && (
        <section className="rounded-xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] px-6 py-4">
          <button
            type="button"
            onClick={() => setShowSchemaDetails(prev => !prev)}
            aria-expanded={showSchemaDetails}
            className="inline-flex items-center gap-2 min-h-[44px] text-xs font-medium text-[#57554E] dark:text-[#A19E95] hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA] transition-colors"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform ${showSchemaDetails ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
            <span>Technical Details (SQLite ER Schema &amp; Foreign Keys)</span>
          </button>

          {showSchemaDetails && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {data.schema.map(tbl => (
                <div
                  key={tbl.table}
                  className="p-3.5 rounded-lg bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] space-y-2 text-xs font-mono"
                >
                  <div className="font-bold text-[#FF4F17]">{tbl.table}</div>
                  <div className="text-[11px] font-sans text-[#57554E] dark:text-[#A19E95] leading-snug">{tbl.description}</div>
                  <div className="text-[11px] text-[#0C0C0B] dark:text-[#F4F1EA]">
                    <span className="text-[#57554E] dark:text-[#A19E95]">PK:</span> {tbl.primary_key}
                  </div>
                  {tbl.foreign_keys.length > 0 && (
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                      {tbl.foreign_keys.map(fk => (
                        <div key={fk}>FK: {fk}</div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
