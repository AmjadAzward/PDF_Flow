import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SignaturePad from '@/components/editor/SignaturePad';
import SignatureUpload from '@/components/editor/SignatureUpload';
import { privateMode } from '@/lib/pdf/documentStore';
import { deleteSignaturePreset, listSavedSignatures, saveSignaturePreset } from '@/lib/presetsStore';

export default function SignatureTool({ open, onOpenChange, onSave }) {
  const [saved, setSaved] = useState([]);
  const [remember, setRemember] = useState(() => !privateMode());
  const isPrivate = privateMode();

  useEffect(() => {
    if (!open) return;
    setRemember(!isPrivate);
    listSavedSignatures().then(setSaved).catch(() => setSaved([]));
  }, [open, isPrivate]);

  const handleSave = async (src, w, h) => {
    if (remember && !isPrivate) {
      try {
        const preset = await saveSignaturePreset({ name: `Signature ${saved.length + 1}`, src, w, h });
        setSaved((cur) => [preset, ...cur]);
      } catch {
        // Ignore storage errors so signature placement still succeeds.
      }
    }
    onSave(src, w, h);
  };

  const handleDelete = async (id) => {
    await deleteSignaturePreset(id);
    setSaved((cur) => cur.filter((item) => item.id !== id));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add your signature</DialogTitle>
          <DialogDescription>Draw with your mouse or finger, upload an image, or reuse a saved signature.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue={saved.length ? 'saved' : 'draw'}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="draw">Draw</TabsTrigger>
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="saved">Saved ({saved.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="draw" className="mt-4"><SignaturePad onSave={handleSave} /></TabsContent>
          <TabsContent value="upload" className="mt-4"><SignatureUpload onSave={handleSave} /></TabsContent>
          <TabsContent value="saved" className="mt-4">
            {isPrivate ? (
              <p className="rounded-xl border border-dashed py-8 text-center text-xs text-muted-foreground">
                Saved signatures are disabled in private mode.
              </p>
            ) : saved.length === 0 ? (
              <p className="rounded-xl border border-dashed py-8 text-center text-xs text-muted-foreground">
                No saved signatures yet. Draw or upload one to save it locally.
              </p>
            ) : (
              <div className="grid max-h-60 grid-cols-2 gap-2.5 overflow-y-auto">
                {saved.map((item) => (
                  <div key={item.id} className="group relative rounded-xl border bg-paper p-2">
                    <button
                      type="button"
                      onClick={() => onSave(item.src, item.w, item.h)}
                      className="flex h-20 w-full items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <img src={item.src} alt={item.name} className="max-h-16 max-w-full object-contain" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.name}`}
                      onClick={() => handleDelete(item.id)}
                      className="absolute right-1.5 top-1.5 rounded-md bg-white/90 p-1 text-destructive opacity-0 shadow transition-opacity hover:bg-white group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
        {!isPrivate && (
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-3.5 w-3.5 accent-primary" />
            Save new signatures locally in this browser
          </label>
        )}
      </DialogContent>
    </Dialog>
  );
}