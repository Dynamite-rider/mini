import React, { useEffect, useState, useCallback } from 'react';
import { DbRecordsResponse } from '../types';
import { Database, RefreshCw, Table2, GitFork, AlertCircle, Loader2 } from 'lucide-react';

type TableKey =
  | 'corporate_benchmarks'
  | 'candidate_audits'
  | 'ast_verifications'
  | 'skills_passports';

const TABLE_LABELS: Record<TableKey, string> = {
  corporate_benchmarks: 'corporate_benchmarks',
  candidate_audits: 'candidate_audits',
  ast_verifications: 'ast_verifications',
  skills_passports: 'skills_passports',
};

export const DatabaseInspector: React.FC = () => {
  const [data, setData] = useState<DbRecordsResponse | null>(null);
  const [activeTable, setActiveTable] = useState<TableKey>('corporate_benchmarks');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<string | null>(null);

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
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach /api/db/records');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="rounded-xl bg-white dark:bg-[#0f172a]/75 border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-indigo-700 dark:text-indigo-400 font-semibold mb-1">
            <Database className="w-3.5 h-3.5" />
            <span>SQLite Persistent Storage · {data?.database_file || 'sovereign_engine.db'}</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Database Inspector (SQLite)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-mono mt-1">
            Live relational state across benchmarks, FAISS resume audits, Tree-Sitter AST verifications, and SHA-256 Skills Passports.
            {lastRefreshed && <span className="ml-2 text-emerald-700 dark:text-emerald-400">Last synced: {lastRefreshed}</span>}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchRecords}
          disabled={isLoading}
          className="px-4 py-2.5 min-h-[42px] rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-mono font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 shadow-xs"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          <span>Refresh Records</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-mono text-rose-700 dark:text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Live Row Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {(Object.keys(TABLE_LABELS) as TableKey[]).map(key => {
          const count = data?.counts[key] ?? 0;
          const isSelected = activeTable === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTable(key)}
              className={`p-4 rounded-xl border text-left transition-all ${
                isSelected
                  ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-500 shadow-xs'
                  : 'bg-white dark:bg-[#0f172a]/75 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-400 mb-1">
                <span className="truncate">{key}</span>
                <Table2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              </div>
              <div className="text-2xl font-mono font-extrabold text-slate-900 dark:text-white tabular-nums">
                {count}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                {isSelected ? 'Viewing table rows' : 'Click to inspect'}
              </div>
            </button>
          );
        })}
      </div>

      {/* ER Schema Summary */}
      {data?.schema && (
        <div className="rounded-xl bg-white dark:bg-[#0f172a]/75 border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
            <GitFork className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Entity-Relationship (ER) Schema Summary</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.schema.map(tbl => (
              <div
                key={tbl.table}
                className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs font-mono"
              >
                <div className="font-bold text-indigo-700 dark:text-indigo-400">{tbl.table}</div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">{tbl.description}</div>
                <div className="text-[11px] text-slate-700 dark:text-slate-300">
                  <span className="text-slate-500">PK:</span> {tbl.primary_key}
                </div>
                {tbl.foreign_keys.length > 0 && (
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                    {tbl.foreign_keys.map(fk => (
                      <div key={fk}>FK: {fk}</div>
                    ))}
                  </div>
                )}
                <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800 space-y-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                  {tbl.columns.map(col => (
                    <div key={col.name} className="flex justify-between gap-2">
                      <span className="text-slate-800 dark:text-slate-200 truncate">{col.name}</span>
                      <span className="shrink-0">{col.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Table Viewer */}
      <div className="rounded-xl bg-white dark:bg-[#0f172a]/75 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(TABLE_LABELS) as TableKey[]).map(key => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTable(key)}
                className={`px-3 py-1.5 rounded-md text-xs font-mono transition-colors ${
                  activeTable === key
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {key} ({data?.counts[key] ?? 0})
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          {!data ? (
            <div className="p-8 text-center text-xs font-mono text-slate-500">
              {isLoading ? 'Loading SQLite records...' : 'No records loaded.'}
            </div>
          ) : activeTable === 'corporate_benchmarks' ? (
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">node_id</th>
                  <th className="px-4 py-3">company</th>
                  <th className="px-4 py-3">role_title</th>
                  <th className="px-4 py-3">required_tokens</th>
                  <th className="px-4 py-3">e_verify</th>
                  <th className="px-4 py-3">sponsorship</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {data.records.corporate_benchmarks.map(row => (
                  <tr key={row.node_id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <td className="px-4 py-3 font-bold text-indigo-700 dark:text-indigo-400 whitespace-nowrap">{row.node_id}</td>
                    <td className="px-4 py-3 text-slate-900 dark:text-white whitespace-nowrap">{row.company}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{row.role_title}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {row.required_tokens.map(tok => (
                          <span key={tok} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px]">{tok}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-emerald-700 dark:text-emerald-400 whitespace-nowrap">{row.e_verify}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{row.sponsorship}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : activeTable === 'candidate_audits' ? (
            data.records.candidate_audits.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-slate-500">
                No candidate audits recorded yet. Run a Resume Audit in Vector Matrix to populate this table.
              </div>
            ) : (
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">id</th>
                    <th className="px-4 py-3">candidate_name</th>
                    <th className="px-4 py-3">matched_node_id</th>
                    <th className="px-4 py-3">ats_score</th>
                    <th className="px-4 py-3">euclidean_distance</th>
                    <th className="px-4 py-3">deficit_tokens</th>
                    <th className="px-4 py-3">displaceability</th>
                    <th className="px-4 py-3">created_at</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {data.records.candidate_audits.map(row => (
                    <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                      <td className="px-4 py-3 font-bold text-indigo-700 dark:text-indigo-400">#{row.id}</td>
                      <td className="px-4 py-3 text-slate-900 dark:text-white whitespace-nowrap">{row.candidate_name}</td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">{row.matched_node_id}</td>
                      <td className="px-4 py-3 font-bold text-emerald-700 dark:text-emerald-400">{row.ats_score}%</td>
                      <td className="px-4 py-3 tabular-nums">{row.euclidean_distance.toFixed(4)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {row.deficit_tokens.map(tok => (
                            <span key={tok} className="px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 text-[11px]">{tok}</span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 tabular-nums">{row.displaceability_rate}%</td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{row.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : activeTable === 'ast_verifications' ? (
            data.records.ast_verifications.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-slate-500">
                No AST verifications recorded yet. Submit code in the AST Verifier tab to populate this table.
              </div>
            ) : (
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">id</th>
                    <th className="px-4 py-3">audit_id</th>
                    <th className="px-4 py-3">language</th>
                    <th className="px-4 py-3">status</th>
                    <th className="px-4 py-3">plagiarism_score</th>
                    <th className="px-4 py-3">matched_signature</th>
                    <th className="px-4 py-3">metrics</th>
                    <th className="px-4 py-3">created_at</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {data.records.ast_verifications.map(row => (
                    <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                      <td className="px-4 py-3 font-bold text-indigo-700 dark:text-indigo-400">#{row.id}</td>
                      <td className="px-4 py-3">{row.audit_id ? `#${row.audit_id}` : 'standalone'}</td>
                      <td className="px-4 py-3">{row.language}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          row.status === 'AST_VERIFIED_ORIGINAL_CODEBASE'
                            ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                            : 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300'
                        }`}>
                          {row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular-nums">{row.plagiarism_score}%</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.matched_signature}</td>
                      <td className="px-4 py-3 text-[11px] text-slate-600 dark:text-slate-400">
                        nodes:{row.structural_metrics?.total_nodes ?? '-'} depth:{row.structural_metrics?.max_depth ?? '-'} fn:{row.structural_metrics?.function_count ?? '-'}
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{row.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : data.records.skills_passports.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-slate-500">
              No Skills Passports issued yet. Pass Tree-Sitter AST verification to auto-mint a SHA-256 passport.
            </div>
          ) : (
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">passport_id (SHA-256)</th>
                  <th className="px-4 py-3">audit_id</th>
                  <th className="px-4 py-3">candidate_name</th>
                  <th className="px-4 py-3">verified_tokens</th>
                  <th className="px-4 py-3">ast_status</th>
                  <th className="px-4 py-3">issued_at</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {data.records.skills_passports.map(row => (
                  <tr key={row.passport_id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <td className="px-4 py-3 font-bold text-emerald-700 dark:text-emerald-400 max-w-[220px] truncate" title={row.passport_id}>
                      {row.passport_id}
                    </td>
                    <td className="px-4 py-3">{row.audit_id ? `#${row.audit_id}` : 'standalone'}</td>
                    <td className="px-4 py-3 text-slate-900 dark:text-white whitespace-nowrap">{row.candidate_name}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {row.verified_tokens.map(tok => (
                          <span key={tok} className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-[11px]">{tok}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-emerald-700 dark:text-emerald-400">{row.ast_status}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{row.issued_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
