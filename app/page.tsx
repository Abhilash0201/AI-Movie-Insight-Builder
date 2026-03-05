'use client';

import React, { useState, useCallback } from 'react';
import { Film, Sparkles, Github, ArrowRight } from 'lucide-react';
import { MovieInputForm } from './components/MovieInputForm';
import { MovieDetailsCard } from './components/MovieDetailsCard';
import { AISummarySection } from './components/AISummarySection';
import { ErrorDisplay } from './components/ErrorDisplay';
import { FullPageSkeleton } from './components/LoadingSkeleton';
import { MovieResponse, ErrorCode } from './types';

/**
 * AI Movie Insight Builder - Main Page
 * 
 * This is the main application page that orchestrates:
 * - User input for IMDb ID
 * - API calls to fetch movie data and AI analysis
 * - Display of movie details and sentiment analysis
 */

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [movieData, setMovieData] = useState<MovieResponse['data'] | null>(null);
  const [error, setError] = useState<{ message: string; code?: ErrorCode } | null>(null);

  /**
   * Handles form submission and fetches movie data
   */
  const handleSubmit = useCallback(async (imdbId: string) => {
    setIsLoading(true);
    setError(null);
    setMovieData(null);

    try {
      const response = await fetch('/api/movie', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imdbId }),
      });

      const data: MovieResponse = await response.json();

      if (!data.success) {
        setError({
          message: data.error || 'An unexpected error occurred',
          code: data.errorCode,
        });
        return;
      }

      if (data.data) {
        setMovieData(data.data);
      }
    } catch (err) {
      setError({
        message: err instanceof Error ? err.message : 'Failed to connect to the server',
        code: 'INTERNAL_ERROR',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Retries the last search (if movie data exists)
   */
  const handleRetry = useCallback(() => {
    if (movieData?.metadata.imdbID) {
      handleSubmit(movieData.metadata.imdbID);
    }
  }, [handleSubmit, movieData?.metadata.imdbID]);

  return (
    <main className="min-h-screen bg-background">
      {/* Background gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-background via-background to-primary/5 pointer-events-none" />
      
      {/* Grid pattern overlay */}
      <div 
        className="fixed inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}
      />

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-border/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Film className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">
                    AI Movie Insight
                  </h1>
                  <p className="text-xs text-muted-foreground hidden sm:block">
                    Builder
                  </p>
                </div>
              </div>
              
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Github className="h-5 w-5" />
                <span className="hidden sm:inline">View on GitHub</span>
              </a>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="py-12 md:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
              <Sparkles className="h-4 w-4" />
              <span>Powered by AI</span>
            </div>
            
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground tracking-tight">
              Discover What Audiences{' '}
              <span className="gradient-text">Really Think</span>
            </h2>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Enter any IMDb movie ID and get instant AI-powered sentiment analysis 
              from audience reviews. Uncover themes, opinions, and overall reception.
            </p>

            {/* Input Form */}
            <div className="pt-8">
              <MovieInputForm 
                onSubmit={handleSubmit} 
                isLoading={isLoading} 
              />
            </div>
          </div>
        </section>

        {/* Results Section */}
        <section className="pb-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Loading State */}
            {isLoading && <FullPageSkeleton />}

            {/* Error State */}
            {!isLoading && error && (
              <ErrorDisplay
                error={error.message}
                errorCode={error.code}
                onRetry={movieData?.metadata.imdbID ? handleRetry : undefined}
              />
            )}

            {/* Success State */}
            {!isLoading && movieData && (
              <div className="space-y-6 animate-fade-in">
                {/* Movie Details */}
                <MovieDetailsCard metadata={movieData.metadata} />
                
                {/* AI Analysis */}
                <AISummarySection analysis={movieData.analysis} />

                {/* Search another CTA */}
                <div className="flex justify-center pt-8">
                  <button
                    onClick={() => {
                      setMovieData(null);
                      setError(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
                  >
                    <span>Search another movie</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            )}

            {/* Empty State - Initial Load */}
            {!isLoading && !error && !movieData && (
              <div className="text-center py-20">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-muted mb-6">
                  <Film className="h-10 w-10 text-muted-foreground/50" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  Ready to Analyze
                </h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Enter an IMDb movie ID above to see AI-powered audience sentiment analysis, 
                  themes, and insights.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border/50 py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
              <p>
                Built with Next.js, TypeScript, and AI
              </p>
              <p>
                Data provided by{' '}
                <a 
                  href="https://www.omdbapi.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  OMDb API
                </a>
              </p>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
