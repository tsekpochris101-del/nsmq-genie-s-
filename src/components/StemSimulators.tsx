import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Subject } from '../types/nsmq';
import { MathText } from './MathText';

interface StemSimulatorProps {
  subject: Subject;
}

export const StemSimulator: React.FC<StemSimulatorProps> = ({ subject }) => {
  if (subject === 'Physics') return <ProjectileSimulator />;
  if (subject === 'Chemistry') return <TitrationSimulator />;
  if (subject === 'Biology') return <BohrEffectSimulator />;
  return <TrigUnitCircleSimulator />;
};

// 1. PHYSICS: PROJECTILE MOTION SIMULATOR
const ProjectileSimulator: React.FC = () => {
  const [velocity, setVelocity] = useState(40);
  const [angle, setAngle] = useState(30);
  const [gravity, setGravity] = useState(10);

  const metrics = useMemo(() => {
    const rad = (angle * Math.PI) / 180;
    const compRad = ((90 - angle) * Math.PI) / 180;
    const range = (velocity * velocity * Math.sin(2 * rad)) / gravity;
    const maxHeight = (velocity * velocity * Math.sin(rad) ** 2) / (2 * gravity);
    const flightTime = (2 * velocity * Math.sin(rad)) / gravity;
    const compHeight = (velocity * velocity * Math.sin(compRad) ** 2) / (2 * gravity);
    return { range, maxHeight, flightTime, compHeight };
  }, [velocity, angle, gravity]);

  // SVG plot dimensions: 560 x 260
  const maxPlotX = 400;
  const maxPlotY = 180;
  const toSvgX = (x: number) => 40 + (x / maxPlotX) * 480;
  const toSvgY = (y: number) => 225 - (y / maxPlotY) * 185;

  const buildPath = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    const tTotal = (2 * velocity * Math.sin(rad)) / gravity;
    const points: string[] = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = (tTotal * i) / steps;
      const x = velocity * Math.cos(rad) * t;
      const y = velocity * Math.sin(rad) * t - 0.5 * gravity * t * t;
      points.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(Math.max(0, y)).toFixed(1)}`);
    }
    return points.join(' ');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-[#091536] border border-blue-500/20 rounded-xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <h3 className="text-base font-semibold text-white">Projectile Trajectory Stage</h3>
            <p className="text-xs text-slate-400">
              <MathText
                text={`Solid cyan: $\\theta = ${angle}^\\circ$ · Dashed amber: complementary $90^\\circ - \\theta = ${90 - angle}^\\circ$`}
              />
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400 tabular-nums">
            {angle === 45 ? 'MAX RANGE (45°)' : 'ACTIVE FLIGHT'}
          </span>
        </div>

        <svg viewBox="0 0 560 250" className="w-full h-56 rounded-lg bg-[#050C24] border border-slate-800/80">
          {/* Grid lines */}
          {[50, 100, 150].map((yVal) => (
            <line
              key={yVal}
              x1="40"
              y1={toSvgY(yVal)}
              x2="530"
              y2={toSvgY(yVal)}
              stroke="#1E293B"
              strokeDasharray="3 3"
            />
          ))}
          {[100, 200, 300, 400].map((xVal) => (
            <line
              key={xVal}
              x1={toSvgX(xVal)}
              y1="25"
              x2={toSvgX(xVal)}
              y2="225"
              stroke="#1E293B"
              strokeDasharray="3 3"
            />
          ))}
          {/* Ground Axis */}
          <line x1="40" y1="225" x2="530" y2="225" stroke="#475569" strokeWidth="1.5" />
          <line x1="40" y1="25" x2="40" y2="225" stroke="#475569" strokeWidth="1.5" />

          {/* Complementary angle trajectory */}
          <path d={buildPath(90 - angle)} fill="none" stroke="#F59E0B" strokeWidth="2" strokeDasharray="5 5" opacity="0.7" />
          {/* Primary trajectory */}
          <path d={buildPath(angle)} fill="none" stroke="#38BDF8" strokeWidth="3" />

          {/* Peak marker */}
          <circle
            cx={toSvgX(metrics.range / 2)}
            cy={toSvgY(metrics.maxHeight)}
            r="4.5"
            fill="#38BDF8"
            stroke="#0F172A"
            strokeWidth="1.5"
          />
          {/* Landing marker */}
          <circle cx={toSvgX(metrics.range)} cy="225" r="4.5" fill="#10B981" />

          <text x="45" y="38" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono">
            H (m)
          </text>
          <text x="490" y="242" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono">
            R (m)
          </text>
        </svg>

        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3">
            <div className="text-xs text-slate-400">Horizontal Range</div>
            <div className="text-lg font-semibold text-white font-mono tabular-nums mt-0.5">
              {metrics.range.toFixed(1)} m
            </div>
          </div>
          <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3">
            <div className="text-xs text-slate-400">Max Height</div>
            <div className="text-lg font-semibold text-sky-400 font-mono tabular-nums mt-0.5">
              {metrics.maxHeight.toFixed(1)} m
            </div>
          </div>
          <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3">
            <div className="text-xs text-slate-400">Time of Flight</div>
            <div className="text-lg font-semibold text-emerald-400 font-mono tabular-nums mt-0.5">
              {metrics.flightTime.toFixed(2)} s
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-[#091536] border border-blue-500/20 rounded-xl p-5 flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-white">Parameters & NSMQ Insight</h4>
          <button
            type="button"
            onClick={() => {
              setVelocity(40);
              setAngle(30);
              setGravity(10);
            }}
            className="inline-flex items-center gap-1.5 text-xs text-blue-300 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-300">
                <MathText text="Initial Speed $u$" />
              </span>
              <span className="font-mono text-sky-300 tabular-nums">{velocity} m/s</span>
            </div>
            <input
              type="range"
              min={15}
              max={60}
              step={1}
              value={velocity}
              onChange={(e) => setVelocity(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-300">
                <MathText text="Launch Angle $\theta$" />
              </span>
              <span className="font-mono text-sky-300 tabular-nums">{angle}°</span>
            </div>
            <input
              type="range"
              min={10}
              max={80}
              step={1}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-300">
                <MathText text="Gravity $g$" />
              </span>
              <span className="font-mono text-sky-300 tabular-nums">{gravity.toFixed(1)} m/s²</span>
            </div>
            <input
              type="range"
              min={1.6}
              max={12}
              step={0.2}
              value={gravity}
              onChange={(e) => setGravity(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </label>
        </div>

        <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3.5 text-xs text-slate-300 leading-relaxed">
          <div className="font-semibold text-amber-300 mb-1">NSMQ Shortcut</div>
          <MathText
            text={`Notice how $${angle}^\\circ$ and $${90 - angle}^\\circ$ land at the exact same range ($${metrics.range.toFixed(1)}\\text{ m}$), while their peak heights differ ($${metrics.maxHeight.toFixed(1)}\\text{ m}$ vs $${metrics.compHeight.toFixed(1)}\\text{ m}$).`}
          />
        </div>
      </div>
    </div>
  );
};

// 2. CHEMISTRY: ACID-BASE TITRATION SIMULATOR
const TitrationSimulator: React.FC = () => {
  const [acidConc, setAcidConc] = useState(0.1);
  const [baseConc, setBaseConc] = useState(0.1);
  const [addedBaseVol, setAddedBaseVol] = useState(25);
  const acidVol = 25; // cm3 fixed

  const calcPh = (vBase: number) => {
    const molesAcid = acidConc * (acidVol / 1000);
    const molesBase = baseConc * (vBase / 1000);
    const totalVol = (acidVol + vBase) / 1000;
    const diff = molesAcid - molesBase;
    if (Math.abs(diff) < 1e-7) return 7.0;
    if (diff > 0) {
      const hPlus = diff / totalVol;
      return Math.max(0, Math.min(14, -Math.log10(hPlus)));
    } else {
      const ohMinus = -diff / totalVol;
      const pOh = -Math.log10(ohMinus);
      return Math.max(0, Math.min(14, 14 - pOh));
    }
  };

  const currentPh = calcPh(addedBaseVol);
  const eqVol = (acidConc * acidVol) / baseConc;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let v = 0; v <= 50; v += 1) {
      const ph = calcPh(v);
      const x = 45 + (v / 50) * 470;
      const y = 215 - (ph / 14) * 180;
      pts.push(`${v === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [acidConc, baseConc]);

  const markerX = 45 + (addedBaseVol / 50) * 470;
  const markerY = 215 - (currentPh / 14) * 180;
  const eqX = 45 + (Math.min(50, eqVol) / 50) * 470;

  const stateLabel =
    currentPh < 6.8 ? 'ACIDIC REGION' : currentPh <= 7.2 ? 'EQUIVALENCE POINT' : 'BASIC REGION';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-[#091536] border border-blue-500/20 rounded-xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <h3 className="text-base font-semibold text-white">Strong Acid – Strong Base Titration Curve</h3>
            <p className="text-xs text-slate-400">
              <MathText text="$25.0\\text{ cm}^3$ HCl titrated against aqueous NaOH" />
            </p>
          </div>
          <span
            className={`text-xs font-mono tabular-nums ${
              currentPh < 6.8 ? 'text-rose-400' : currentPh <= 7.2 ? 'text-emerald-400' : 'text-sky-400'
            }`}
          >
            {stateLabel}
          </span>
        </div>

        <svg viewBox="0 0 560 250" className="w-full h-56 rounded-lg bg-[#050C24] border border-slate-800/80">
          {/* Phenolphthalein indicator band (pH 8.2 - 10.0) */}
          <rect
            x="45"
            y={215 - (10 / 14) * 180}
            width="470"
            height={((10 - 8.2) / 14) * 180}
            fill="#EC4899"
            opacity="0.14"
          />
          <line x1="45" y1={215 - (7 / 14) * 180} x2="515" y2={215 - (7 / 14) * 180} stroke="#334155" strokeDasharray="4 4" />
          <line x1={eqX} y1="30" x2={eqX} y2="215" stroke="#10B981" strokeDasharray="4 4" opacity="0.7" />
          <line x1="45" y1="215" x2="515" y2="215" stroke="#475569" strokeWidth="1.5" />
          <line x1="45" y1="30" x2="45" y2="215" stroke="#475569" strokeWidth="1.5" />

          <path d={curvePath} fill="none" stroke="#38BDF8" strokeWidth="3" />
          <circle cx={markerX} cy={markerY} r="5.5" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.5" />

          <text x="14" y="42" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono">
            pH 14
          </text>
          <text x="14" y="130" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono">
            pH 7
          </text>
          <text x="455" y="238" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono">
            50 cm³
          </text>
        </svg>

        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3">
            <div className="text-xs text-slate-400">Current pH</div>
            <div className="text-lg font-semibold text-white font-mono tabular-nums mt-0.5">
              {currentPh.toFixed(2)}
            </div>
          </div>
          <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3">
            <div className="text-xs text-slate-400">Equivalence Volume</div>
            <div className="text-lg font-semibold text-emerald-400 font-mono tabular-nums mt-0.5">
              {eqVol.toFixed(1)} cm³
            </div>
          </div>
          <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3">
            <div className="text-xs text-slate-400">Phenolphthalein</div>
            <div className="text-sm font-semibold text-pink-300 mt-1">
              {currentPh >= 8.2 ? 'Pink (Alkaline)' : 'Colorless'}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-[#091536] border border-blue-500/20 rounded-xl p-5 flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-white">Burette & Concentration Controls</h4>
          <button
            type="button"
            onClick={() => {
              setAcidConc(0.1);
              setBaseConc(0.1);
              setAddedBaseVol(25);
            }}
            className="inline-flex items-center gap-1.5 text-xs text-blue-300 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-300">Volume of NaOH Added</span>
              <span className="font-mono text-sky-300 tabular-nums">{addedBaseVol.toFixed(1)} cm³</span>
            </div>
            <input
              type="range"
              min={0}
              max={50}
              step={0.5}
              value={addedBaseVol}
              onChange={(e) => setAddedBaseVol(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-300">
                <MathText text="HCl Molarity ($C_a$)" />
              </span>
              <span className="font-mono text-sky-300 tabular-nums">{acidConc.toFixed(2)} mol/dm³</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.2}
              step={0.01}
              value={acidConc}
              onChange={(e) => setAcidConc(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-300">
                <MathText text="NaOH Molarity ($C_b$)" />
              </span>
              <span className="font-mono text-sky-300 tabular-nums">{baseConc.toFixed(2)} mol/dm³</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.2}
              step={0.01}
              value={baseConc}
              onChange={(e) => setBaseConc(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </label>
        </div>

        <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3.5 text-xs text-slate-300 leading-relaxed">
          <div className="font-semibold text-amber-300 mb-1">Titration Rule</div>
          <MathText
            text={`Equivalence occurs when $C_a V_a = C_b V_b$, giving $V_b = ${eqVol.toFixed(1)}\\text{ cm}^3$. The sharp vertical pH jump spans pH 3.5 to 10.5.`}
          />
        </div>
      </div>
    </div>
  );
};

// 3. BIOLOGY: BOHR EFFECT & HEMOGLOBIN OXYGEN DISSOCIATION
const BohrEffectSimulator: React.FC = () => {
  const [pH, setPh] = useState(7.4);
  const [pCo2, setPCo2] = useState(40);

  // Effective P50 shifts right with lower pH and higher pCO2
  const p50 = useMemo(() => {
    const baseP50 = 26.8;
    const phShift = (7.4 - pH) * 28;
    const co2Shift = (pCo2 - 40) * 0.22;
    return Math.max(14, Math.min(48, baseP50 + phShift + co2Shift));
  }, [pH, pCo2]);

  const hillSat = (po2: number, halfSat: number) => {
    const n = 2.7; // cooperativity Hill coefficient
    return (po2 ** n / (po2 ** n + halfSat ** n)) * 100;
  };

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let po2 = 0; po2 <= 100; po2 += 2) {
      const sat = hillSat(po2, p50);
      const x = 45 + (po2 / 100) * 470;
      const y = 215 - (sat / 100) * 180;
      pts.push(`${po2 === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [p50]);

  const refPath = useMemo(() => {
    const pts: string[] = [];
    for (let po2 = 0; po2 <= 100; po2 += 2) {
      const sat = hillSat(po2, 26.8);
      const x = 45 + (po2 / 100) * 470;
      const y = 215 - (sat / 100) * 180;
      pts.push(`${po2 === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const tissueSat = hillSat(40, p50);
  const lungSat = hillSat(100, p50);
  const shiftStatus =
    p50 > 28 ? 'RIGHT SHIFT (ENHANCED UNLOADING)' : p50 < 25 ? 'LEFT SHIFT (HIGHER AFFINITY)' : 'NOMINAL RESTING';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-[#091536] border border-blue-500/20 rounded-xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <h3 className="text-base font-semibold text-white">Hemoglobin Oxygen Dissociation Curve</h3>
            <p className="text-xs text-slate-400">Solid cyan: active state · Dashed slate: normal pH 7.4 reference</p>
          </div>
          <span
            className={`text-xs font-mono tabular-nums ${
              p50 > 28 ? 'text-amber-400' : p50 < 25 ? 'text-sky-400' : 'text-emerald-400'
            }`}
          >
            {shiftStatus}
          </span>
        </div>

        <svg viewBox="0 0 560 250" className="w-full h-56 rounded-lg bg-[#050C24] border border-slate-800/80">
          <line x1="45" y1="215" x2="515" y2="215" stroke="#475569" strokeWidth="1.5" />
          <line x1="45" y1="30" x2="45" y2="215" stroke="#475569" strokeWidth="1.5" />
          <line x1={45 + 0.4 * 470} y1="30" x2={45 + 0.4 * 470} y2="215" stroke="#334155" strokeDasharray="4 4" />

          <path d={refPath} fill="none" stroke="#64748B" strokeWidth="2" strokeDasharray="4 4" />
          <path d={curvePath} fill="none" stroke="#38BDF8" strokeWidth="3" />

          <circle
            cx={45 + 0.4 * 470}
            cy={215 - (tissueSat / 100) * 180}
            r="5"
            fill="#F59E0B"
            stroke="#0F172A"
            strokeWidth="1.5"
          />

          <text x="12" y="42" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono">
            100%
          </text>
          <text x="180" y="238" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono">
            Tissue pO2 (40 mmHg)
          </text>
        </svg>

        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3">
            <div className="text-xs text-slate-400">Alveolar Sat (100 mmHg)</div>
            <div className="text-lg font-semibold text-emerald-400 font-mono tabular-nums mt-0.5">
              {lungSat.toFixed(1)}%
            </div>
          </div>
          <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3">
            <div className="text-xs text-slate-400">Tissue Sat (40 mmHg)</div>
            <div className="text-lg font-semibold text-amber-300 font-mono tabular-nums mt-0.5">
              {tissueSat.toFixed(1)}%
            </div>
          </div>
          <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3">
            <div className="text-xs text-slate-400">P50 Half-Sat</div>
            <div className="text-lg font-semibold text-white font-mono tabular-nums mt-0.5">
              {p50.toFixed(1)} mmHg
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-[#091536] border border-blue-500/20 rounded-xl p-5 flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-white">Metabolic Tissue Conditions</h4>
          <button
            type="button"
            onClick={() => {
              setPh(7.4);
              setPCo2(40);
            }}
            className="inline-flex items-center gap-1.5 text-xs text-blue-300 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-300">Blood pH</span>
              <span className="font-mono text-sky-300 tabular-nums">{pH.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={6.9}
              max={7.6}
              step={0.05}
              value={pH}
              onChange={(e) => setPh(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-300">Partial Pressure CO₂</span>
              <span className="font-mono text-sky-300 tabular-nums">{pCo2} mmHg</span>
            </div>
            <input
              type="range"
              min={20}
              max={80}
              step={2}
              value={pCo2}
              onChange={(e) => setPCo2(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </label>
        </div>

        <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3.5 text-xs text-slate-300 leading-relaxed">
          <div className="font-semibold text-amber-300 mb-1">Bohr Effect Mechanism</div>
          <MathText
            text={`Exercising muscle generates $\\text{CO}_2$ and $\\text{H}^+$ (lower pH), stabilizing T-state hemoglobin and unloading more $\\text{O}_2$ ($\\text{O}_2$ delivered $= ${(lungSat - tissueSat).toFixed(1)}\\%$).`}
          />
        </div>
      </div>
    </div>
  );
};

// 4. MATHEMATICS: TRIGONOMETRY UNIT CIRCLE & WAVE EXPLORER
const TrigUnitCircleSimulator: React.FC = () => {
  const [deg, setDeg] = useState(60);

  const rad = (deg * Math.PI) / 180;
  const cosVal = Math.cos(rad);
  const sinVal = Math.sin(rad);

  const cx = 115;
  const cy = 120;
  const r = 75;
  const px = cx + r * cosVal;
  const py = cy - r * sinVal;

  const wavePath = (fn: (a: number) => number) => {
    const pts: string[] = [];
    for (let d = 0; d <= 360; d += 5) {
      const x = 250 + (d / 360) * 280;
      const y = 120 - fn((d * Math.PI) / 180) * 75;
      pts.push(`${d === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-[#091536] border border-blue-500/20 rounded-xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <h3 className="text-base font-semibold text-white">Unit Circle & Sine/Cosine Projection</h3>
            <p className="text-xs text-slate-400">
              <MathText text="Cyan wave: $\\sin\\theta$ · Amber wave: $\\cos\\theta$" />
            </p>
          </div>
          <span className="text-xs font-mono text-sky-300 tabular-nums">
            QUADRANT {deg < 90 ? 'I' : deg < 180 ? 'II' : deg < 270 ? 'III' : 'IV'}
          </span>
        </div>

        <svg viewBox="0 0 560 240" className="w-full h-56 rounded-lg bg-[#050C24] border border-slate-800/80">
          {/* Unit Circle */}
          <line x1="25" y1={cy} x2="205" y2={cy} stroke="#334155" />
          <line x1={cx} y1="25" x2={cx} y2="215" stroke="#334155" />
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#475569" strokeWidth="1.5" />
          <line x1={cx} y1={cy} x2={px} y2={py} stroke="#F8FAFC" strokeWidth="2" />
          <line x1={px} y1={cy} x2={px} y2={py} stroke="#38BDF8" strokeWidth="2" strokeDasharray="3 3" />
          <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#F59E0B" strokeWidth="2" />
          <circle cx={px} cy={py} r="4.5" fill="#38BDF8" />

          {/* Waves */}
          <line x1="250" y1="120" x2="530" y2="120" stroke="#334155" />
          <path d={wavePath(Math.sin)} fill="none" stroke="#38BDF8" strokeWidth="2.5" />
          <path d={wavePath(Math.cos)} fill="none" stroke="#F59E0B" strokeWidth="2" opacity="0.85" />
          <line
            x1={250 + (deg / 360) * 280}
            y1="30"
            x2={250 + (deg / 360) * 280}
            y2="210"
            stroke="#94A3B8"
            strokeDasharray="3 3"
          />
          <circle cx={250 + (deg / 360) * 280} cy={120 - sinVal * 75} r="4" fill="#38BDF8" />
          <circle cx={250 + (deg / 360) * 280} cy={120 - cosVal * 75} r="4" fill="#F59E0B" />
        </svg>

        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3">
            <div className="text-xs text-slate-400">sin({deg}°)</div>
            <div className="text-lg font-semibold text-sky-400 font-mono tabular-nums mt-0.5">
              {sinVal.toFixed(4)}
            </div>
          </div>
          <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3">
            <div className="text-xs text-slate-400">cos({deg}°)</div>
            <div className="text-lg font-semibold text-amber-300 font-mono tabular-nums mt-0.5">
              {cosVal.toFixed(4)}
            </div>
          </div>
          <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3">
            <div className="text-xs text-slate-400">sin²θ + cos²θ</div>
            <div className="text-lg font-semibold text-emerald-400 font-mono tabular-nums mt-0.5">
              {(sinVal ** 2 + cosVal ** 2).toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-[#091536] border border-blue-500/20 rounded-xl p-5 flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-white">Angle Controls & Special Surds</h4>
          <button
            type="button"
            onClick={() => setDeg(60)}
            className="inline-flex items-center gap-1.5 text-xs text-blue-300 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <label className="block">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-300">
              <MathText text="Angle $\theta$" />
            </span>
            <span className="font-mono text-sky-300 tabular-nums">
              {deg}° ({((deg * Math.PI) / 180).toFixed(2)} rad)
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={360}
            step={5}
            value={deg}
            onChange={(e) => setDeg(Number(e.target.value))}
            className="w-full accent-blue-500 cursor-pointer"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          {[0, 30, 45, 60, 90, 120, 150, 180, 270].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setDeg(preset)}
              className={`px-2.5 py-1.5 text-xs font-mono rounded-md transition-colors ${
                deg === preset
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#0D1D47] text-slate-300 hover:bg-blue-900/60'
              }`}
            >
              {preset}°
            </button>
          ))}
        </div>

        <div className="bg-[#0D1D47] border border-blue-500/20 rounded-lg p-3.5 text-xs text-slate-300 leading-relaxed">
          <div className="font-semibold text-amber-300 mb-1">Double Angle Check</div>
          <MathText
            text={`$\\sin(2\\cdot ${deg}^\\circ) = 2\\sin(${deg}^\\circ)\\cos(${deg}^\\circ) = ${(2 * sinVal * cosVal).toFixed(4)}$.`}
          />
        </div>
      </div>
    </div>
  );
};
