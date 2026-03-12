import { motion } from "framer-motion";

const Footer = () => (
  <footer className="relative bg-background border-t border-border py-12">
    <div className="max-w-7xl mx-auto px-6">
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="flex flex-col md:flex-row items-center justify-between gap-6"
      >
        <span className="text-foreground font-medium tracking-tight text-lg">SentinelRadar</span>
        <div className="flex items-center gap-8">
          {["Systems", "Technology", "About", "Contact"].map((link) => (
            <a
              key={link}
              href={`#${link.toLowerCase()}`}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {link}
            </a>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} SentinelRadar. All rights reserved.
        </span>
      </motion.div>
    </div>
  </footer>
);

export default Footer;
