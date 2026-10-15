import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';

export default function ProcessingModal({ message, progress, onCancel }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="alertdialog"
          aria-live="assertive"
          aria-busy="true"
          aria-label={message}
          className="fixed inset-0 z-[100] grid place-items-center bg-background/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ y: 8, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="w-[min(90vw,320px)] rounded-2xl border bg-card p-7 text-center shadow-2xl"
          >
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />
            <p className="mt-4 text-sm font-medium">{message}</p>
            {progress != null && (
              <>
                <Progress value={progress} className="mt-4 h-1.5" />
                <p className="mt-2 text-xs tabular-nums text-muted-foreground">{progress}%</p>
              </>
            )}
            {onCancel && <Button type="button" variant="outline" className="mt-5 w-full" onClick={onCancel}>Cancel processing</Button>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
