import React, { useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import SiteHeader from '@/components/common/SiteHeader';
import ProcessingModal from '@/components/common/ProcessingModal';
import HomeHero from '@/components/home/HomeHero';
import PDFUploader from '@/components/home/PDFUploader';
import QuickTools from '@/components/home/QuickTools';
import usePDFUpload from '@/hooks/usePDFUpload';
import { useAuth } from '@/lib/AuthContext';
import LargeFileDialog from '@/components/common/LargeFileDialog';

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const uploader = usePDFUpload();
  const { upload, progress } = uploader;
  const pickerRef = useRef(null);
  const queryRef = useRef('');

  const selectedTool = new URLSearchParams(location.search).get('tool');
  const selectedQuery = selectedTool ? `?tool=${selectedTool}` : '';

  const pick = (query = selectedQuery) => {
    if (!isAuthenticated) { navigate('/login'); return; }
    queryRef.current = query;
    pickerRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="relative mx-auto max-w-6xl overflow-hidden px-5 pb-16 pt-14 sm:pt-20">
        <div className="pointer-events-none absolute left-1/2 top-[-18rem] h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl dark:hidden" />
        <div className="relative mx-auto max-w-5xl">
        <HomeHero />
        <motion.div id="upload"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-12 max-w-2xl"
        >
          <PDFUploader title="Drop your PDF here" subtitle={isAuthenticated ? 'or click to browse your files' : 'Log in to start working with PDFs'} onFiles={([f]) => isAuthenticated ? upload(f, { query: selectedQuery }) : navigate('/login')} />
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
