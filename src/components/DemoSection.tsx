import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect, useCallback } from "react";
import {
  AlertTriangle, Shield, Crosshair, Radio, Gauge, Thermometer,
  Zap, Volume2, VolumeX, ZoomIn, ZoomOut, Maximize2, RotateCcw
} from "lucide-react";

/* ── Target data ── */
interface Target {
  id: string;
  x: number;
  y: number;
  size: number;
  speed: number;
  angle: number;
  type: "aircraft" | "drone" | "missile" | "helicopter" | "unknown";
  label: string;
  altitude: string;
  velocity: string;
  heading: number;
  iff: "friendly" | "hostile" | "unknown";
  rcs: string;
  threat: number; // 0-100
}

const generateTargets = (): Target[] => [
  { id: "TGT-01", x: 280, y: 120, size: 6, speed: 0.3, angle: 210, type: "aircraft", label: "F-16C", altitude: "FL350", velocity: "480 kts", heading: 210, iff: "friendly", rcs: "5.0 m²", threat: 10 },
  { id: "TGT-02", x: 140, y: 230, size: 5, speed: 0.15, angle: 45, type: "drone", label: "UAV MQ-9", altitude: "FL180", velocity: "220 kts", heading: 45, iff: "friendly", rcs: "1.2 m²", threat: 5 },
  { id: "TGT-03", x: 310, y: 280, size: 4, speed: 0.6, angle: 160, type: "missile", label: "CM-802", altitude: "FL050", velocity: "920 kts", heading: 160, iff: "hostile", rcs: "0.05 m²", threat: 95 },
  { id: "TGT-04", x: 180, y: 150, size: 5, speed: 0.1, angle: 320, type: "helicopter", label: "AH-64", altitude: "FL020", velocity: "145 kts", heading: 320, iff: "friendly", rcs: "8.0 m²", threat: 15 },
  { id: "TGT-05", x: 250, y: 320, size: 4, speed: 0.25, angle: 90, type: "aircraft", label: "SU-35", altitude: "FL410", velocity: "560 kts", heading: 90, iff: "hostile", rcs: "3.5 m²", threat: 85 },
  { id: "TGT-06", x: 100, y: 310, size: 3, speed: 0.4, angle: 5, type: "drone", label: "TB2", altitude: "FL120", velocity: "130 kts", heading: 5, iff: "hostile", rcs: "0.3 m²", threat: 70 },
  { id: "TGT-07", x: 340, y: 180, size: 3, speed: 0.5, angle: 240, type: "unknown", label: "UNKNOWN", altitude: "FL080", velocity: "350 kts", heading: 240, iff: "unknown", rcs: "0.8 m²", threat: 50 },
  { id: "TGT-08", x: 90, y: 130, size: 4, speed: 0.35, angle: 130, type: "missile", label: "SS-N-27", altitude: "FL010", velocity: "1,100 kts", heading: 130, iff: "hostile", rcs: "0.02 m²", threat: 98 },
];

const radarModes = [
  {
    id: "search",
    label: "Search",
    description: "Full 360° azimuth scan detecting all airborne targets within range. The beam rotates continuously, painting a complete picture of the surrounding airspace every 2 seconds.",
    stats: [
      { label: "Rotation", value: "30 RPM" },
      { label: "Coverage", value: "360°" },
      { label: "Update rate", value: "2s" },
    ],
  },
  {
    id: "track",
    label: "Track",
    description: "Focused beam locks onto identified targets with high-precision tracking. AESA technology steers the beam electronically for instantaneous repositioning between multiple targets.",
    stats: [
      { label: "Precision", value: "0.1°" },
      { label: "Targets", value: "200+" },
      { label: "Latency", value: "< 50ms" },
    ],
  },
  {
    id: "engage",
    label: "Engage",
    description: "Fire-control quality tracking with target illumination for guided missile engagement. Integrated IFF prevents friendly fire incidents.",
    stats: [
      { label: "IFF", value: "Active" },
      { label: "Guidance", value: "CW + Pulse" },
      { label: "Channels", value: "6 simul." },
    ],
  },
  {
    id: "eccm",
    label: "ECCM",
    description: "Electronic Counter-Countermeasures mode activates frequency hopping, sidelobe blanking and adaptive waveform to counter hostile jamming attempts.",
    stats: [
      { label: "Hop Rate", value: "1.2k/s" },
      { label: "Bandwidth", value: "Adaptive" },
      { label: "Resilience", value: "99.4%" },
    ],
  },
  {
    id: "passive",
    label: "Passive",
    description: "Silent mode — zero emissions. Detects targets by analyzing their own radar and communication emissions using ESM receivers.",
    stats: [
      { label: "Emissions", value: "None" },
      { label: "ESM Range", value: "800 km" },
      { label: "Emitter DB", value: "12,000+" },
    ],
  },
];

/* ── Moving targets hook ── */
const useMovingTargets = () => {
  const [targets, setTargets] = useState<Target[]>(generateTargets);

  useEffect(() => {
    const interval = setInterval(() => {
      setTargets((prev) =>
        prev.map((t) => {
          const rad = (t.angle * Math.PI) / 180;
          let nx = t.x + Math.cos(rad) * t.speed;
          let ny = t.y + Math.sin(rad) * t.speed;
          let newAngle = t.angle;
          if (nx < 40 || nx > 360) { newAngle = 180 - newAngle; nx = Math.max(40, Math.min(360, nx)); }
          if (ny < 40 || ny > 360) { newAngle = -newAngle; ny = Math.max(40, Math.min(360, ny)); }
          return { ...t, x: nx, y: ny, angle: newAngle };
        })
      );
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return targets;
};

/* ── Target blip component ── */
const TargetBlip = ({ target, isSelected, onClick, showTrail, showIFF }: {
  target: Target;
  isSelected: boolean;
  onClick: () => void;
  showTrail: boolean;
  showIFF: boolean;
}) => {
  const iffColors: Record<string, string> = {
    friendly: "hsl(142 70% 50%)",
    hostile: "hsl(0 70% 55%)",
    unknown: "hsl(45 80% 55%)",
  };
  const color = showIFF ? iffColors[target.iff] : "hsl(var(--foreground))";

  return (
    <g onClick={onClick} className="cursor-pointer">
      <motion.circle
        cx={target.x} cy={target.y} r={target.size * 2.5}
        fill="none" stroke={color} strokeWidth="0.5"
        initial={{ r: target.size, opacity: 0.6 }}
        animate={{ r: target.size * 3, opacity: 0 }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
      />
      <motion.circle
        cx={target.x} cy={target.y} r={target.size}
        fill={color}
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
      {showTrail && (
        <line
          x1={target.x} y1={target.y}
          x2={target.x + Math.cos((target.heading * Math.PI) / 180) * 20}
          y2={target.y + Math.sin((target.heading * Math.PI) / 180) * 20}
          stroke={color} strokeWidth="1" strokeOpacity="0.3"
        />
      )}
      {(isSelected || showTrail) && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <text x={target.x + 12} y={target.y - 6} fill={color} fontSize="8" fontFamily="monospace" opacity="0.8">
            {target.id}
          </text>
          <text x={target.x + 12} y={target.y + 4} fill={color} fontSize="7" fontFamily="monospace" opacity="0.5">
            {target.label}
          </text>
        </motion.g>
      )}
      {isSelected && (
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          style={{ originX: `${target.x}px`, originY: `${target.y}px`, transformBox: "fill-box" }}
        >
          <circle cx={target.x} cy={target.y} r={target.size * 4} fill="none" stroke={color} strokeWidth="0.8" strokeDasharray="4 4" opacity="0.6" />
        </motion.g>
      )}
    </g>
  );
};

/* ── Radar Display ── */
const RadarDisplay = ({ mode, targets, selectedTarget, onSelectTarget, range, showIFF }: {
  mode: string;
  targets: Target[];
  selectedTarget: string | null;
  onSelectTarget: (id: string | null) => void;
  range: number;
  showIFF: boolean;
}) => {
  const showLabels = mode !== "search";
  const isEngage = mode === "engage";

  const rangeLabels = [
    { r: 50, km: Math.round(range * 0.25) },
    { r: 100, km: Math.round(range * 0.5) },
    { r: 140, km: Math.round(range * 0.7) },
    { r: 175, km: Math.round(range * 0.875) },
  ];

  return (
    <div className="relative w-full aspect-square max-w-lg mx-auto">
      <div className="absolute inset-0 rounded-full" style={{ boxShadow: "inset 0 0 120px hsl(var(--foreground) / 0.05), 0 0 60px hsl(var(--foreground) / 0.03)" }} />

      <svg viewBox="0 0 400 400" className="w-full h-full">
        <defs>
          <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(var(--foreground))" stopOpacity="0.04" />
            <stop offset="100%" stopColor="hsl(var(--foreground))" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="200" cy="200" r="200" fill="url(#radarGlow)" />

        {[50, 100, 140, 175, 200].map((r) => (
          <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="hsl(var(--foreground))" strokeOpacity="0.07" strokeWidth="0.5" />
        ))}
        {rangeLabels.map((ring) => (
          <text key={ring.r} x={205} y={200 - ring.r + 3} fill="hsl(var(--foreground))" fontSize="6" fontFamily="monospace" opacity="0.25">
            {ring.km}km
          </text>
        ))}

        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <g key={deg}>
              <line
                x1={200 + Math.cos(rad) * 30} y1={200 - Math.sin(rad) * 30}
                x2={200 + Math.cos(rad) * 200} y2={200 - Math.sin(rad) * 200}
                stroke="hsl(var(--foreground))" strokeOpacity={deg % 90 === 0 ? "0.08" : "0.03"} strokeWidth="0.5"
              />
              {deg % 90 === 0 && (
                <text x={200 + Math.cos(rad) * 190} y={200 - Math.sin(rad) * 190 + 3}
                  fill="hsl(var(--foreground))" fontSize="7" fontFamily="monospace" textAnchor="middle" opacity="0.3"
                >
                  {["E", "", "N", "", "W", "", "S", ""][deg / 45] || `${deg}°`}
                </text>
              )}
            </g>
          );
        })}

        {targets.map((target) => (
          <TargetBlip
            key={target.id}
            target={target}
            isSelected={selectedTarget === target.id}
            onClick={() => onSelectTarget(selectedTarget === target.id ? null : target.id)}
            showTrail={showLabels}
            showIFF={showIFF}
          />
        ))}

        {isEngage && selectedTarget && (() => {
          const t = targets.find((tg) => tg.id === selectedTarget);
          if (!t) return null;
          return (
            <motion.line
              x1="200" y1="200" x2={t.x} y2={t.y}
              stroke="hsl(0 70% 55%)" strokeWidth="1" strokeDasharray="6 3"
              animate={{ strokeOpacity: [0.15, 0.5, 0.15] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
          );
        })()}
      </svg>

      {mode === "search" && (
        <div className="absolute inset-0 rounded-full overflow-hidden">
          <motion.div className="absolute inset-0" animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}>
            <div className="absolute top-1/2 left-1/2 w-1/2 h-[1.5px] origin-left"
              style={{ background: "linear-gradient(90deg, hsl(var(--foreground) / 0.7), transparent)" }}
            />
          </motion.div>
        </div>
      )}

      {mode === "eccm" && (
        <motion.div className="absolute inset-0 rounded-full border border-foreground/10"
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        />
      )}

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="w-2 h-2 rounded-full bg-foreground/60" />
      </div>

      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 400">
        <path d="M 20 40 L 20 20 L 40 20" fill="none" stroke="hsl(var(--foreground))" strokeOpacity="0.15" strokeWidth="1" />
        <path d="M 360 20 L 380 20 L 380 40" fill="none" stroke="hsl(var(--foreground))" strokeOpacity="0.15" strokeWidth="1" />
        <path d="M 20 360 L 20 380 L 40 380" fill="none" stroke="hsl(var(--foreground))" strokeOpacity="0.15" strokeWidth="1" />
        <path d="M 360 380 L 380 380 L 380 360" fill="none" stroke="hsl(var(--foreground))" strokeOpacity="0.15" strokeWidth="1" />
      </svg>

      <div className="absolute top-3 left-4">
        <span className="text-[9px] font-mono text-foreground/30 tracking-wider">RADAR SYS v4.2.1</span>
      </div>
      <div className="absolute top-3 right-4 text-right">
        <motion.span className="text-[9px] font-mono text-foreground/30 tracking-wider"
          animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 2, repeat: Infinity }}
        >
          {mode === "search" ? "● SCANNING" : mode === "track" ? "● TRACKING" : mode === "engage" ? "● ENGAGED" : mode === "eccm" ? "● ECCM ACTIVE" : "● PASSIVE LISTEN"}
        </motion.span>
      </div>
      <div className="absolute bottom-3 left-4">
        <span className="text-[9px] font-mono text-foreground/25">{targets.length} CONTACTS</span>
      </div>
      <div className="absolute bottom-3 right-4">
        <span className="text-[9px] font-mono text-foreground/25">R: {range} KM</span>
      </div>
    </div>
  );
};

/* ── Target Info Panel ── */
const TargetInfoPanel = ({ target }: { target: Target | null }) => {
  const iffLabel: Record<string, string> = { friendly: "FRIENDLY", hostile: "HOSTILE", unknown: "UNKNOWN" };
  const iffColor: Record<string, string> = { friendly: "text-emerald-400", hostile: "text-red-400", unknown: "text-amber-400" };

  return (
    <AnimatePresence mode="wait">
      {target && (
        <motion.div key={target.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}
          className="glass-effect rounded-xl p-4 overflow-hidden"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <motion.div className="w-2 h-2 rounded-full bg-foreground" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} />
              <span className="text-xs font-mono text-foreground/80">{target.id}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-mono uppercase ${iffColor[target.iff]}`}>{iffLabel[target.iff]}</span>
              <span className="text-[10px] font-mono text-muted-foreground uppercase px-2 py-0.5 glass-effect rounded">{target.type}</span>
            </div>
          </div>
          <div className="text-sm font-semibold text-foreground mb-2">{target.label}</div>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {[
              { label: "ALT", value: target.altitude },
              { label: "SPD", value: target.velocity },
              { label: "HDG", value: `${target.heading}°` },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <span className="text-[9px] text-muted-foreground uppercase tracking-wider block">{item.label}</span>
                <span className="text-xs font-semibold text-foreground font-mono">{item.value}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-secondary/50 rounded-lg px-3 py-2">
              <span className="text-[9px] text-muted-foreground uppercase tracking-wider block">RCS</span>
              <span className="text-xs font-semibold text-foreground font-mono">{target.rcs}</span>
            </div>
            <div className="bg-secondary/50 rounded-lg px-3 py-2">
              <span className="text-[9px] text-muted-foreground uppercase tracking-wider block">Threat Level</span>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-semibold font-mono ${target.threat >= 80 ? "text-red-400" : target.threat >= 40 ? "text-amber-400" : "text-emerald-400"}`}>
                  {target.threat}%
                </span>
                <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${target.threat >= 80 ? "bg-red-400" : target.threat >= 40 ? "bg-amber-400" : "bg-emerald-400"}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${target.threat}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* ── Threat Summary ── */
const ThreatSummary = ({ targets }: { targets: Target[] }) => {
  const hostile = targets.filter(t => t.iff === "hostile").length;
  const friendly = targets.filter(t => t.iff === "friendly").length;
  const unknown = targets.filter(t => t.iff === "unknown").length;
  const highThreat = targets.filter(t => t.threat >= 80).length;

  return (
    <div className="glass-effect rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle className="w-4 h-4 text-foreground/60" />
        <span className="text-xs font-semibold text-foreground uppercase tracking-wider">Threat Assessment</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: "Hostile", value: hostile, color: "text-red-400" },
          { label: "Friendly", value: friendly, color: "text-emerald-400" },
          { label: "Unknown", value: unknown, color: "text-amber-400" },
          { label: "Critical", value: highThreat, color: "text-red-400" },
        ].map((item) => (
          <div key={item.label} className="text-center">
            <span className={`text-lg font-bold font-mono ${item.color}`}>{item.value}</span>
            <span className="text-[9px] text-muted-foreground block uppercase tracking-wider">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── System Performance ── */
const SystemPerformance = () => {
  const [metrics, setMetrics] = useState({
    cpu: 42, ram: 68, temp: 57, power: 85, signal: 94, uptime: "47d 12h",
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        cpu: Math.min(99, Math.max(30, prev.cpu + (Math.random() - 0.5) * 8)),
        ram: Math.min(95, Math.max(50, prev.ram + (Math.random() - 0.5) * 4)),
        temp: Math.min(75, Math.max(45, prev.temp + (Math.random() - 0.5) * 3)),
        signal: Math.min(100, Math.max(85, prev.signal + (Math.random() - 0.5) * 4)),
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const bars = [
    { label: "CPU Load", value: metrics.cpu, icon: Gauge, unit: "%" },
    { label: "Memory", value: metrics.ram, icon: Zap, unit: "%" },
    { label: "Temperature", value: metrics.temp, icon: Thermometer, unit: "°C" },
    { label: "Signal Quality", value: metrics.signal, icon: Radio, unit: "%" },
  ];

  return (
    <div className="glass-effect rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-foreground/60" />
          <span className="text-xs font-semibold text-foreground uppercase tracking-wider">System Status</span>
        </div>
        <span className="text-[9px] font-mono text-muted-foreground">UP: {metrics.uptime}</span>
      </div>
      <div className="space-y-2.5">
        {bars.map((bar) => (
          <div key={bar.label} className="flex items-center gap-3">
            <bar.icon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <span className="text-[10px] text-muted-foreground w-20 shrink-0">{bar.label}</span>
            <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${bar.value >= 80 ? "bg-amber-400" : "bg-foreground/50"}`}
                animate={{ width: `${bar.value}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span className="text-[10px] font-mono text-foreground w-10 text-right">{Math.round(bar.value)}{bar.unit}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── Console Log ── */
const ConsoleLog = ({ targets, mode }: { targets: Target[]; mode: string }) => {
  const [logs, setLogs] = useState<string[]>([]);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const t = targets[Math.floor(Math.random() * targets.length)];
      const allMessages: Record<string, string[]> = {
        search: [
          `[SCAN] Contact ${t.id} detected at ${Math.round(Math.sqrt((t.x - 200) ** 2 + (t.y - 200) ** 2) * 2.25)}km`,
          `[SCAN] Bearing ${t.heading}° — ${t.label}`,
          `[IFF] Querying ${t.id}... Response: ${t.iff.toUpperCase()}`,
          `[SCAN] New return signal — RCS ${t.rcs}`,
        ],
        track: [
          `[TRACK] ${t.id} locked — ${t.velocity}`,
          `[TRACK] ${t.label} alt ${t.altitude} hdg ${t.heading}°`,
          `[TRACK] Updating fire solution for ${t.id}`,
          `[TRACK] Threat assessment: ${t.threat}% — ${t.iff}`,
        ],
        engage: [
          `[ENGAGE] Fire control active — ${t.id}`,
          `[ENGAGE] Illuminating ${t.label}`,
          `[ENGAGE] Missile guidance channel allocated`,
          `[ENGAGE] Impact prediction T-${Math.round(Math.random() * 30 + 5)}s`,
        ],
        eccm: [
          `[ECCM] Frequency hop #${Math.round(Math.random() * 9999)} — Clear`,
          `[ECCM] Jamming attempt detected bearing ${Math.round(Math.random() * 360)}°`,
          `[ECCM] Sidelobe blanking activated`,
          `[ECCM] Waveform adapted — maintaining track on ${t.id}`,
        ],
        passive: [
          `[ESM] Emitter detected — ${t.label} at bearing ${t.heading}°`,
          `[ESM] Signal matched: ${t.type} radar emission`,
          `[ESM] Triangulation fix on ${t.id}`,
          `[ESM] New emitter catalogued — Frequency ${(Math.random() * 10 + 2).toFixed(1)} GHz`,
        ],
      };
      const messages = allMessages[mode] || allMessages.search;
      const msg = messages[Math.floor(Math.random() * messages.length)];
      setLogs((prev) => [...prev.slice(-12), msg]);
    }, 1400);
    return () => clearInterval(interval);
  }, [targets, mode]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  return (
    <div ref={logRef} className="glass-effect rounded-xl p-3 h-36 overflow-y-auto font-mono text-[10px] space-y-1 scrollbar-none">
      {logs.map((log, i) => (
        <motion.div key={`${i}-${log}`} initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }}
          className={`leading-relaxed ${log.includes("HOSTILE") || log.includes("Jamming") || log.includes("ENGAGE") ? "text-red-400/60" : "text-muted-foreground/60"}`}
        >
          <span className="text-foreground/40">{`>`}</span> {log}
        </motion.div>
      ))}
      {logs.length === 0 && <span className="text-muted-foreground/30">Awaiting data...</span>}
    </div>
  );
};

/* ── Alert Feed ── */
const AlertFeed = ({ targets }: { targets: Target[] }) => {
  const [alerts, setAlerts] = useState<{ msg: string; severity: "critical" | "warning" | "info"; time: string }[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const hostiles = targets.filter(t => t.iff === "hostile");
      if (hostiles.length === 0) return;
      const t = hostiles[Math.floor(Math.random() * hostiles.length)];
      const types = [
        { msg: `${t.label} closing at ${t.velocity} — intercept in ${Math.round(Math.random() * 60 + 10)}s`, severity: "critical" as const },
        { msg: `IFF interrogation failed for ${t.id}`, severity: "warning" as const },
        { msg: `${t.id} entered restricted zone Alpha`, severity: "critical" as const },
        { msg: `Track quality degraded on ${t.id} — adjusting beam`, severity: "info" as const },
      ];
      const alert = types[Math.floor(Math.random() * types.length)];
      const now = new Date();
      const time = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;
      setAlerts(prev => [...prev.slice(-4), { ...alert, time }]);
    }, 3000);
    return () => clearInterval(interval);
  }, [targets]);

  const severityStyles = {
    critical: "border-l-red-400 bg-red-400/5",
    warning: "border-l-amber-400 bg-amber-400/5",
    info: "border-l-foreground/30 bg-foreground/5",
  };

  return (
    <div className="glass-effect rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.8, repeat: Infinity }}>
          <AlertTriangle className="w-4 h-4 text-red-400" />
        </motion.div>
        <span className="text-xs font-semibold text-foreground uppercase tracking-wider">Live Alerts</span>
      </div>
      <div className="space-y-1.5 max-h-32 overflow-y-auto scrollbar-none">
        <AnimatePresence>
          {alerts.map((alert, i) => (
            <motion.div
              key={`${i}-${alert.time}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className={`border-l-2 ${severityStyles[alert.severity]} rounded-r-lg px-3 py-2`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-muted-foreground font-mono">{alert.time}</span>
                <span className={`text-[9px] uppercase tracking-wider ${alert.severity === "critical" ? "text-red-400" : alert.severity === "warning" ? "text-amber-400" : "text-muted-foreground"}`}>
                  {alert.severity}
                </span>
              </div>
              <p className="text-[11px] text-foreground/70 mt-0.5">{alert.msg}</p>
            </motion.div>
          ))}
        </AnimatePresence>
        {alerts.length === 0 && <span className="text-[10px] text-muted-foreground/30">No active alerts</span>}
      </div>
    </div>
  );
};

/* ── Main Section ── */
const DemoSection = () => {
  const [activeMode, setActiveMode] = useState("search");
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [range, setRange] = useState(450);
  const [showIFF, setShowIFF] = useState(true);
  const targets = useMovingTargets();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  const active = radarModes.find((m) => m.id === activeMode)!;
  const selectedTargetData = targets.find((t) => t.id === selectedTarget) ?? null;

  return (
    <section id="demo" ref={sectionRef} className="relative bg-background py-24 md:py-32 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-border" />

      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: `radial-gradient(circle, hsl(var(--foreground) / 0.4) 1px, transparent 1px)`, backgroundSize: "24px 24px" }}
      />

      <motion.div style={{ y: parallaxY }} className="relative z-10 max-w-7xl mx-auto px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="glass-effect px-4 py-1.5 rounded-full text-xs text-muted-foreground tracking-wide inline-block mb-6">
            Live Demonstration
          </span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
            How It Works
          </h2>
          <p className="mt-4 text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Explore 5 operational modes in real-time. Click targets to inspect threat data, IFF status, and engagement parameters.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
          {/* Radar display — 3 cols */}
          <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
            className="lg:col-span-3 space-y-4"
          >
            <div className="glass-effect rounded-2xl p-6 md:p-8">
              <RadarDisplay mode={activeMode} targets={targets} selectedTarget={selectedTarget} onSelectTarget={setSelectedTarget} range={range} showIFF={showIFF} />
            </div>

            {/* Radar controls bar */}
            <div className="glass-effect rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button onClick={() => setRange(r => Math.max(100, r - 100))} className="glass-effect p-2 rounded-lg hover:bg-foreground/10 transition-colors" title="Zoom In">
                  <ZoomIn className="w-3.5 h-3.5 text-foreground/60" />
                </button>
                <button onClick={() => setRange(r => Math.min(1200, r + 100))} className="glass-effect p-2 rounded-lg hover:bg-foreground/10 transition-colors" title="Zoom Out">
                  <ZoomOut className="w-3.5 h-3.5 text-foreground/60" />
                </button>
                <span className="text-[10px] font-mono text-muted-foreground">{range} km</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowIFF(!showIFF)}
                  className={`glass-effect px-3 py-1.5 rounded-lg text-[10px] font-mono transition-colors ${showIFF ? "text-foreground bg-foreground/10" : "text-muted-foreground"}`}>
                  IFF {showIFF ? "ON" : "OFF"}
                </button>
                <button onClick={() => setRange(450)} className="glass-effect p-2 rounded-lg hover:bg-foreground/10 transition-colors" title="Reset">
                  <RotateCcw className="w-3.5 h-3.5 text-foreground/60" />
                </button>
              </div>
            </div>

            {/* Bottom panels */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ThreatSummary targets={targets} />
              <SystemPerformance />
            </div>
          </motion.div>

          {/* Right panel — 2 cols */}
          <div className="lg:col-span-2 space-y-4">
            {/* Mode tabs */}
            <div className="flex flex-wrap gap-2">
              {radarModes.map((mode) => (
                <motion.button
                  key={mode.id}
                  onClick={() => { setActiveMode(mode.id); setSelectedTarget(null); }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 ${
                    activeMode === mode.id ? "btn-gradient" : "glass-effect text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {mode.label}
                </motion.button>
              ))}
            </div>

            {/* Mode details */}
            <motion.div key={activeMode} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">{active.label} Mode</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{active.description}</p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {active.stats.map((stat, i) => (
                  <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.1 }}
                    className="bg-secondary/50 rounded-lg px-3 py-2.5 border border-transparent hover:border-border transition-colors duration-300"
                  >
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">{stat.label}</span>
                    <span className="text-sm font-semibold text-foreground">{stat.value}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Selected target info */}
            <TargetInfoPanel target={selectedTargetData} />

            {/* Alert feed */}
            <AlertFeed targets={targets} />

            {/* Console log */}
            <ConsoleLog targets={targets} mode={activeMode} />

            {/* Status bar */}
            <div className="flex items-center justify-between glass-effect rounded-lg px-4 py-2">
              <div className="flex items-center gap-2">
                <motion.div className="w-2 h-2 rounded-full bg-foreground" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
                <span className="text-[10px] text-muted-foreground tracking-wide uppercase font-mono">
                  {activeMode === "search" ? "Scanning..." : activeMode === "track" ? `Tracking ${targets.length} contacts` : activeMode === "engage" ? "Weapons free" : activeMode === "eccm" ? "ECCM active — freq hopping" : "Silent listen..."}
                </span>
              </div>
              <span className="text-[10px] text-muted-foreground/50 font-mono">SYS OK</span>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default DemoSection;
