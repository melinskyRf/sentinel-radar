import { motion } from "framer-motion";

const ContactSection = () => (
  <section id="contact" className="relative bg-background py-24 md:py-32 overflow-hidden">
    <div className="absolute top-0 left-0 right-0 h-px bg-border" />

    {/* Background glow */}
    <div
      className="absolute inset-0 pointer-events-none"
      style={{ background: "radial-gradient(ellipse 60% 40% at 50% 60%, hsl(var(--foreground) / 0.03), transparent)" }}
    />

    <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.7 }}
      >
        <span className="glass-effect px-4 py-1.5 rounded-full text-xs text-muted-foreground tracking-wide inline-block mb-6">
          Get in Touch
        </span>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-4">
          Ready to Deploy?
        </h2>
        <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto leading-relaxed mb-10">
          Contact our defense specialists for classified briefings, system demonstrations, and procurement inquiries.
        </p>
      </motion.div>

      <motion.form
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="space-y-4 text-left"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Full Name"
            className="w-full glass-effect rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground/20 transition-all"
          />
          <input
            type="text"
            placeholder="Organization"
            className="w-full glass-effect rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground/20 transition-all"
          />
        </div>
        <input
          type="email"
          placeholder="Email Address"
          className="w-full glass-effect rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground/20 transition-all"
        />
        <textarea
          placeholder="Describe your operational requirements..."
          rows={4}
          className="w-full glass-effect rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground/20 transition-all resize-none"
        />
        <motion.button
          type="submit"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full btn-gradient py-3 rounded-full text-sm font-medium transition-opacity hover:opacity-90"
        >
          Submit Inquiry
        </motion.button>
      </motion.form>
    </div>
  </section>
);

export default ContactSection;
