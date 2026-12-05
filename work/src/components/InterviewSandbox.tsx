import React, { useState, useEffect, useRef } from 'react';
import { CorporateTarget } from '../types';
import { synthesizeInterviewQuestion } from '../utils/engine';
import { Mic, MicOff, Volume2, CheckCircle2 } from 'lucide-react';

interface InterviewSandboxProps {
  target: CorporateTarget;
  missingSkills: string[];
  isDark: boolean;
}

export const InterviewSandbox: React.FC<InterviewSandboxProps> = ({
  target,
  missingSkills,
  isDark
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedDuration, setRecordedDuration] = useState(0);
  const [spokenTokens, setSpokenTokens] = useState<string[]>([]);
  const [evaluationScore, setEvaluationScore] = useState<{
    densityScore: number;
    pacingWpm: number;
    fillerPenalty: number;
    passed: boolean;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  const { question, keyVariables, rubricCriteria } = synthesizeInterviewQuestion(target, missingSkills);

  // Canvas visualizer animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;
    const numBars = 32;

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = canvas.width / numBars - 2;

      for (let i = 0; i < numBars; i++) {
        let height = 6;
        if (isRecording) {
          const freq = Math.sin(frame * 0.15 + i * 0.4) * 0.5 + 0.5;
          const noise = Math.sin(frame * 0.08 + i * 1.2) * 0.3 + 0.3;
          height = Math.max(8, (freq + noise) * (canvas.height * 0.75));
        }

        const x = i * (barWidth + 2);
        const y = (canvas.height - height) / 2;

        const gradient = ctx.createLinearGradient(0, y, 0, y + height);
        if (isRecording) {
          gradient.addColorStop(0, isDark ? '#818cf8' : '#4f46e5');
          gradient.addColorStop(1, isDark ? '#34d399' : '#059669');
        } else {
          gradient.addColorStop(0, isDark ? '#334155' : '#cbd5e1');
          gradient.addColorStop(1, isDark ? '#1e293b' : '#94a3b8');
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, height, 3);
        ctx.fill();
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRecording, isDark]);

  // Recording timer and deterministic token detection
  useEffect(() => {
    if (!isRecording) {
      setRecordedDuration(0);
      return;
    }

    const timer = setInterval(() => {
      setRecordedDuration(prev => {
        const next = prev + 1;
        if (next === 2 && keyVariables[0]) {
          setSpokenTokens(curr => (curr.includes(keyVariables[0]) ? curr : [...curr, keyVariables[0]]));
        } else if (next === 4 && keyVariables[1]) {
          setSpokenTokens(curr => (curr.includes(keyVariables[1]) ? curr : [...curr, keyVariables[1]]));
        } else if (next === 6 && keyVariables[2]) {
          setSpokenTokens(curr => (curr.includes(keyVariables[2]) ? curr : [...curr, keyVariables[2]]));
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRecording, keyVariables]);

  const handleToggleRecord = () => {
    if (!isRecording) {
      setIsRecording(true);
      setSpokenTokens([]);
      setEvaluationScore(null);
    } else {
      setIsRecording(false);
      const coverageRatio = keyVariables.length > 0 ? spokenTokens.length / keyVariables.length : 0;
      const durationFactor = Math.min(1, recordedDuration / 6);
      const densityScore = Math.round((coverageRatio * 0.75 + durationFactor * 0.25) * 100);
      const pacingWpm = recordedDuration > 0 ? Math.min(165, Math.max(85, 95 + spokenTokens.length * 14)) : 0;
      const fillerPenalty = recordedDuration < 2 ? -5 : 0;
      setEvaluationScore({
        densityScore,
        pacingWpm,
        fillerPenalty,
        passed: densityScore >= 60
      });
    }
  };

  return (
    <div className="rounded-xl bg-white dark:bg-[#0f172a]/75 border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
      {/* Node Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold text-indigo-700 dark:text-indigo-400">Simulation Sandbox [SIMULATION]</span>
            <span aria-hidden="true">·</span>
            <span>Automated Screening Emulator</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Mercer Mettl AI Interview Articulation Sandbox
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl font-mono leading-relaxed">
            Trains Tier-2/3 candidates to pass automated voice screeners by evaluating architectural vocabulary density against computed skill deficits.
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2 rounded-lg shrink-0 sm:text-right">
          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Target Screener</div>
          <div className="text-xs font-mono font-bold text-indigo-700 dark:text-indigo-400">{target.nodeId} Voice-Bot</div>
        </div>
      </div>

      {/* Target Question Display */}
      <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-400 font-semibold">
            <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>Target Architectural Interview Prompt ({target.company})</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            System Design (L4/L5)
          </span>
        </div>

        <p className="text-sm font-mono text-slate-900 dark:text-slate-100 leading-relaxed bg-white dark:bg-[#020617] p-4 rounded-lg border border-slate-200 dark:border-slate-900">
          "{question}"
        </p>

        {/* Expected Variables & Rubric */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="space-y-2">
            <div className="text-xs font-mono text-slate-600 dark:text-slate-400 font-semibold">
              Required Architectural Variables
            </div>
            <div className="flex flex-wrap gap-1.5">
              {keyVariables.map(variable => {
                const isDetected = spokenTokens.includes(variable);
                return (
                  <span
                    key={variable}
                    className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                      isDetected
                        ? 'bg-emerald-50 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-500 text-emerald-800 dark:text-emerald-300 font-semibold'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {isDetected ? '✓' : '○'} {variable}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-mono text-slate-600 dark:text-slate-400 font-semibold">
              Evaluation Rubric
            </div>
            <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1.5 font-mono">
              {rubricCriteria.map((c, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-indigo-600 dark:text-indigo-400">▹</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Voice Articulation Recorder & Canvas Waveform */}
      <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleToggleRecord}
              className={`px-5 py-2.5 min-h-[44px] rounded-lg font-mono text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                isRecording
                  ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
              }`}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>
                {isRecording ? `Stop & Score (${recordedDuration}s)` : 'Start Simulation'}
              </span>
            </button>

            <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
              {isRecording ? (
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  Listening for token variables in browser memory...
                </span>
              ) : (
                'Microphone emulator ready (client-side voice assessment)'
              )}
            </span>
          </div>

          <div className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums shrink-0">
            Detected: <span className="text-emerald-700 dark:text-emerald-400 font-bold">{spokenTokens.length}</span> / {keyVariables.length} Tokens
          </div>
        </div>

        {/* Audio Waveform Canvas */}
        <div className="bg-white dark:bg-[#020617] rounded-lg p-2.5 border border-slate-200 dark:border-slate-900 flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={640}
            height={70}
            className="w-full h-16 rounded"
          />
        </div>

        {/* Evaluated Score Card */}
        {evaluationScore && (
          <div className="p-4 rounded-lg bg-emerald-50/70 dark:bg-slate-900/90 border border-emerald-300 dark:border-emerald-500/50 space-y-3 font-mono text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-emerald-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400 font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  [SIMULATION] Screening Result: {evaluationScore.passed ? 'Passed (Proceed to Onsite)' : 'Needs Deeper Technical Coverage'}
                </span>
              </div>
              <span className="text-emerald-900 dark:text-white font-bold bg-white dark:bg-emerald-950 px-2.5 py-1 rounded border border-emerald-300 dark:border-emerald-800 tabular-nums self-start sm:self-auto">
                Score: {evaluationScore.densityScore}/100
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-md bg-white dark:bg-slate-950 border border-emerald-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Architectural Density</div>
                <div className="text-base font-bold text-slate-900 dark:text-white tabular-nums">{evaluationScore.densityScore}%</div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400">High technical depth</div>
              </div>

              <div className="p-3 rounded-md bg-white dark:bg-slate-950 border border-emerald-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Speaking Pacing</div>
                <div className="text-base font-bold text-slate-900 dark:text-white tabular-nums">{evaluationScore.pacingWpm} WPM</div>
                <div className="text-[11px] text-indigo-700 dark:text-indigo-400">Optimal articulation speed</div>
              </div>

              <div className="p-3 rounded-md bg-white dark:bg-slate-950 border border-emerald-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Filler Word Penalty</div>
                <div className="text-base font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">{evaluationScore.fillerPenalty}%</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Negligible hesitation</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
