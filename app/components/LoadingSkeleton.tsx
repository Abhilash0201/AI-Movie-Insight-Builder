'use client';

import React from 'react';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/app/lib/utils';

/**
 * Movie Card Loading Skeleton
 * Shown while movie metadata is being fetched
 */
export function MovieCardSkeleton() {
  return (
    <div className="rounded-lg border bg-card/50 overflow-hidden animate-pulse">
      <div className="flex flex-col md:flex-row">
        {/* Poster skeleton */}
        <div className="w-full md:w-72 lg:w-80 flex-shrink-0">
          <div className="aspect-[2/3] bg-muted" />
        </div>

        {/* Content skeleton */}
        <div className="flex-1 p-6 md:p-8 space-y-6">
          {/* Title and year */}
          <div className="space-y-2">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-32" />
          </div>

          {/* Ratings */}
          <div className="flex gap-4">
            <Skeleton className="h-12 w-32 rounded-lg" />
            <Skeleton className="h-12 w-24 rounded-lg" />
          </div>

          {/* Genres */}
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>

          {/* Plot */}
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>

          {/* Cast */}
          <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-8 w-24 rounded-md" />
              <Skeleton className="h-8 w-28 rounded-md" />
              <Skeleton className="h-8 w-20 rounded-md" />
              <Skeleton className="h-8 w-32 rounded-md" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * AI Summary Loading Skeleton
 * Shown while AI analysis is being generated
 */
export function AISummarySkeleton() {
  return (
    <div className="rounded-lg border bg-card/50 overflow-hidden animate-pulse">
      {/* Gradient line */}
      <div className="h-1 w-full bg-muted" />

      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-5 rounded-full" />
            <Skeleton className="h-6 w-40" />
          </div>
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>

        {/* Summary */}
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>

        {/* Themes */}
        <div className="space-y-3">
          <Skeleton className="h-4 w-36" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-28 rounded-lg" />
            <Skeleton className="h-10 w-32 rounded-lg" />
            <Skeleton className="h-10 w-24 rounded-lg" />
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-border/50">
          <Skeleton className="h-3 w-48" />
        </div>
      </div>
    </div>
  );
}

/**
 * Full Page Loading State
 * Combines both skeletons for the complete loading experience
 */
export function FullPageSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in">
      <MovieCardSkeleton />
      <AISummarySkeleton />
    </div>
  );
}

/**
 * Input Form Loading State
 * Shown when the form is in loading state
 */
export function InputFormSkeleton() {
  return (
    <div className="w-full max-w-xl mx-auto space-y-4 animate-pulse">
      <div className="relative">
        <Skeleton className="h-14 w-full rounded-md" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
  );
}
