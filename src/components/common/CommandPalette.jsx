import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, FolderClock, Moon, Search, Star, Sun } from 'lucide-react';
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput,
  CommandItem, CommandList, CommandSeparator, CommandShortcut,
} from '@/components/ui/command';
import { DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { ALL_TOOLS, getFavoriteToolIds, recordRecentTool } from '@/lib/toolsRegistry';
import { listDocumentDrafts } from '@/lib/pdf/documentStore';
import useTheme from '@/hooks/useTheme';

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [drafts, setDrafts] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pdfflow:open-command-palette', onOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pdfflow:open-command-palette', onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setFavorites(getFavoriteToolIds());
    listDocumentDrafts().then((list) => setDrafts(list.slice(0, 5))).catch(() => setDrafts([]));
  }, [open]);

  const runTool = (tool) => {
    setOpen(false);
    recordRecentTool(tool.id);
    if (tool.to) navigate(tool.to);
    else navigate(`/${tool.pick || ''}#upload`);
  };

  const favoriteTools = ALL_TOOLS.filter((tool) => favorites.includes(tool.id));

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <DialogTitle className="sr-only">Command palette</DialogTitle>
      <DialogDescription className="sr-only">Search PDF tools, open recent drafts, or run quick actions.</DialogDescription>
      <CommandInput placeholder="Search tools, drafts, or actions…" />
      <CommandList className="max-h-[380px]">
        <CommandEmpty>No matching tools or drafts.</CommandEmpty>

        {favoriteTools.length > 0 && (
          <>
            <CommandGroup heading="Pinned tools">
              {favoriteTools.map((tool) => (
                <CommandItem key={`fav-${tool.id}`} value={`pinned ${tool.label} ${tool.desc}`} onSelect={() => runTool(tool)}>
                  <Star className="h-4 w-4 text-amber-500" />
                  <span>{tool.label}</span>
                  <span className="ml-2 truncate text-xs text-muted-foreground">{tool.desc}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        <CommandGroup heading="Quick actions">
          <CommandItem value="Recent drafts" onSelect={() => { setOpen(false); navigate('/drafts'); }}>
            <FolderClock className="h-4 w-4" />
            <span>Open recent drafts</span>
          </CommandItem>
          <CommandItem value="Toggle theme dark light mode" onSelect={() => { toggle(); setOpen(false); }}>
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>Switch to {theme === 'dark' ? 'light' : 'dark'} mode</span>
          </CommandItem>
          <CommandItem value="Upload open pdf editor" onSelect={() => { setOpen(false); navigate('/#upload'); }}>
            <Search className="h-4 w-4" />
            <span>Open a PDF on home</span>
            <CommandShortcut>Home</CommandShortcut>
          </CommandItem>
        </CommandGroup>

        {drafts.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Recent drafts">
              {drafts.map((draft) => (
                <CommandItem key={draft.id} value={`draft ${draft.name}`} onSelect={() => { setOpen(false); navigate(`/editor/${draft.id}`, { state: { from: 'drafts' } }); }}>
                  <FileText className="h-4 w-4 text-primary dark:text-orange-400" />
                  <span className="truncate">{draft.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{draft.pageCount}p</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        <CommandSeparator />
        <CommandGroup heading="All PDF tools">
          {ALL_TOOLS.map((tool) => (
            <CommandItem key={tool.id} value={`${tool.label} ${tool.desc} ${tool.sectionTitle}`} onSelect={() => runTool(tool)}>
              <tool.icon className="h-4 w-4 text-muted-foreground" />
              <span>{tool.label}</span>
              <span className="ml-2 hidden truncate text-xs text-muted-foreground sm:inline">{tool.desc}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
