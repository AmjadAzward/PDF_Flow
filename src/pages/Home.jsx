import React, { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { EyeOff, Lock, Zap } from 'lucide-react';
import { privateMode } from '@/lib/pdf/documentStore';
import SiteHeader from '@/components/common/SiteHeader';
import ProcessingModal from '@/components/common/ProcessingModal';
import HomeHero from '@/components/home/HomeHero';
import PDFUploader from '@/components/home/PDFUploader';
import QuickTools from '@/components/home/QuickTools';
import usePDFUpload from '@/hooks/usePDFUpload';
import LargeFileDialog from '@/components/common/LargeFileDialog';
import { cn } from '@/lib/utils';

export default function Home() {
  const [isPrivate, setPrivate] = useState(privateMode);
  const location = useLocation();
  const uploader = usePDFUpload();
  const { upload, progress } = uploader;
  const pickerRef = useRef(null);
  const queryRef = useRef('');

  const selectedTool = new URLSearchParams(location.search).get('tool');
  const selectedQuery = selectedTool ? `?tool=${selectedTool}` : '';

  const pick = (query = selectedQuery) => {
    queryRef.current = query;
    pickerRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="bg-dot-grid pointer-events-none absolute inset-x-0 top-0 h-[34rem] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-14rem] h-[34rem] w-[52rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl dark:bg-primary/[0.12]"
        />

        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-12 sm:pt-16">
          <HomeHero />

          <motion.div
            id="upload"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-10 max-w-2xl scroll-mt-24"
          >
            <PDFUploader
              title="Drop your PDF here"
              subtitle="or click to browse your files"
              onFiles={([f]) => upload(f, { query: selectedQuery })}
            />

            <div className="mt-4 flex flex-col items-center gap-2">
              <label
                className={cn(
                  'inline-flex cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors',
                  isPrivate
                    ? 'border-primary/40 bg-primary/10 text-primary'
                    : 'border-border/80 bg-card/80 text-foreground hover:border-primary/35'
                )}
              >
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(event) => {
                    sessionStorage.setItem('pdf-flow-private', event.target.checked ? '1' : '0');
                    setPrivate(event.target.checked);
                  }}
                  className="h-3.5 w-3.5 rounded border-input accent-primary"
                />
                <EyeOff className="h-3.5 w-3.5" />
                Private mode for this tab
              </label>
              <p className="text-center text-xs text-muted-foreground">
                {isPrivate
                  ? 'No draft storage. Download before refreshing or closing this tab.'
                  : 'Drafts stay in this browser. Use private mode on shared devices.'}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-2.5 text-xs text-muted-foreground sm:grid-cols-3">
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-border/60 bg-card/60 px-3.5 py-2.5 backdrop-blur">
                <Lock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Never leaves your device
              </div>
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-border/60 bg-card/60 px-3.5 py-2.5 backdrop-blur">
                <Zap className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                Instant local processing
              </div>
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-border/60 bg-card/60 px-3.5 py-2.5 backdrop-blur">
                <EyeOff className="h-3.5 w-3.5 text-primary dark:text-orange-400" />
                All tools free, no signup
              </div>
            </div>
          </motion.div>

          <QuickTools onPick={pick} />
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
      <ProcessingModal message={progress !== null ? 'Opening PDF…' : null} progress={progress} onCancel={uploader.cancel} />
      <LargeFileDialog file={uploader.warning} onCancel={uploader.dismissLargeFile} onContinue={uploader.continueLargeFile} />
    </div>
  );
}
