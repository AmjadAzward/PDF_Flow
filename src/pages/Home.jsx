import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import SiteHeader from '@/components/common/SiteHeader';
import PrivacyNote from '@/components/common/PrivacyNote';
import ProcessingModal from '@/components/common/ProcessingModal';
import HomeHero from '@/components/home/HomeHero';
import PDFUploader from '@/components/home/PDFUploader';
import QuickTools from '@/components/home/QuickTools';
import usePDFUpload from '@/hooks/usePDFUpload';

export default function Home() {
  const { upload, progress } = usePDFUpload();
  const pickerRef = useRef(null);
  const queryRef = useRef('');

  const pick = (query = '') => {
    queryRef.current = query;
    pickerRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="relative mx-auto max-w-6xl overflow-hidden px-5 pb-24 pt-14 sm:pt-20">
        <div className="pointer-events-none absolute left-1/2 top-[-18rem] h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl dark:bg-primary/5" />
        <div className="relative mx-auto max-w-5xl">
        <HomeHero onUpload={() => pick()} />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-12 max-w-2xl"
        >
          <PDFUploader title="Drop your PDF here" subtitle="or click to browse your files" onFiles={([f]) => upload(f)} />
        </motion.div>
        <QuickTools onPick={pick} />
        <PrivacyNote className="mx-auto mt-16 max-w-md justify-center text-center" />
        </div>
      </main>
      <input
        ref={pickerRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) upload(f, { query: queryRef.current });
        }}
      />
      <ProcessingModal message={progress !== null ? 'Opening PDF…' : null} progress={progress} />
    </div>
  );
}
