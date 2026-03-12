import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useRef, useState } from "react";
import {
  Shield, Zap, Eye, Radio, Cpu, Satellite, Lock, BarChart3, Wifi, Globe,
  Radar, Target, Waves, AlertTriangle, Layers, ScanLine, Activity, Box,
  Navigation, Gauge, Flame, Search, BrainCircuit, ServerCog, MonitorDot
} from "lucide-react";

/* ───────── DATA ───────── */

const operationModes = [
  {
    id: "surveillance",
    icon: Eye,
    name: "Surveillance Mode",
    desc: "Continuous 360° scanning for early threat detection across the full airspace volume.",
    details: [
      "Automated horizon-to-zenith sweep every 2 seconds",
      "Low-power wide-beam for energy-efficient persistent monitoring",
      "Automatic transition to Track mode upon target detection",
      "Adjustable scan sectors for focused area surveillance",
    ],
  },
  {
    id: "track",
    icon: Target,
    name: "Track-While-Scan",
    desc: "Simultaneous tracking of 1,000+ targets while maintaining full surveillance coverage.",
    details: [
      "Kalman filter-based predictive track maintenance",
      "Automatic track initiation, correlation and deletion",
      "Multi-target engagement support with priority queuing",
      "Track hand-off between networked radar units",
    ],
  },
  {
    id: "fire-control",
    icon: Flame,
    name: "Fire Control Mode",
    desc: "High-precision narrow beam tracking for missile guidance and weapons engagement.",
    details: [
      "Monopulse angle tracking with < 0.1° accuracy",
      "Target illumination for semi-active guided missiles",
      "Time-to-impact computation and kill assessment",
      "Simultaneous engagement of multiple threats",
    ],
  },
  {
    id: "eccm",
    icon: Shield,
    name: "ECCM / Electronic Warfare",
    desc: "Active countermeasures against jamming, spoofing, and electronic interference.",
    details: [
      "Frequency hopping at > 1,000 hops/second",
      "Sidelobe blanking and cancellation",
      "Adaptive waveform selection to defeat repeater jammers",
      "Cognitive electronic warfare with AI-driven response",
    ],
  },
  {
    id: "passive",
    icon: ScanLine,
    name: "Passive Detection Mode",
    desc: "Silent operation that detects targets by analyzing their own electronic emissions.",
    details: [
      "ESM (Electronic Support Measures) integration",
      "Direction-finding triangulation from multiple sensors",
      "Identification of emitter type from signal library",
      "Zero electromagnetic footprint for covert operations",
    ],
  },
  {
    id: "weather",
    icon: Waves,
    name: "Weather / Clutter Mode",
    desc: "Advanced clutter suppression and meteorological data extraction.",
    details: [
      "Doppler processing removes ground/sea clutter",
      "Rain, storm and wind-shear detection overlays",
      "CFAR (Constant False Alarm Rate) adaptive thresholds",
      "MTI (Moving Target Indication) filters",
    ],
  },
];

const detectionCapabilities = [
  {
    icon: Navigation,
    title: "Ballistic Missile Detection",
    range: "1,200 km",
    rcs: "0.1 m²",
    desc: "Theater ballistic missile defense with early-warning track initiation and impact-point prediction.",
  },
  {
    icon: AlertTriangle,
    title: "Stealth Aircraft Detection",
    range: "350 km",
    rcs: "0.01 m²",
    desc: "VHF resonance and multi-static radar fusion for low-observable target detection.",
  },
  {
    icon: Box,
    title: "Micro-Drone Swarm Detection",
    range: "30 km",
    rcs: "0.001 m²",
    desc: "Ku-band micro-Doppler analysis classifies individual UAVs within swarm formations.",
  },
  {
    icon: Waves,
    title: "Sea-Skimming Missile Detection",
    range: "80 km",
    rcs: "0.05 m²",
    desc: "Over-the-horizon and surface-duct propagation detection of anti-ship cruise missiles.",
  },
  {
    icon: Activity,
    title: "Hypersonic Vehicle Tracking",
    range: "600 km",
    rcs: "0.5 m²",
    desc: "High-PRF waveforms track maneuvering hypersonic glide vehicles at Mach 5+.",
  },
  {
    icon: Search,
    title: "Space Object Surveillance",
    range: "2,000 km",
    rcs: "1.0 m²",
    desc: "LEO satellite and debris tracking for space domain awareness and collision avoidance.",
  },
];

const features = [
  {
    icon: Eye,
    title: "Volumetric Detection",
    description: "360° azimuth and 90° elevation scanning with sub-second refresh rates for complete airspace awareness.",
    detail: "Our 3D detection algorithms process over 10 million data points per second, creating a real-time volumetric map of the entire airspace.",
  },
  {
    icon: Zap,
    title: "Electronic Scanning (AESA)",
    description: "Active Electronically Scanned Array technology enables beam steering without mechanical movement.",
    detail: "AESA arrays contain thousands of T/R modules operating independently, allowing simultaneous multi-function operation.",
  },
  {
    icon: Shield,
    title: "Electronic Countermeasures",
    description: "Built-in ECCM capabilities with frequency hopping and adaptive waveform to resist jamming and interference.",
    detail: "Advanced frequency agility with >1000 hops/second and cognitive electronic warfare algorithms that adapt in real-time.",
  },
  {
    icon: Radio,
    title: "Multi-Band Operation",
    description: "Simultaneous operation across S, L, and X bands for optimal detection across all target profiles.",
    detail: "Multi-spectral sensing enables detection of stealth targets by correlating returns across multiple frequency bands.",
  },
  {
    icon: Cpu,
    title: "AI-Powered Classification",
    description: "Deep learning models trained on millions of radar signatures for automatic target recognition and threat assessment.",
    detail: "Neural networks classify targets in <50ms with 99.2% accuracy, distinguishing between aircraft, drones, missiles, and birds.",
  },
  {
    icon: Satellite,
    title: "Satellite Data Fusion",
    description: "Real-time integration with satellite-based surveillance for over-the-horizon awareness and gap coverage.",
    detail: "Fuses data from SBIRS, DSP, and commercial GEOINT satellites for comprehensive battlespace awareness.",
  },
  {
    icon: Lock,
    title: "Cyber-Hardened Architecture",
    description: "Military-grade encryption and intrusion detection systems protect radar networks from cyber warfare attacks.",
    detail: "AES-256 encryption, zero-trust network architecture, and autonomous anomaly detection protect against state-level threats.",
  },
  {
    icon: Wifi,
    title: "Networked Operations",
    description: "Mesh networking enables multiple radar units to operate as a unified sensor grid with shared tracking data.",
    detail: "Link-16, Link-22, and proprietary datalinks enable cooperative engagement with latency under 10ms.",
  },
  {
    icon: BrainCircuit,
    title: "Cognitive Radar Engine",
    description: "Self-adapting radar parameters using reinforcement learning to optimize performance in real-time.",
    detail: "The cognitive engine adjusts PRF, waveform, dwell time and power based on environment and threat assessment automatically.",
  },
  {
    icon: ServerCog,
    title: "Edge Processing Unit",
    description: "Onboard GPU-accelerated compute modules process raw radar data at the antenna, reducing latency to microseconds.",
    detail: "Each antenna module contains a dedicated FPGA + GPU pipeline capable of 120 TFLOPS for real-time signal processing.",
  },
  {
    icon: MonitorDot,
    title: "C2 Integration Suite",
    description: "Plug-and-play integration with NATO and allied command-and-control systems via standardized interfaces.",
    detail: "Supports STANAG 4607/4609, MIL-STD-6016, and custom APIs for seamless interoperability with any C2 architecture.",
  },
  {
    icon: Layers,
    title: "Multi-Layer Defense Fusion",
    description: "Correlates data from short, medium and long-range radars for a unified multi-layer air picture.",
    detail: "Intelligent fusion algorithms eliminate duplicate tracks and provide a single integrated air picture across all defense layers.",
  },
];

const techSpecs = [
  { label: "Processing Power", value: "120 TFLOPS", icon: Cpu },
  { label: "Detection Range", value: "1,200 km", icon: Globe },
  { label: "Track Capacity", value: "1,000+", icon: BarChart3 },
  { label: "Update Rate", value: "< 1s", icon: Zap },
  { label: "Frequency Bands", value: "S/L/X/Ku", icon: Radio },
  { label: "ECCM Agility", value: ">1k hops/s", icon: Shield },
];

/* ───────── COMPONENTS ───────── */

const FeatureCard = ({ feature, index }: { feature: typeof features[0]; index: number }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay: index * 0.06 }}
      whileHover={{ x: 8, transition: { duration: 0.3 } }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="glass-effect rounded-xl p-6 hover:border-foreground/20 transition-all duration-500 group cursor-default"
    >
      <div className="flex items-start gap-5">
        <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center shrink-0 group-hover:bg-foreground/10 transition-colors duration-300">
          <feature.icon className="w-5 h-5 text-foreground" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-foreground mb-1.5">{feature.title}</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
          <motion.div
            initial={false}
            animate={{ height: hovered ? "auto" : 0, opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="text-muted-foreground/70 text-xs leading-relaxed mt-3 pt-3 border-t border-border">
              {feature.detail}
            </p>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

const ModeCard = ({ mode, index }: { mode: typeof operationModes[0]; index: number }) => {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="glass-effect rounded-xl overflow-hidden hover:border-foreground/20 transition-all duration-500"
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-start gap-4 p-5 text-left"
      >
        <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
          <mode.icon className="w-5 h-5 text-foreground" />
        </div>
        <div className="flex-1">
          <h4 className="text-base font-semibold text-foreground">{mode.name}</h4>
          <p className="text-muted-foreground text-sm leading-relaxed mt-1">{mode.desc}</p>
        </div>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.3 }}
          className="text-muted-foreground mt-1 shrink-0"
        >
          ▾
        </motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-0 space-y-2 border-t border-border ml-14">
              {mode.details.map((d, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <span className="text-foreground/40 mt-0.5">▸</span>
                  {d}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ───────── MAIN SECTION ───────── */

const TechnologySection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const lineWidth = useTransform(scrollYProgress, [0.1, 0.5], ["0%", "100%"]);

  return (
    <section id="technology" ref={sectionRef} className="relative bg-background py-24 md:py-32 overflow-hidden">
      {/* Animated accent line */}
      <div className="absolute top-0 left-0 right-0 h-px">
        <motion.div className="h-full bg-foreground/20" style={{ width: lineWidth }} />
      </div>

      <div className="max-w-7xl mx-auto px-6">
        {/* ── PART 1: Core Technology Features ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Left — sticky heading */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className="lg:sticky lg:top-32"
          >
            <span className="glass-effect px-4 py-1.5 rounded-full text-xs text-muted-foreground tracking-wide inline-block mb-6">
              Core Technology
            </span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.1]">
              Engineered
              <br />
              for the
              <br />
              <span className="gradient-border-active">Impossible</span>
            </h2>
            <p className="mt-6 text-muted-foreground text-base md:text-lg max-w-md leading-relaxed">
              Every system integrates decades of research in signal processing,
              electronic warfare, and real-time threat classification.
            </p>

            {/* Tech specs summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-10 grid grid-cols-2 gap-3"
            >
              {techSpecs.map((spec, i) => (
                <motion.div
                  key={spec.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.4 + i * 0.1 }}
                  whileHover={{ scale: 1.03, transition: { duration: 0.2 } }}
                  className="glass-effect rounded-xl p-4 text-center cursor-default"
                >
                  <spec.icon className="w-4 h-4 text-muted-foreground mx-auto mb-2" />
                  <div className="text-xl font-bold text-foreground">{spec.value}</div>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{spec.label}</span>
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="mt-8"
            >
              <a
                href="#contact"
                className="inline-flex items-center gap-2 btn-gradient px-6 py-3 rounded-full text-sm font-medium transition-opacity hover:opacity-90"
              >
                Request Technical Brief
              </a>
            </motion.div>
          </motion.div>

          {/* Right — feature cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {features.map((feature, i) => (
              <FeatureCard key={feature.title} feature={feature} index={i} />
            ))}
          </div>
        </div>

        {/* ── DIVIDER ── */}
        <div className="my-24 md:my-32 h-px bg-border" />

        {/* ── PART 2: Operation Modes ── */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <span className="glass-effect px-4 py-1.5 rounded-full text-xs text-muted-foreground tracking-wide inline-block mb-6">
            Operation Modes
          </span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
            How It Works
          </h2>
          <p className="mt-4 text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Six distinct operational modes allow each radar to adapt dynamically to the mission profile — from silent passive listening to active fire control engagement.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto">
          {operationModes.map((mode, i) => (
            <ModeCard key={mode.id} mode={mode} index={i} />
          ))}
        </div>

        {/* ── DIVIDER ── */}
        <div className="my-24 md:my-32 h-px bg-border" />

        {/* ── PART 3: Detection Capabilities ── */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <span className="glass-effect px-4 py-1.5 rounded-full text-xs text-muted-foreground tracking-wide inline-block mb-6">
            Detection Matrix
          </span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
            What We Detect
          </h2>
          <p className="mt-4 text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            From micro-drones to ballistic missiles, our radar systems provide layered detection across the full threat spectrum.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
          {detectionCapabilities.map((cap, i) => (
            <motion.div
              key={cap.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -6, transition: { duration: 0.3 } }}
              className="glass-effect rounded-xl p-6 hover:border-foreground/20 transition-all duration-500 group"
            >
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center mb-4 group-hover:bg-foreground/10 transition-colors duration-300">
                <cap.icon className="w-5 h-5 text-foreground" />
              </div>
              <h4 className="text-base font-semibold text-foreground mb-2">{cap.title}</h4>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">{cap.desc}</p>
              <div className="flex gap-3">
                <div className="bg-secondary/50 rounded-lg px-3 py-2 flex-1">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Range</span>
                  <span className="text-sm font-semibold text-foreground">{cap.range}</span>
                </div>
                <div className="bg-secondary/50 rounded-lg px-3 py-2 flex-1">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Min RCS</span>
                  <span className="text-sm font-semibold text-foreground">{cap.rcs}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── PART 4: Technical Process ── */}
        <div className="my-24 md:my-32 h-px bg-border" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <span className="glass-effect px-4 py-1.5 rounded-full text-xs text-muted-foreground tracking-wide inline-block mb-6">
            Signal Pipeline
          </span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
            From Signal to Decision
          </h2>
          <p className="mt-4 text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            The complete radar processing pipeline — from electromagnetic pulse to operator display — in under 50 milliseconds.
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          {[
            { step: "01", title: "Waveform Generation", desc: "Digital waveform synthesizers generate complex pulse-coded and frequency-modulated waveforms optimized for the current operational mode.", icon: Gauge },
            { step: "02", title: "Transmission & Illumination", desc: "AESA T/R modules beam-steer electronically, illuminating target volumes with shaped beams at multiple frequencies simultaneously.", icon: Radar },
            { step: "03", title: "Echo Reception & Filtering", desc: "Returned echoes are captured, digitized at 14-bit resolution, and processed through matched filters and Doppler banks.", icon: Activity },
            { step: "04", title: "Clutter Suppression", desc: "CFAR algorithms, MTI filters, and STAP (Space-Time Adaptive Processing) remove ground clutter, weather, and multipath interference.", icon: Waves },
            { step: "05", title: "Target Detection & Tracking", desc: "Detection algorithms extract targets, initiate tracks, and feed Kalman filters for predictive trajectory estimation.", icon: Target },
            { step: "06", title: "AI Classification & Threat Assessment", desc: "Deep neural networks classify each track by type, intent, and threat level, providing operators with actionable intelligence.", icon: BrainCircuit },
          ].map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="flex gap-6 mb-8 last:mb-0 group"
            >
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center shrink-0 group-hover:bg-foreground/10 transition-colors duration-300">
                  <item.icon className="w-5 h-5 text-foreground" />
                </div>
                {i < 5 && <div className="w-px flex-1 bg-border mt-2" />}
              </div>
              <div className="pb-8">
                <span className="text-xs text-muted-foreground font-mono tracking-wider">STEP {item.step}</span>
                <h4 className="text-lg font-semibold text-foreground mt-1">{item.title}</h4>
                <p className="text-muted-foreground text-sm leading-relaxed mt-1">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechnologySection;
