import { isAiAssistantEnabled } from '../services/featureFlags';
import React, { useRef, useState, useEffect, Suspense } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FEATURED_STACKS, TOOLS_REGISTRY } from '../constants';
import { ToolCard } from '../components/ToolCard';
import { ToolCategory, ToolsApiResponse } from '../types';
import { toolService } from '../services/toolService';
import { SubmitToolModal } from '../components/SubmitToolModal';
import { 
  Search, Layers, ArrowRight, Bot, X, ChevronDown, Filter, 
  ChevronLeft, ChevronRight, Plus, CheckCircle2
} from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';

import { AIWorkflowSuggester } from '../components/AIWorkflowSuggester';
import { PageWrapper } from '../components/PageWrapper';
import { CatalogFeedback } from '../components/CatalogFeedback';
import { NewsletterSignup } from '../components/NewsletterSignup';
import { useDeferredDecorations } from '../hooks/useDeferredDecorations';

const HeroCanvas = React.lazy(() => import('../components/HeroCanvas').then(m => ({ default: m.HeroCanvas })));

export const Home: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read state from URL or use defaults
  const searchTerm = searchParams.get('q') || '';
  const selectedCategory = (searchParams.get('category') as ToolCategory | 'All') || 'All';
  const sortBy = (searchParams.get('sort') as 'relevance' | 'rating' | 'reviews' | 'name') || 'relevance';
  const currentPage = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);
  const hasCatalogRefinement = Boolean(searchTerm || selectedCategory !== 'All' || sortBy !== 'relevance' || currentPage !== 1);

  // Full-Stack Server State
  const [retryCount, setRetryCount] = useState(0);
  const [catalog, setCatalog] = useState<
    | { requestKey: string; response: ToolsApiResponse }
    | { requestKey: string; response: null }
    | null
  >(null);
  const requestKey = JSON.stringify([searchTerm, selectedCategory, sortBy, currentPage, retryCount]);
  const currentCatalog = catalog?.requestKey === requestKey ? catalog : null;
  const isLoading = currentCatalog === null;
  const hasError = currentCatalog?.response === null;
  const tools = currentCatalog?.response?.data ?? [];
  const totalTools = currentCatalog?.response?.meta?.total ?? 0;
  const totalPages = currentCatalog?.response?.meta?.totalPages ?? 1;
  const directorySearchRef = useRef<HTMLInputElement>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [submissionNotice, setSubmissionNotice] = useState(false);

  const updateFilters = (updates: Record<string, string>) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value && !(key === 'category' && value === 'All') && !(key === 'sort' && value === 'relevance')) {
        newParams.set(key, value);
      } else {
        newParams.delete(key);
      }
    });
    if (!('page' in updates)) {
      newParams.delete('page');
    }
    setSearchParams(newParams);
  };
  
  const showDecorations = useDeferredDecorations();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  const yBg = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacityText = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const scaleText = useTransform(scrollYProgress, [0, 1], [1, 0.8]);

  const clearSearch = () => {
    updateFilters({ q: '' });
    directorySearchRef.current?.focus({ preventScroll: true });
  };

  const resetCatalog = () => {
    updateFilters({ q: '', category: 'All', sort: 'relevance' });
    directorySearchRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    let active = true;
    // Do not let a slow previous search replace results for the current URL.
    void toolService.fetchTools({
      q: searchTerm,
      category: selectedCategory,
      sort: sortBy,
      page: currentPage,
      limit: 9,
    }).then((response) => {
      if (active) setCatalog({ requestKey, response });
    }).catch(() => {
      if (active) setCatalog({ requestKey, response: null });
    });

    return () => { active = false; };
  }, [requestKey, searchTerm, selectedCategory, sortBy, currentPage]);

  const handlePageChange = (newPage: number) => {
    updateFilters({ page: newPage.toString() });
    const exploreEl = document.getElementById('explore-tools');
    if (exploreEl) {
      window.scrollTo({
        top: exploreEl.offsetTop - 80,
        behavior: 'smooth'
      });
    }
  };

  return (
    <PageWrapper>
      <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section ref={heroRef} className="relative pt-32 pb-24 px-4 overflow-hidden">
        <motion.div 
          style={{ y: yBg }}
          className="absolute inset-0 bg-dark-950 z-0 pointer-events-none"
        />
        
        {/* Floating 3D Architectural Forge & Blueprint Grid */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-diagonal-stripes" aria-hidden="true">
          {showDecorations && <Suspense fallback={null}>
            <HeroCanvas />
          </Suspense>}
        </div>

        <motion.div 
          style={{ opacity: opacityText, scale: scaleText }}
          className="container mx-auto max-w-4xl relative z-10 text-center"
        >
          <motion.h1 
            initial={false}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
            className="text-5xl sm:text-6xl md:text-8xl font-black text-jenga-500 uppercase tracking-tighter mb-6 leading-[0.9] md:leading-[0.85]"
          >
            Find AI tools.<br />
            <span className="text-surface-text">Save a private stack.</span>
          </motion.h1>
          
          <motion.p 
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-base md:text-xl font-mono text-surface-muted mb-12 max-w-2xl mx-auto uppercase tracking-widest leading-relaxed"
          >
            A curated AI tool registry from Jengo AI. Search by name or category, compare editorial notes, and keep your own stacks private.
          </motion.p>

          <motion.div 
            initial={false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            className="relative max-w-2xl mx-auto group"
          >
            <div className="absolute -inset-1 bg-jenga-500 blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-surface-muted group-focus-within:text-jenga-500 transition-colors" />
              </div>
              <input
                type="text"
                aria-label="Search the AI tool directory"
                className="block w-full pl-12 pr-4 py-4 md:py-5 bg-dark-800 border-2 border-dark-600 rounded-none text-surface-text placeholder-surface-muted focus:outline-none focus:ring-0 focus:border-jenga-500 transition-all text-sm md:text-lg font-mono uppercase tracking-widest"
                placeholder="Search Claude, DeepSeek, or video tools..."
                value={searchTerm}
                onChange={(e) => {
                  updateFilters({ q: e.target.value });
                  if (e.target.value) {
                    const exploreSection = document.getElementById('explore-tools');
                    if (exploreSection) {
                      const rect = exploreSection.getBoundingClientRect();
                      if (rect.top > window.innerHeight / 2) {
                         window.scrollTo({
                           top: exploreSection.offsetTop - 72,
                           behavior: 'smooth'
                         });
                      }
                    }
                  }
                }}
              />
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Categories & Directory */}
      <section className="container mx-auto px-4" id="explore-tools">
        <div className="sticky top-[72px] z-40 bg-dark-950/95 backdrop-blur-md pt-6 pb-4 border-b-2 border-dark-700 mb-8 -mx-4 px-4">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-black uppercase tracking-widest text-jenga-500 hidden lg:block">Explore Tools</h2>
              </div>
              
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                <button
                  onClick={() => setIsSubmitModalOpen(true)}
                  className="w-full sm:w-auto px-3.5 py-2 bg-dark-800 hover:bg-jenga-500 hover:text-dark-950 text-jenga-500 text-xs font-black uppercase tracking-widest border-2 border-jenga-500 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Submit Tool</span>
                </button>

                <div className="relative flex-1 w-full sm:w-64">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-surface-muted" />
                  </div>
                  <input
                    ref={directorySearchRef}
                    type="text"
                    aria-label="Filter tools by search text"
                    className="block w-full min-h-11 pl-10 pr-12 py-2 bg-dark-800 border-2 border-dark-600 rounded-none text-surface-text placeholder-surface-muted focus:outline-none focus:border-jenga-500 transition-colors text-sm font-mono uppercase tracking-widest"
                    placeholder="Search tools..."
                    value={searchTerm}
                    onChange={(e) => updateFilters({ q: e.target.value })}
                  />
                  {searchTerm && (
                    <button 
                      type="button"
                      aria-label="Clear tool search"
                      onClick={clearSearch}
                      className="absolute inset-y-0 right-0 min-w-11 flex items-center justify-center text-surface-muted hover:text-jenga-500 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-jenga-500"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="relative w-full sm:w-auto">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Filter className="h-4 w-4 text-surface-muted" />
                  </div>
                  <select
                    aria-label="Sort tools"
                    value={sortBy}
                    onChange={(e) => updateFilters({ sort: e.target.value })}
                    className="appearance-none block w-full pl-10 pr-8 py-2 bg-dark-800 border-2 border-dark-600 rounded-none text-surface-text focus:outline-none focus:border-jenga-500 transition-colors text-xs font-mono uppercase tracking-widest font-bold"
                  >
                    <option value="relevance">Sort: Relevance</option>
                    <option value="rating">Sort: Editorial Score</option>
                    <option value="name">Sort: A-Z</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                    <ChevronDown className="h-4 w-4 text-surface-muted" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex overflow-x-auto pb-2 gap-2 no-scrollbar">
              {['All', ...Object.values(ToolCategory)].map((cat) => (
                <button
                  key={cat}
                  aria-pressed={selectedCategory === cat}
                  onClick={() => updateFilters({ category: cat })}
                  className={`whitespace-nowrap px-4 py-2 text-xs font-mono uppercase tracking-widest transition-colors border-2 ${
                    selectedCategory === cat
                      ? 'bg-jenga-500 border-jenga-500 text-dark-950 font-black'
                      : 'bg-dark-800 border-dark-600 text-surface-text hover:border-jenga-500'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p role="status" className="sr-only">
          {isLoading ? 'Loading tools' : hasError ? 'Could not load the tool directory' : tools.length === 0
            ? 'No tools to display' : `${totalTools} ${totalTools === 1 ? 'tool' : 'tools'} found, page ${currentPage} of ${totalPages}`}
        </p>

        {/* Loading Skeletons */}
        {isLoading ? (
          <div aria-hidden="true" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 bg-dark-850 border-2 border-dark-700 animate-pulse p-6 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="h-4 bg-dark-700 w-1/3" />
                  <div className="h-6 bg-dark-700 w-2/3" />
                  <div className="h-3 bg-dark-700 w-full" />
                  <div className="h-3 bg-dark-700 w-4/5" />
                </div>
                <div className="h-10 bg-dark-700 w-full" />
              </div>
            ))}
          </div>
        ) : hasError ? (
          <CatalogFeedback state="error" onRecover={() => setRetryCount((value) => value + 1)} />
        ) : tools.length > 0 ? (
          <>
            <div className="flex items-center justify-between text-xs font-mono uppercase tracking-widest text-surface-muted mb-4 px-1">
              <span>
                Showing <strong className="text-jenga-500">{((currentPage - 1) * 9) + 1}</strong> - <strong className="text-jenga-500">{Math.min(currentPage * 9, totalTools)}</strong> of <strong className="text-surface-text">{totalTools}</strong> tools
              </span>
              <span>Page {currentPage} of {totalPages}</span>
            </div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {tools.map((tool, index) => (
                <motion.div
                  key={tool.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * index }}
                >
                  <ToolCard tool={tool} />
                </motion.div>
              ))}
            </motion.div>

            {totalPages > 1 && (
              <div className="mt-12 flex flex-wrap items-center justify-center gap-2 font-mono">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="px-4 py-2 bg-dark-800 border-2 border-dark-600 text-surface-text hover:border-jenga-500 hover:text-jenga-500 disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center gap-1 uppercase tracking-widest text-xs font-black"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`w-10 h-10 border-2 text-xs font-black uppercase tracking-widest transition-all ${
                      currentPage === pageNum
                        ? 'bg-jenga-500 border-jenga-500 text-dark-950 font-black shadow-[2px_2px_0px_0px_rgba(255,140,0,1)]'
                        : 'bg-dark-800 border-dark-600 text-surface-text hover:border-jenga-500 hover:text-jenga-500'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className="px-4 py-2 bg-dark-800 border-2 border-dark-600 text-surface-text hover:border-jenga-500 hover:text-jenga-500 disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center gap-1 uppercase tracking-widest text-xs font-black"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <CatalogFeedback
            state={hasCatalogRefinement ? 'empty-filtered' : 'empty-unfiltered'}
            onRecover={resetCatalog}
          />
        )}
      </section>

      {submissionNotice && (
        <div className="container mx-auto px-4">
          <div className="bg-dark-800 border-2 border-emerald-500 p-4 flex items-center justify-between gap-4 font-mono text-xs">
            <div className="flex items-center gap-3 text-emerald-400">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Submission queued for review. Track its status anytime in your Profile.</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link to="/profile" className="text-jenga-500 hover:text-jenga-400 font-bold uppercase tracking-widest">
                View Profile
              </Link>
              <button
                onClick={() => setSubmissionNotice(false)}
                className="text-surface-muted hover:text-surface-text"
                aria-label="Dismiss notice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tool Submission Modal */}
      <SubmitToolModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onSubmitted={() => {
          setSubmissionNotice(true);
          setRetryCount((value) => value + 1);
        }}
      />

      {/* AI Agents Spotlight Section */}
      <section className="container mx-auto px-4 pt-8 pb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4 border-b-2 border-dark-700 pb-4">
          <div>
            <h2 className="text-3xl font-black uppercase tracking-widest text-surface-text mb-2 flex items-center gap-3">
              <Bot className="w-8 h-8 text-jenga-500" />
              Autonomous AI Agents
            </h2>
            <p className="text-surface-muted font-mono uppercase tracking-widest text-sm">The next frontier. Tools that plan, execute, and iterate on their own.</p>
          </div>
          <button 
            onClick={() => {
              updateFilters({ category: ToolCategory.AGENT });
              window.scrollTo({ top: 500, behavior: 'smooth' });
            }} 
            className="text-jenga-500 hover:text-jenga-400 flex items-center gap-1 font-mono font-bold uppercase tracking-widest whitespace-nowrap text-sm"
          >
            View all agents <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {TOOLS_REGISTRY.filter(t => t.category === ToolCategory.AGENT).slice(0, 4).map((tool, index) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 * index }}
            >
              <ToolCard tool={tool} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Jengo AI Workflow Architect Section */}
      <section className="container mx-auto px-4" id="jengo">
        {isAiAssistantEnabled && <AIWorkflowSuggester />}
      </section>

      {/* Featured Stacks Section */}
      {FEATURED_STACKS.length > 0 && (
        <section className="bg-dark-900 py-16 border-y-4 border-dark-700 bg-diagonal-stripes">
          <div className="container mx-auto px-4">
            <div className="flex items-end justify-between mb-10 border-b-2 border-dark-700 pb-4">
            <div>
                <h2 className="text-3xl font-black uppercase tracking-widest text-surface-text mb-2">Starter stacks</h2>
                <p className="text-surface-muted font-mono uppercase tracking-widest text-sm">Editorial workflow blueprints from Jengo AI. Sign in to clone one into a private stack.</p>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/starter-stacks" className="text-jenga-400 hover:text-jenga-300 flex items-center gap-1 font-mono font-bold uppercase tracking-widest text-sm bg-dark-800 px-3 py-1.5 border border-dark-600 hover:border-jenga-500">
                  Starter Stacks <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/stacks" className="text-surface-muted hover:text-surface-text flex items-center gap-1 font-mono uppercase tracking-widest text-sm">
                  My Stacks <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {FEATURED_STACKS.map((stack, index) => (
                <motion.div 
                  key={stack.id} 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className="bg-dark-800 border-2 border-dark-600 rounded-none p-6 hover:border-jenga-500 transition-all hover:shadow-[4px_4px_0px_0px_rgba(255,140,0,1)] overflow-hidden"
                >
                    <div className="flex items-center space-x-3 mb-4">
                        <div className="w-10 h-10 rounded-none border-2 border-dark-600 bg-dark-700 flex items-center justify-center text-surface-text font-black font-mono">
                            {stack.author.charAt(0)}
                        </div>
                        <div>
                            <p className="text-surface-text font-black uppercase tracking-widest text-sm">{stack.name}</p>
                            <p className="text-surface-muted text-xs font-mono uppercase tracking-widest">by {stack.author} • {stack.role}</p>
                        </div>
                    </div>
                    <p className="text-surface-muted text-sm mb-6 font-mono">{stack.description}</p>
                    <div className="flex items-center gap-2 mb-4">
                        <Layers className="w-4 h-4 text-jenga-500" />
                        <span className="text-xs text-surface-muted uppercase font-bold tracking-widest font-mono">Included Tools:</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-6">
                        {stack.tools.map(toolId => {
                            const tool = TOOLS_REGISTRY.find(t => t.id === toolId);
                            return tool ? (
                                <span key={toolId} className="px-3 py-1 bg-dark-700 rounded-none border border-dark-600 text-xs text-surface-text font-mono tracking-widest uppercase">
                                    {tool.name}
                                </span>
                            ) : null;
                        })}
                    </div>
                    <Link to={`/stack/${stack.id}`} className="block w-full text-center bg-dark-700 hover:bg-jenga-500 hover:text-dark-950 text-surface-text py-3 rounded-none text-xs font-black uppercase tracking-widest transition-colors border border-dark-600 hover:border-jenga-500">
                        View Stack Details
                    </Link>
                </motion.div>
            ))}
          </div>
        </div>
      </section>
      )}

      <section className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-dark-800 border-2 border-dark-600 p-6 md:p-8">
            <NewsletterSignup source="home" />
          </div>
          <div className="bg-dark-900 border-2 border-dark-600 p-6 md:p-8 flex flex-col justify-between gap-6">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-widest text-surface-text">For tool makers</h2>
              <p className="mt-3 text-sm font-mono text-surface-muted leading-relaxed">
                Submit a tool for catalog review, or send a partnership note. Nothing is published until the Jengo AI team reviews it.
              </p>
            </div>
            <Link to="/partner" className="inline-flex items-center justify-center min-h-11 px-5 py-3 bg-jenga-500 text-dark-950 font-black uppercase tracking-widest text-xs hover:bg-jenga-400">
              Submit a tool or partner
            </Link>
          </div>
        </div>
      </section>
    </div>
    </PageWrapper>
  );
};