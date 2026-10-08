import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SignaturePad from '@/components/editor/SignaturePad';
import SignatureUpload from '@/components/editor/SignatureUpload';

export default function SignatureTool({ open, onOpenChange, onSave }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add your signature</DialogTitle>
          <DialogDescription>Draw with your mouse or finger, or upload an image.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="draw">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="draw">Draw</TabsTrigger>
            <TabsTrigger value="upload">Upload</TabsTrigger>
          </TabsList>
          <TabsContent value="draw" className="mt-4"><SignaturePad onSave={onSave} /></TabsContent>
          <TabsContent value="upload" className="mt-4"><SignatureUpload onSave={onSave} /></TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}