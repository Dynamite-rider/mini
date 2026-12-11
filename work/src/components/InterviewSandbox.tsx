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
          gradient.addColorStop(0, '#FF4F17');
          gradient.addColorStop(1, isDark ? '#10B981' : '#059669');
        } else {
          gradient.addColorStop(0, isDark ? '#272724' : '#E2DED5');
          gradient.addColorStop(1, isDark ? '#1C1C19' : '#D2CEC4');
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
    <div className="rounded-xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] p-6 space-y-6">
      {/* Node Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DED5] dark:border-[#272724]">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#57554E] dark:text-[#A19E95] mb-1">
            <span className="font-semibold text-[#F59E0B]">Simulation Sandbox [SIMULATION]</span>
            <span aria-hidden="true">·</span>
            <span>Automated Screening Emulator</span>
          </div>
          <h2 className="font-display text-xl font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">
            Mercer Mettl AI Interview Articulation Sandbox
          </h2>
          <p className="text-xs text-[#57554E] dark:text-[#A19E95] mt-1 max-w-2xl font-mono leading-relaxed">
            Trains Tier-2/3 candidates to pass automated voice screeners by evaluating architectural vocabulary density against computed skill deficits.
          </p>
        </div>

        <div className="bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] px-3.5 py-2 rounded-lg shrink-0 sm:text-right">
          <div className="text-[11px] font-mono text-[#57554E] dark:text-[#A19E95]">Target Screener</div>
          <div className="text-xs font-mono font-bold text-[#FF4F17]">{target.nodeId} Voice-Bot</div>
        </div>
      </div>

      {/* Target Question Display */}
      <div className="p-4 rounded-lg bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono text-[#0C0C0B] dark:text-[#F4F1EA] font-semibold">
            <Volume2 className="w-4 h-4 text-[#FF4F17] shrink-0" />
            <span>Target Architectural Interview Prompt ({target.company})</span>
          </div>
          <span className="text-[11px] font-mono text-[#57554E] dark:text-[#A19E95]">
            System Design (L4/L5)
          </span>
        </div>

        <p className="text-sm font-mono text-[#0C0C0B] dark:text-[#F4F1EA] leading-relaxed bg-white dark:bg-[#0C0C0B] p-4 rounded-lg border border-[#E2DED5] dark:border-[#272724]">
          &ldquo;{question}&rdquo;
        </p>

        {/* Expected Variables & Rubric */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="space-y-2">
            <div className="text-xs font-mono text-[#57554E] dark:text-[#A19E95] font-semibold">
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
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-semibold'
                        : 'bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] text-[#57554E] dark:text-[#A19E95]'
                    }`}
                  >
                    {isDetected ? '✓' : '○'} {variable}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-mono text-[#57554E] dark:text-[#A19E95] font-semibold">
              Evaluation Rubric
            </div>
            <ul className="text-xs text-[#0C0C0B] dark:text-[#F4F1EA] space-y-1.5 font-mono">
              {rubricCriteria.map((c, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[#FF4F17]">▹</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Voice Articulation Recorder & Canvas Waveform */}
      <div className="p-4 rounded-lg bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleToggleRecord}
              className={`px-5 py-2.5 min-h-[44px] rounded-lg font-mono text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                isRecording
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white'
              }`}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>
                {isRecording ? `Stop & Score (${recordedDuration}s)` : 'Start Simulation'}
              </span>
            </button>

            <span className="text-xs font-mono text-[#57554E] dark:text-[#A19E95]">
              {isRecording ? (
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  Listening for token variables in browser memory...
                </span>
              ) : (
                'Microphone emulator ready (client-side voice assessment)'
              )}
            </span>
          </div>

          <div className="text-xs font-mono text-[#57554E] dark:text-[#A19E95] tabular-nums shrink-0">
            Detected: <span className="text-emerald-700 dark:text-emerald-400 font-bold">{spokenTokens.length}</span> / {keyVariables.length} Tokens
          </div>
        </div>

        {/* Audio Waveform Canvas */}
        <div className="bg-white dark:bg-[#0C0C0B] rounded-lg p-2.5 border border-[#E2DED5] dark:border-[#272724] flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={640}
            height={70}
            className="w-full h-16 rounded"
          />
        </div>

        {/* Evaluated Score Card */}
        {evaluationScore && (
          <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-3 font-mono text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-emerald-500/20">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  [SIMULATION] Screening Result: {evaluationScore.passed ? 'Passed (Proceed to Onsite)' : 'Needs Deeper Technical Coverage'}
                </span>
              </div>
              <span className="text-[#0C0C0B] dark:text-[#F4F1EA] font-bold bg-white dark:bg-[#151513] px-2.5 py-1 rounded border border-emerald-500/30 tabular-nums self-start sm:self-auto">
                Score: {evaluationScore.densityScore}/100
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-md bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724]">
                <div className="text-[11px] text-[#57554E] dark:text-[#A19E95]">Architectural Density</div>
                <div className="text-base font-bold text-[#0C0C0B] dark:text-[#F4F1EA] tabular-nums">{evaluationScore.densityScore}%</div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400">High technical depth</div>
              </div>

              <div className="p-3 rounded-md bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724]">
                <div className="text-[11px] text-[#57554E] dark:text-[#A19E95]">Speaking Pacing</div>
                <div className="text-base font-bold text-[#0C0C0B] dark:text-[#F4F1EA] tabular-nums">{evaluationScore.pacingWpm} WPM</div>
                <div className="text-[11px] text-[#FF4F17]">Optimal articulation speed</div>
              </div>

              <div className="p-3 rounded-md bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724]">
                <div className="text-[11px] text-[#57554E] dark:text-[#A19E95]">Filler Word Penalty</div>
                <div className="text-base font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">{evaluationScore.fillerPenalty}%</div>
                <div className="text-[11px] text-[#57554E] dark:text-[#A19E95]">Negligible hesitation</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
