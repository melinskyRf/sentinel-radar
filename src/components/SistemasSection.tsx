import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useRef, useState } from "react";
import { ChevronDown, Crosshair, Radar, Shield, Zap, Waves, Target } from "lucide-react";
import radarPhased from "@/assets/radar-phased-array.jpg";
import radarSurveillance from "@/assets/radar-surveillance.jpg";
import radarMobile from "@/assets/radar-mobile.jpg";
import radarNaval from "@/assets/radar-naval.jpg";
import radarCounterDrone from "@/assets/radar-counter-drone.jpg";
import radarGroundDefense from "@/assets/radar-ground-defense.jpg";

const categories = [
  { id: "all", label: "All Systems" },
  { id: "air", label: "Air Defense" },
  { id: "naval", label: "Naval" },
  { id: "tactical", label: "Tactical" },
  { id: "special", label: "Specialized" },
];

const systems = [
  {
    name: "SENTINEL-3D",
    category: "3D Phased Array",
    filterTag: "air",
    image: radarPhased,
    description: "Phased array radar with 360° volumetric coverage for medium and long-range air defense.",
    specs: [
      { label: "Range", value: "450 km" },
      { label: "Simultaneous targets", value: "200+" },
      { label: "Frequency", value: "S-Band" },
      { label: "Scan time", value: "< 2s" },
    ],
    capabilities: [
      "Multi-target tracking with automatic threat prioritization",
      "Integrated IFF (Identification Friend or Foe) Mode 5",
      "Weather-resistant operation in extreme conditions",
      "Networked datalink for multi-radar fusion",
    ],
    status: "Operational",
    statusColor: "text-emerald-400",
  },
  {
    name: "VIGIL-LR",
    category: "Long-Range Surveillance",
    filterTag: "air",
    image: radarSurveillance,
    description: "Territorial surveillance system with high-resolution aerial target detection at extreme distances.",
    specs: [
      { label: "Range", value: "800 km" },
      { label: "Max altitude", value: "30,000 m" },
      { label: "Frequency", value: "L-Band" },
      { label: "Angular precision", value: "0.15°" },
    ],
    capabilities: [
      "Ballistic missile early-warning detection",
      "Space object tracking capability",
      "Low-probability-of-intercept (LPI) waveforms",
      "Automatic track initiation with AI classification",
    ],
    status: "Operational",
    statusColor: "text-emerald-400",
  },
  {
    name: "TACTIC-MR",
    category: "Mobile Tactical Radar",
    filterTag: "tactical",
    image: radarMobile,
    description: "Compact tactical radar mounted on armored vehicles for short-range air defense in the field.",
    specs: [
      { label: "Range", value: "120 km" },
      { label: "Deploy time", value: "< 5 min" },
      { label: "Frequency", value: "X-Band" },
      { label: "Tracking", value: "100 targets" },
    ],
    capabilities: [
      "Rapid deploy/stow for shoot-and-scoot operations",
      "On-the-move scanning capability",
      "Integrated GPS/INS navigation",
      "NBC (Nuclear, Biological, Chemical) sealed enclosure",
    ],
    status: "Operational",
    statusColor: "text-emerald-400",
  },
  {
    name: "AEGIS-NV",
    category: "Naval AESA Radar",
    filterTag: "naval",
    image: radarNaval,
    description: "Multi-panel naval radar system with active electronic scanning for fleet protection.",
    specs: [
      { label: "Range", value: "600 km" },
      { label: "Coverage", value: "360° / 90° elev." },
      { label: "Frequency", value: "S/X-Band" },
      { label: "Targets", value: "500+" },
    ],
    capabilities: [
      "Sea-skimming anti-ship missile detection",
      "Simultaneous air and surface tracking",
      "Cooperative engagement capability (CEC)",
      "Integrated fire control for SM-2/SM-6 missiles",
    ],
    status: "Operational",
    statusColor: "text-emerald-400",
  },
  {
    name: "HAWK-CD",
    category: "Counter-Drone System",
    filterTag: "special",
    image: radarCounterDrone,
    description: "Specialized radar for detecting, tracking and classifying small UAVs and low-observable aerial threats at short range.",
    specs: [
      { label: "Range", value: "30 km" },
      { label: "Min RCS", value: "0.001 m²" },
      { label: "Frequency", value: "Ku-Band" },
      { label: "Classification", value: "AI-powered" },
    ],
    capabilities: [
      "Micro-Doppler analysis for drone classification",
      "Swarm detection and tracking algorithms",
      "Integration with C-UAS effectors (jammers, lasers)",
      "Real-time drone fingerprint database matching",
    ],
    status: "New",
    statusColor: "text-amber-400",
  },
  {
    name: "FORTRESS-GD",
    category: "Ground Defense Array",
    filterTag: "air",
    image: radarGroundDefense,
    description: "Heavy-duty mobile ground-based air defense radar with multi-layered threat assessment and ballistic missile tracking.",
    specs: [
      { label: "Range", value: "1,200 km" },
      { label: "Tracking", value: "1,000+ targets" },
      { label: "Frequency", value: "UHF/VHF" },
      { label: "Mobility", value: "Self-propelled" },
    ],
    capabilities: [
      "Theater ballistic missile defense (TBMD)",
      "Stealth aircraft detection via VHF resonance",
      "Multi-sensor data fusion hub",
      "Hardened against EMP and cyber attacks",
    ],
    status: "New",
    statusColor: "text-amber-400",
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.7, delay: i * 0.1, ease: [0.25, 0.4, 0.25, 1] as [number, number, number, number] },
  }),
  exit: { opacity: 0, y: 20, scale: 0.95, transition: { duration: 0.3 } },
};

const RadarScanline = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-[0.03]">
    <motion.div
      className="absolute w-full h-[2px] bg-foreground"
      initial={{ top: "0%" }}
      animate={{ top: "100%" }}
      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
    />
  </div>
);

const GridBackground = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden">
    <div
      className="absolute inset-0 opacity-[0.04]"
      style={{
        backgroundImage: `linear-gradient(hsl(var(--foreground) / 0.3) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground) / 0.3) 1px, transparent 1px)`,
        backgroundSize: "60px 60px",
      }}
    />
    <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 80% 50% at 50% 50%, hsl(var(--foreground) / 0.03), transparent)` }} />
    <motion.div
      className="absolute w-[500px] h-[500px] rounded-full"
      style={{ background: "radial-gradient(circle, hsl(var(--foreground) / 0.04), transparent 70%)" }}
      animate={{ x: [0, 80, 0], y: [0, -60, 0] }}
      transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      initial={{ top: "10%", left: "-10%" }}
    />
  </div>
);

/* Expandable Card */
const SystemCard = ({ system, index }: { system: typeof systems[0]; index: number }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      layout
      whileHover={{ y: -6, transition: { duration: 0.3 } }}
      className="group glass-effect rounded-2xl overflow-hidden hover:border-foreground/20 transition-all duration-500 hover:shadow-[0_0_40px_-10px_hsl(var(--foreground)/0.1)]"
    >
      <div className="relative h-56 overflow-hidden">
        <motion.img
          src={system.image}
          alt={system.name}
          className="w-full h-full object-cover"
          loading="lazy"
          whileHover={{ scale: 1.08 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/[0.02] transition-colors duration-700" />

        {/* Status badge */}
        <div className="absolute top-4 right-4">
          <span className={`glass-effect px-3 py-1 rounded-full text-[10px] font-mono ${system.statusColor} tracking-wider uppercase flex items-center gap-1.5`}>
            <motion.span
              className={`w-1.5 h-1.5 rounded-full ${system.status === "New" ? "bg-amber-400" : "bg-emerald-400"}`}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            {system.status}
          </span>
        </div>

        <div className="absolute bottom-4 left-5">
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: index * 0.1 + 0.2 }}
            className="text-xs text-muted-foreground tracking-widest uppercase"
          >
            {system.category}
          </motion.span>
          <h3 className="text-2xl font-bold text-foreground tracking-tight">{system.name}</h3>
        </div>
      </div>

      <div className="p-5 pt-3">
        <p className="text-muted-foreground text-sm leading-relaxed mb-5">{system.description}</p>

        {/* Specs */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {system.specs.map((spec, si) => (
            <motion.div
              key={spec.label}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.3 + si * 0.08 }}
              className="bg-secondary/50 rounded-lg px-3 py-2.5 border border-transparent hover:border-border transition-colors duration-300"
            >
              <span className="text-[11px] text-muted-foreground uppercase tracking-wider block">{spec.label}</span>
              <span className="text-sm font-semibold text-foreground">{spec.value}</span>
            </motion.div>
          ))}
        </div>

        {/* Expand button */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-center gap-2 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors duration-300 group/btn"
        >
          <span className="tracking-wide uppercase">{expanded ? "Less Details" : "View Capabilities"}</span>
          <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.3 }}>
            <ChevronDown className="w-3.5 h-3.5" />
          </motion.span>
        </button>

        {/* Expanded capabilities */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="pt-4 border-t border-border mt-2 space-y-2.5">
                {system.capabilities.map((cap, ci) => (
                  <motion.div
                    key={ci}
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: ci * 0.08 }}
                    className="flex items-start gap-2.5"
                  >
                    <Crosshair className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
                    <span className="text-sm text-muted-foreground leading-relaxed">{cap}</span>
                  </motion.div>
                ))}
              </div>

              {/* Quick action buttons */}
              <div className="flex gap-3 mt-5">
                <a href="#contact" className="flex-1 btn-gradient py-2.5 rounded-lg text-xs font-medium text-center transition-opacity hover:opacity-90">
                  Request Specs
                </a>
                <a href="#demo" className="flex-1 glass-effect py-2.5 rounded-lg text-xs font-medium text-center text-muted-foreground hover:text-foreground transition-colors">
                  View Demo
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

const SistemasSection = () => {
  const [activeFilter, setActiveFilter] = useState("all");
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);

  const filteredSystems = activeFilter === "all"
    ? systems
    : systems.filter((s) => s.filterTag === activeFilter);

  return (
    <section id="systems" ref={sectionRef} className="relative bg-background py-24 md:py-32 overflow-hidden">
      <GridBackground />
      <RadarScanline />
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-background to-transparent z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-10 pointer-events-none" />

      <motion.div style={{ y: bgY }} className="relative z-20 max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="glass-effect px-4 py-1.5 rounded-full text-xs text-muted-foreground tracking-wide inline-block mb-6"
          >
            Product Line
          </motion.span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
            Radar Systems
          </h2>
          <p className="mt-4 text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Detection and surveillance platforms engineered for the most demanding operational scenarios.
          </p>
        </motion.div>

        {/* Filter tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-wrap justify-center gap-2 mb-12"
        >
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveFilter(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-all duration-300 ${
                activeFilter === cat.id
                  ? "btn-gradient"
                  : "glass-effect text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </motion.div>

        {/* System count */}
        <div className="flex items-center justify-between mb-6">
          <span className="text-xs text-muted-foreground font-mono tracking-wider">
            {filteredSystems.length} SYSTEM{filteredSystems.length !== 1 ? "S" : ""} FOUND
          </span>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Operational
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> New
            </span>
          </div>
        </div>

        {/* Cards grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredSystems.map((system, i) => (
              <SystemCard key={system.name} system={system} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Capabilities summary bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-16 glass-effect rounded-2xl p-6 md:p-8"
        >
          <div className="text-center mb-6">
            <h3 className="text-lg font-semibold text-foreground mb-1">Platform Capabilities</h3>
            <p className="text-xs text-muted-foreground">Integrated across all radar systems</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { icon: Radar, label: "AESA Technology", desc: "Electronic scanning" },
              { icon: Shield, label: "ECCM Suite", desc: "Anti-jamming" },
              { icon: Target, label: "Auto Tracking", desc: "AI-powered" },
              { icon: Zap, label: "Quick Deploy", desc: "< 5 minutes" },
              { icon: Waves, label: "Multi-Band", desc: "S/L/X/Ku" },
              { icon: Crosshair, label: "Fire Control", desc: "Missile guidance" },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.4 + i * 0.08 }}
                whileHover={{ y: -3, transition: { duration: 0.2 } }}
                className="text-center p-3 rounded-xl bg-secondary/30 border border-transparent hover:border-border transition-all duration-300 cursor-default"
              >
                <item.icon className="w-5 h-5 text-foreground/60 mx-auto mb-2" />
                <span className="text-xs font-medium text-foreground block">{item.label}</span>
                <span className="text-[10px] text-muted-foreground">{item.desc}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default SistemasSection;
