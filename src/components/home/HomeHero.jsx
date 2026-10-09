import React from 'react';
import { motion } from 'framer-motion';

export default function HomeHero() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative text-center"
    >
      <h1 className="font-display text-6xl leading-[0.95] tracking-tight sm:text-7xl md:text-8xl">
        PDF <span className="italic text-primary">Editor</span>
      </h1>
      <p className="mx-auto mt-5 max-w-md text-base text-muted-foreground sm:text-lg">
        Edit, organize and download your PDFs directly in your browser.
      </p>
    </motion.section>
  );
}
