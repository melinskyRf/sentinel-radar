import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import heroRadar from "@/assets/hero-radar.jpg";
import ParticlesCanvas from "./ParticlesCanvas";

const badges = ["Air Defense", "Territorial Surveillance", "Military Grade"];

const logoPlaceholders = ["NATO", "DARPA", "USAF", "NORAD", "SAAB", "THALES"];

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.25, 0.4, 0.25, 1] as [number, number, number, number] },
});

const HeroSection = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 1], [0.6, 0.85]);

  return (
  <section ref={ref} className="relative min-h-screen overflow-hidden bg-background">
    <motion.div className="absolute inset-0 z-0" style={{ y: bgY }}>
      <img
        src={heroRadar}
        alt="Advanced military radar system at night with electronic scanning beams"
        className="w-full h-[120%] object-cover"
      />
      <motion.div className="absolute inset-0 bg-background" style={{ opacity: overlayOpacity }} />
    </motion.div>

    <ParticlesCanvas />

    <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 pt-24 pb-32">
      <motion.div {...fadeUp(0.2)} className="flex flex-wrap justify-center gap-3 mb-10">
        {badges.map((badge) => (
          <span key={badge} className="glass-effect px-4 py-1.5 rounded-full text-xs text-muted-foreground tracking-wide">
            {badge}
          </span>
        ))}
      </motion.div>

      <motion.h1
        {...fadeUp(0.4)}
        className="text-5xl sm:text-6xl md:text-7xl lg:text-[80px] font-bold tracking-tight text-foreground text-center leading-[1.05] max-w-5xl"
      >
        Military-Grade
        <br />
        Radar Systems
      </motion.h1>

      <motion.p
        {...fadeUp(0.6)}
        className="mt-6 text-muted-foreground text-base md:text-lg text-center max-w-xl leading-relaxed"
      >
        Advanced detection and surveillance systems.
        <br />
        Strategic protection powered by cutting-edge technology.
      </motion.p>

      <motion.div {...fadeUp(0.8)} className="flex flex-wrap justify-center gap-4 mt-10">
        <a href="#contact" className="btn-outline-hero px-6 py-3 rounded-full text-sm font-medium transition-opacity hover:opacity-80">
          Request Information
        </a>
        <a href="#contact" className="btn-glass-hero px-6 py-3 rounded-full text-sm font-medium transition-opacity hover:opacity-80">
          Talk to a Specialist
        </a>
      </motion.div>
    </div>

    <div className="relative z-10 pb-12">
      <div className="max-w-5xl mx-auto flex items-center justify-center gap-12 px-6">
        {logoPlaceholders.map((name) => (
          <span key={name} className="text-muted-foreground/40 text-sm font-medium tracking-widest uppercase select-none">
            {name}
          </span>
        ))}
      </div>
    </div>
  </section>
  );
};

export default HeroSection;
