import React from 'react';
import { motion } from 'framer-motion';

export default function HomeHero() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative text-center"
    >
      <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/85 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
        <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_3px_hsl(160_84%_39%/0.18)]" />
        100% browser-local &middot; No account required
      </div>

      <h1 className="mt-6 font-display text-6xl leading-[0.94] tracking-[-0.02em] sm:text-7xl md:text-8xl">
        PDF <span className="italic text-primary dark:text-orange-400">Flow</span>
      </h1>

      <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
        Edit, merge, split, compress, sign and redact PDFs right in your browser.
        Fast, free, and completely private.
      </p>
    </motion.section>
  );
}
