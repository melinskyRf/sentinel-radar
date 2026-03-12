import { motion } from "framer-motion";
import soldiersField from "@/assets/soldiers-radar-field.jpg";
import soldiersOps from "@/assets/soldiers-ops-center.jpg";
import soldiersDeploy from "@/assets/soldiers-deploy-radar.jpg";
import soldiersNaval from "@/assets/soldiers-naval-radar.jpg";

const operations = [
  {
    image: soldiersField,
    title: "Field Operations",
    description: "Tactical radar teams operating mobile systems in forward positions, providing real-time air surveillance for ground forces.",
    tag: "FIELD OPS",
  },
  {
    image: soldiersOps,
    title: "Command Center",
    description: "Multi-screen tactical operations center where operators monitor radar feeds, track contacts, and coordinate air defense response.",
    tag: "C2 CENTER",
  },
  {
    image: soldiersDeploy,
    title: "Rapid Deployment",
    description: "Portable radar systems deployed in under 5 minutes on remote terrain, enabling forward reconnaissance and early-warning capability.",
    tag: "DEPLOY",
  },
  {
    image: soldiersNaval,
    title: "Naval Operations",
    description: "Fleet radar technicians maintaining and operating ship-borne AESA systems for maritime domain awareness and fleet protection.",
    tag: "NAVAL OPS",
  },
];

const OperationsSection = () => (
  <section id="operations" className="relative bg-background py-24 md:py-32 overflow-hidden">
    <div className="absolute top-0 left-0 right-0 h-px bg-border" />

    {/* Subtle bg texture */}
    <div
      className="absolute inset-0 opacity-[0.02] pointer-events-none"
      style={{
        backgroundImage: `radial-gradient(circle, hsl(var(--foreground) / 0.5) 1px, transparent 1px)`,
        backgroundSize: "32px 32px",
      }}
    />

    <div className="relative z-10 max-w-7xl mx-auto px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
        className="text-center mb-16"
      >
        <span className="glass-effect px-4 py-1.5 rounded-full text-xs text-muted-foreground tracking-wide inline-block mb-6">
          In the Field
        </span>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
          Operations in Action
        </h2>
        <p className="mt-4 text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          Our radar systems deployed worldwide, operated by trained military personnel in every domain — land, sea, and air.
        </p>
      </motion.div>

      {/* Main grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {operations.map((op, i) => (
          <motion.div
            key={op.title}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.7, delay: i * 0.12 }}
            whileHover={{ y: -4 }}
            className="group relative glass-effect rounded-2xl overflow-hidden hover:border-foreground/20 transition-all duration-500"
          >
            {/* Image */}
            <div className="relative h-64 md:h-72 overflow-hidden">
              <motion.img
                src={op.image}
                alt={op.title}
                className="w-full h-full object-cover"
                loading="lazy"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />

              {/* Tag */}
              <div className="absolute top-4 left-4">
                <motion.span
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="glass-effect px-3 py-1 rounded-full text-[10px] font-mono text-foreground/70 tracking-widest uppercase"
                >
                  {op.tag}
                </motion.span>
              </div>

              {/* Title overlay */}
              <div className="absolute bottom-4 left-5 right-5">
                <h3 className="text-xl md:text-2xl font-bold text-foreground tracking-tight mb-1">
                  {op.title}
                </h3>
              </div>
            </div>

            {/* Description */}
            <div className="p-5 pt-3">
              <p className="text-muted-foreground text-sm leading-relaxed">
                {op.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Stats bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="mt-12 glass-effect rounded-2xl p-6 md:p-8"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: "24/7", label: "Operational Coverage" },
            { value: "5,000+", label: "Trained Operators" },
            { value: "< 5min", label: "Deployment Time" },
            { value: "99.9%", label: "Mission Success Rate" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.5 + i * 0.1 }}
            >
              <div className="text-2xl md:text-3xl font-bold text-foreground mb-1">{stat.value}</div>
              <span className="text-muted-foreground text-xs tracking-wide">{stat.label}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  </section>
);

export default OperationsSection;
