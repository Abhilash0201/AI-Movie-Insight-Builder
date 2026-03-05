'use client';

import React from 'react';
import { Sparkles, MessageSquareQuote, Tag } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { SentimentBadge } from './SentimentBadge';
import { cn } from '@/app/lib/utils';
import { AIAnalysis } from '@/app/types';

interface AISummarySectionProps {
  analysis: AIAnalysis;
}

/**
 * AI Summary Section Component
 * Displays AI-generated sentiment analysis, summary, and top themes
 */
export function AISummarySection({ analysis }: AISummarySectionProps) {
  const { summary, sentiment, top_themes } = analysis;

  return (
    <Card className={cn(
      "bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm border-border/50",
      "overflow-hidden transition-all duration-500 animate-fade-in"
    )}>
      {/* Decorative gradient line */}
      <div className={cn(
        "h-1 w-full",
        sentiment === 'positive' && "bg-gradient-to-r from-emerald-500 to-green-400",
        sentiment === 'mixed' && "bg-gradient-to-r from-amber-500 to-yellow-400",
        sentiment === 'negative' && "bg-gradient-to-r from-rose-500 to-red-400"
      )} />

      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Audience Insights
          </CardTitle>
          <SentimentBadge sentiment={sentiment} size="md" />
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Summary */}
        <div className="relative">
          <div className="absolute -left-2 top-0 text-primary/20">
            <MessageSquareQuote className="h-8 w-8" />
          </div>
          <div className="pl-8">
            <h4 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
              Sentiment Summary
            </h4>
            <p className="text-foreground leading-relaxed text-base">
              {summary}
            </p>
          </div>
        </div>

        {/* Top Themes */}
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide flex items-center gap-2">
            <Tag className="h-4 w-4" />
            Top Discussion Themes
          </h4>
          <div className="flex flex-wrap gap-2">
            {top_themes.map((theme, index) => (
              <span
                key={index}
                className={cn(
                  "px-4 py-2 text-sm font-medium rounded-lg",
                  "bg-primary/10 text-primary border border-primary/20",
                  "transition-all duration-300 hover:bg-primary/20 hover:scale-105",
                  "animate-slide-in"
                )}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {theme}
              </span>
            ))}
          </div>
        </div>

        {/* Footer note */}
        <div className="pt-4 border-t border-border/50">
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Sparkles className="h-3 w-3" />
            Analysis generated from audience reviews using AI
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
