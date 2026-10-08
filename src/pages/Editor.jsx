import React from 'react';
import { useParams } from 'react-router-dom';
import EditorWorkspace from '@/components/editor/EditorWorkspace';

export default function Editor() {
  const { fileId } = useParams();
  return <EditorWorkspace key={fileId} docId={fileId} />;
}