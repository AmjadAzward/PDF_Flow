import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Combine, Minimize2, Scissors, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function HomeHero({ onUpload }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative text-center"
    >
      <span className="inline-flex items-center gap-2 rounded-full border border-foreground bg-foreground px-3 py-1 text-xs text-background shadow-sm dark:border-border dark:bg-card dark:text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Free · Private · No sign-up
      </span>
      <h1 className="mt-6 font-display text-6xl leading-[0.95] tracking-tight sm:text-7xl md:text-8xl">
        PDF <span className="italic text-primary">Editor</span>
      </h1>
      <p className="mx-auto mt-5 max-w-md text-base text-muted-foreground sm:text-lg">
        Edit, organize and download your PDFs directly in your browser.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        <Button size="lg" onClick={onUpload} className="h-11 gap-2 rounded-xl px-5 shadow-sm">
          <Upload className="h-4 w-4" /> Upload PDF
        </Button>
        <Button asChild size="lg" variant="outline" className="h-11 gap-2 rounded-xl border-foreground bg-foreground px-4 text-background hover:border-primary hover:bg-primary hover:text-primary-foreground dark:border-border dark:bg-card dark:text-foreground">
          <Link to="/merge"><Combine className="h-4 w-4" /> Merge PDFs</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="h-11 gap-2 rounded-xl border-foreground bg-foreground px-4 text-background hover:border-primary hover:bg-primary hover:text-primary-foreground dark:border-border dark:bg-card dark:text-foreground">
          <Link to="/split"><Scissors className="h-4 w-4" /> Split PDF</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="h-11 gap-2 rounded-xl border-foreground bg-foreground px-4 text-background hover:border-primary hover:bg-primary hover:text-primary-foreground dark:border-border dark:bg-card dark:text-foreground">
          <Link to="/compress"><Minimize2 className="h-4 w-4" /> Compress PDF</Link>
        </Button>
      </div>
    </motion.section>
  );
}
