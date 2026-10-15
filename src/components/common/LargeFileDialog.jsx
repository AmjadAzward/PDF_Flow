import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { formatBytes } from '@/lib/pdf/utils';

export default function LargeFileDialog({ file, onCancel, onContinue }) {
  return (
    <AlertDialog open={Boolean(file)} onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent className="max-w-md rounded-2xl">
        <AlertDialogHeader>
          <div className="mb-2 grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><AlertTriangle className="h-5 w-5" /></div>
          <AlertDialogTitle>Open a large PDF?</AlertDialogTitle>
          <AlertDialogDescription>{file?.name} is {file ? formatBytes(file.size) : ''}. Processing may use significant memory or respond slowly on phones and older devices. Close other tabs before continuing.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel><AlertDialogAction onClick={onContinue}>Open PDF</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
