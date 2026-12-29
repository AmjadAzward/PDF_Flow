import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Clock3, Search, Star, X } from 'lucide-react';
import {
  ALL_TOOLS, TOOL_SECTIONS, getFavoriteToolIds, getRecentToolIds,
  recordRecentTool, toggleFavoriteTool,
} from '@/lib/toolsRegistry';
import { cn } from '@/lib/utils';

export default function QuickTools({ onPick }) {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState(() => getFavoriteToolIds());
  const [recents, setRecents] = useState(() => getRecentToolIds());

  useEffect(() => {
    const sync = () => {
      setFavorites(getFavoriteToolIds());
      setRecents(getRecentToolIds());
    };
    window.addEventListener('pdfflow:prefs-changed', sync);
    return () => window.removeEventListener('pdfflow:prefs-changed', sync);
  }, []);

  const runTool = (tool) => {
    recordRecentTool(tool.id);
    if (tool.to) navigate(tool.to);
    else if (onPick) onPick(tool.pick || '');
    else navigate(`/${tool.pick || ''}#upload`);
  };

  const handleToggleFav = (event, id) => {
    event.stopPropagation();
    setFavorites(toggleFavoriteTool(id));
  };

  const totalTools = ALL_TOOLS.length;
  const normalizedQuery = query.trim().toLowerCase();

  const favoriteTools = useMemo(
    () => favorites.map((id) => ALL_TOOLS.find((t) => t.id === id)).filter(Boolean),
    [favorites]
  );
  const recentTools = useMemo(
    () => recents.filter((id) => !favorites.includes(id)).map((id) => ALL_TOOLS.find((t) => t.id === id)).filter(Boolean),
    [recents, favorites]
  );

  const visibleSections = useMemo(() => {
    return TOOL_SECTIONS
      .filter((section) => activeCategory === 'all' || section.id === activeCategory)
      .map((section) => ({
        ...section,
        tools: normalizedQuery
          ? section.tools.filter((tool) =>
              tool.label.toLowerCase().includes(normalizedQuery)
              || tool.desc.toLowerCase().includes(normalizedQuery)
              || section.title.toLowerCase().includes(normalizedQuery)
            )
          : section.tools,
      }))
      .filter((section) => section.tools.length > 0);
  }, [activeCategory, normalizedQuery]);

  return (
    <section id="quick-tools" className="mt-20 scroll-mt-24">
      {(favoriteTools.length > 0 || recentTools.length > 0) && !normalizedQuery && (
        <div className="mb-10 flex flex-wrap items-center gap-2 rounded-2xl border border-border/70 bg-card/70 px-4 py-3 backdrop-blur">
          {favoriteTools.length > 0 && (
            <>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <Star className="h-3.5 w-3.5 fill-current" /> Pinned
              </span>
              {favoriteTools.map((tool) => (
                <button
                  key={`pin-${tool.id}`}
                  type="button"
                  onClick={() => runTool(tool)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-background px-3 text-xs font-medium transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <tool.icon className="h-3.5 w-3.5" />
                  {tool.label}
                </button>
              ))}
            </>
          )}
          {recentTools.length > 0 && (
            <>
              <span className={cn('inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground', favoriteTools.length > 0 && 'ml-2')}>
                <Clock3 className="h-3.5 w-3.5" /> Recent
              </span>
              {recentTools.slice(0, 4).map((tool) => (
                <button
                  key={`rec-${tool.id}`}
                  type="button"
                  onClick={() => runTool(tool)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  <tool.icon className="h-3.5 w-3.5" />
                  {tool.label}
                </button>
              ))}
            </>
          )}
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary dark:text-orange-400">Toolkit</p>
          <h2 className="mt-1 font-display text-4xl tracking-tight sm:text-5xl">
            Every PDF flow, <span className="italic text-primary dark:text-orange-400">one place.</span>
          </h2>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${totalTools} tools…`}
            aria-label="Search PDF tools"
            className="h-10 w-full rounded-xl border border-border/80 bg-card pl-10 pr-9 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div role="tablist" aria-label="Tool categories" className="mt-6 flex flex-wrap gap-2">
        {[{ id: 'all', shortLabel: 'All tools' }, ...TOOL_SECTIONS].map((tab) => {
          const selected = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveCategory(tab.id)}
              className={cn(
                'inline-flex h-9 items-center rounded-full border px-4 text-xs font-medium transition-all',
                selected
                  ? 'border-foreground bg-foreground text-background shadow-sm dark:border-primary dark:bg-primary dark:text-primary-foreground'
                  : 'border-border/80 bg-card/80 text-muted-foreground hover:border-primary/40 hover:text-foreground'
              )}
            >
              {tab.shortLabel}
            </button>
          );
        })}
      </div>

      {visibleSections.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
          <Search className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">No tools match “{query}”</p>
          <button
            type="button"
            onClick={() => { setQuery(''); setActiveCategory('all'); }}
            className="mt-4 inline-flex h-9 items-center rounded-xl border border-border bg-card px-4 text-xs font-semibold hover:border-primary/40 hover:bg-accent"
          >
            Show all tools
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {visibleSections.map((section, sectionIndex) => {
            const fullWidth = visibleSections.length === 1 || (visibleSections.length % 2 === 1 && sectionIndex === visibleSections.length - 1);
            return (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(sectionIndex * 0.05, 0.2), duration: 0.35 }}
                className={cn(
                  'flex flex-col rounded-3xl border border-border/80 bg-card/85 p-5 shadow-[0_16px_45px_-34px_hsl(var(--foreground)/0.25)] backdrop-blur dark:bg-card/70 dark:shadow-none',
                  fullWidth && 'lg:col-span-2'
                )}
              >
                <div className="mb-4 flex items-start justify-between gap-3 border-b border-border/60 pb-4">
                  <div>
                    <h3 className="text-base font-semibold tracking-tight">{section.title}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">{section.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {section.tools.length}
                  </span>
                </div>

                <div className={cn(
                  'grid grid-cols-1 gap-2.5 sm:grid-cols-2',
                  fullWidth && 'lg:grid-cols-3'
                )}>
                  {section.tools.map((tool, toolIndex) => {
                    const pinned = favorites.includes(tool.id);
                    return (
                      <div
                        key={tool.id}
                        className={cn(
                          'group relative',
                          fullWidth && section.tools.length % 3 === 1 && toolIndex === section.tools.length - 1 && 'sm:col-span-2 lg:col-span-3'
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => runTool(tool)}
                          className="flex h-full w-full items-start gap-3.5 rounded-2xl border border-border/60 bg-background/70 p-3.5 pr-9 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:shadow-[0_10px_28px_-18px_hsl(var(--primary)/0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-background/40 dark:hover:bg-accent/60 dark:hover:shadow-none"
                        >
                          <span className={cn(
                            'grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 transition-transform duration-200 group-hover:scale-105',
                            section.accent
                          )}>
                            <tool.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-foreground">{tool.label}</span>
                            <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{tool.desc}</span>
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={(event) => handleToggleFav(event, tool.id)}
                          aria-label={pinned ? `Unpin ${tool.label}` : `Pin ${tool.label}`}
                          title={pinned ? 'Unpin tool' : 'Pin tool'}
                          className={cn(
                            'absolute right-2.5 top-3 grid h-6 w-6 place-items-center rounded-md transition-opacity focus-visible:opacity-100',
                            pinned
                              ? 'text-amber-500 opacity-100'
                              : 'text-muted-foreground opacity-0 hover:bg-accent hover:text-amber-500 group-hover:opacity-100'
                          )}
                        >
                          <Star className={cn('h-3.5 w-3.5', pinned && 'fill-current')} />
                        </button>
                        <ArrowUpRight className="pointer-events-none absolute bottom-3 right-3 h-3.5 w-3.5 text-primary opacity-0 transition-opacity group-hover:opacity-100 dark:text-orange-400" />
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
