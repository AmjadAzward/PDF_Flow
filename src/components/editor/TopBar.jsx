import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Eye, FileText, Keyboard, PanelLeft, Redo2, SlidersHorizontal, Undo2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import IconButton from '@/components/common/IconButton';
import Logo from '@/components/common/Logo';
import ThemeToggle from '@/components/common/ThemeToggle';
import ZoomControls from '@/components/editor/ZoomControls';
import DownloadButton from '@/components/editor/DownloadButton';
import { cn } from '@/lib/utils';

const Divider = ({ className }) => <div className={cn('mx-1 h-5 w-px bg-border', className)} />;

export default function TopBar({ name, draftStatus, history, zoom, onUploadNew, onPreview, onDownload, onOpenPages, onOpenProps, onOpenShortcuts }) {
  const back = useLocation().state?.from === 'drafts' ? { to: '/drafts', label: 'Back to drafts' } : { to: '/', label: 'Back to home' };
  return (
    <header className="flex h-14 shrink-0 items-center gap-1.5 border-b bg-card px-2 sm:px-3">
      <IconButton label="Pages" icon={PanelLeft} onClick={onOpenPages} className="md:hidden" />
      <Link to={back.to} aria-label={back.label} title={back.label} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.75} />
        <span className="hidden sm:inline">Back</span>
      </Link>
      <Link to="/" aria-label="PdfFlow home" className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Logo compact />
      </Link>
      <Divider className="hidden sm:block" />
      <div className="flex min-w-0 items-center gap-2">
        <FileText className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
        <span className="truncate text-sm font-medium" title={name}>{name}</span>
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-0.5">
        <span className="mr-1 hidden text-xs text-muted-foreground sm:inline" role="status" aria-live="polite">
          {draftStatus === 'private' ? 'Private · not saved' : draftStatus === 'saving' ? 'Saving draft…' : draftStatus === 'error' ? 'Draft not saved' : 'Draft saved'}
        </span>
        <IconButton label="Upload new PDF" icon={Upload} onClick={onUploadNew} className="hidden sm:inline-flex" />
        <Divider className="hidden sm:block" />
        <IconButton label="Undo" shortcut="Ctrl Z" icon={Undo2} onClick={history.undo} disabled={!history.canUndo} />
        <IconButton label="Redo" shortcut="Ctrl Y" icon={Redo2} onClick={history.redo} disabled={!history.canRedo} />
        <Divider className="hidden lg:block" />
        <ZoomControls zoom={zoom} className="hidden lg:flex" />
        <Divider className="hidden sm:block" />
        <ThemeToggle className="hidden sm:inline-flex" />
        <IconButton label="Keyboard shortcuts" shortcut="?" icon={Keyboard} onClick={onOpenShortcuts} className="hidden lg:inline-flex" />
        <IconButton label="Properties" icon={SlidersHorizontal} onClick={onOpenProps} className="lg:hidden" />
        <Button variant="outline" size="sm" onClick={onPreview} className="mx-1 hidden h-9 gap-1.5 rounded-lg sm:inline-flex">
          <Eye className="h-4 w-4" /> Preview
        </Button>
        <DownloadButton onClick={onDownload} />
      </div>
    </header>
  );
}
