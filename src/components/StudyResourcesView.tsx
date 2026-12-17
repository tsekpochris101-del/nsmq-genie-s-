import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { STUDY_MODULES } from '../data/modules';
import { Subject, TrainPreset } from '../types/nsmq';
import { MathText } from './MathText';
import { StemSimulator } from './StemSimulators';

interface StudyResourcesViewProps {
  onOpenArchiveSubject: (subject: Subject) => void;
  onLaunchTraining: (preset: TrainPreset) => void;
}

const SUBJECT_VISUALS: Record<
  Subject,
  { image?: string; alt: string; subtitle: string; gradient: string }
> = {
  Physics: {
    image: '/src/assets/images/subject_physics_optics_1795323175011.jpg',
    alt: 'Optical glass prism refracting spectrum beam alongside brass calipers on a slate bench',
    subtitle: 'Kinematics, Optics, Electricity & Quantum Thresholds',
    gradient: 'from-sky-900 to-blue-950',
  },
  Chemistry: {
    image: '/src/assets/images/subject_chemistry_titration_1795323175061.jpg',
    alt: 'Laboratory titration burette stand with Erlenmeyer and volumetric flasks',
    subtitle: 'Volumetric Analysis, Equilibrium, Electrochemistry & Organic',
    gradient: 'from-violet-900 to-indigo-950',
  },
  Biology: {
    image: '/src/assets/images/subject_biology_microscope_1795323174398.jpg',
    alt: 'Binocular laboratory microscope beside botanical leaf specimens and slides',
    subtitle: 'Genetics, Cellular Respiration, Physiology & Botany',
    gradient: 'from-emerald-900 to-teal-950',
  },
  Mathematics: {
    alt: 'Geometric unit circle and trigonometric wave diagram',
    subtitle: 'Calculus, Trigonometry, Matrices & Binomial Series',
    gradient: 'from-amber-900 to-slate-950',
  },
};

export const StudyResourcesView: React.FC<StudyResourcesViewProps> = ({
  onOpenArchiveSubject,
  onLaunchTraining,
}) => {
  const [activeSubject, setActiveSubject] = useState<Subject>('Physics');

  const modules = useMemo(
    () => STUDY_MODULES.filter((m) => m.subject === activeSubject),
    [activeSubject]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Study Lab &amp; Concept Notes
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Explore interactive STEM simulations, high-yield NSMQ formulas, and Round 4 True/False traps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0A163D] border border-blue-500/25 shrink-0">
          {(['Physics', 'Chemistry', 'Biology', 'Mathematics'] as Subject[]).map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setActiveSubject(subj)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                activeSubject === subj ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>
      </div>

      {/* 4-Subject Visual Selector Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {(['Physics', 'Chemistry', 'Biology', 'Mathematics'] as Subject[]).map((subj) => {
          const meta = SUBJECT_VISUALS[subj];
          const isSelected = activeSubject === subj;
          return (
            <button
              key={subj}
              type="button"
              onClick={() => setActiveSubject(subj)}
              className={`group relative overflow-hidden rounded-2xl border text-left transition-all h-40 flex flex-col justify-end p-4 ${
                isSelected
                  ? 'border-amber-400 ring-2 ring-amber-400/30'
                  : 'border-blue-500/25 hover:border-blue-400/60'
              } bg-gradient-to-br ${meta.gradient}`}
            >
              {meta.image ? (
                <img
                  src={meta.image}
                  alt={meta.alt}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <svg
                  viewBox="0 0 320 180"
                  className="absolute inset-0 w-full h-full opacity-45"
                  aria-hidden="true"
                >
                  <line x1="20" y1="90" x2="300" y2="90" stroke="#94A3B8" strokeWidth="1" />
                  <circle cx="80" cy="90" r="46" fill="none" stroke="#FBBF24" strokeWidth="2" />
                  <path
                    d="M 140 90 Q 175 20, 210 90 T 280 90"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="2.5"
                  />
                </svg>
              )}
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#050C24] via-[#050C24]/55 to-transparent"
                aria-hidden="true"
              />
              <div className="relative z-10">
                <div className="text-base font-bold text-white">{subj}</div>
                <div className="text-[11px] text-slate-300 mt-0.5 line-clamp-1">{meta.subtitle}</div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Interactive STEM Simulation Sandbox */}
      <section className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Interactive {activeSubject} Lab
            </h2>
            <p className="text-xs text-slate-400">
              Adjust real-time parameters to build physical and mathematical intuition for Speed Race questions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onLaunchTraining({ round: 'Mixed', subject: activeSubject })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold whitespace-nowrap"
          >
            Drill {activeSubject} Now
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <StemSimulator subject={activeSubject} />
      </section>

      {/* Curated Study Modules & Formula Sheets */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {modules.map((mod) => (
          <article
            key={mod.id}
            className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-sky-300 font-medium">
                    {mod.subject} · {mod.estimatedMinutes} min study guide
                  </div>
                  <h3 className="font-display text-xl font-bold text-white mt-1">{mod.title}</h3>
                  <p className="text-xs text-slate-400 mt-1">{mod.subtitle}</p>
                </div>
                <BookOpen className="w-5 h-5 text-blue-400 shrink-0" />
              </div>

              <div className="text-sm text-slate-200 leading-relaxed">
                <MathText text={mod.summary} />
              </div>

              {/* Key Formulas */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-amber-300">Essential NSMQ Equations</div>
                {mod.keyFormulas.map((f) => (
                  <div
                    key={f.label}
                    className="p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/20 space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">{f.label}</span>
                      <span className="text-sm text-sky-300">
                        <MathText text={`$${f.latex}$`} />
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      <MathText text={f.note} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Round 4 Trap Callout (clean hairline border, no border-l-4) */}
              <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-400/30 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-rose-300">
                  <span>Common Round 4 Trap</span>
                  <span>Answer: {mod.round4Trap.verdict}</span>
                </div>
                <div className="text-xs text-white italic">
                  “<MathText text={mod.round4Trap.statement} />”
                </div>
                <div className="text-xs text-slate-300 pt-1">
                  <MathText text={mod.round4Trap.reason} />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-400/25 text-xs text-emerald-100 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-emerald-300">Contestant Shortcut: </span>
                  <MathText text={mod.contestantStrategy} />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-blue-500/20 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                <span>{mod.highYieldTopics.slice(0, 2).join(' · ')}</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenArchiveSubject(mod.subject)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:text-white whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                View {mod.subject} Past Questions
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};
