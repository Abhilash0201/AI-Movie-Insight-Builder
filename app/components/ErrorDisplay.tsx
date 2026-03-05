'use client';

import React from 'react';
import { AlertCircle, RefreshCw, SearchX, ServerOff, Key } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { cn } from '@/app/lib/utils';
import { ErrorCode } from '@/app/types';

interface ErrorDisplayProps {
  error: string;
  errorCode?: ErrorCode;
  onRetry?: () => void;
}

/**
 * Error Display Component
 * Shows user-friendly error messages with appropriate icons and actions
 */
export function ErrorDisplay({ error, errorCode, onRetry }: ErrorDisplayProps) {
  const getErrorConfig = (code?: ErrorCode) => {
    switch (code) {
      case 'INVALID_IMDB_ID':
        return {
          icon: SearchX,
          title: 'Invalid Movie ID',
          color: 'text-amber-400',
          bgColor: 'bg-amber-500/10',
          borderColor: 'border-amber-500/30',
        };
      case 'MOVIE_NOT_FOUND':
        return {
          icon: SearchX,
          title: 'Movie Not Found',
          color: 'text-amber-400',
          bgColor: 'bg-amber-500/10',
          borderColor: 'border-amber-500/30',
        };
      case 'METADATA_FETCH_FAILED':
      case 'REVIEWS_FETCH_FAILED':
        return {
          icon: ServerOff,
          title: 'Service Unavailable',
          color: 'text-orange-400',
          bgColor: 'bg-orange-500/10',
          borderColor: 'border-orange-500/30',
        };
      case 'AI_ANALYSIS_FAILED':
        return {
          icon: AlertCircle,
          title: 'Analysis Failed',
          color: 'text-blue-400',
          bgColor: 'bg-blue-500/10',
          borderColor: 'border-blue-500/30',
        };
      case 'INTERNAL_ERROR':
      default:
        return {
          icon: Key,
          title: 'Something Went Wrong',
          color: 'text-rose-400',
          bgColor: 'bg-rose-500/10',
          borderColor: 'border-rose-500/30',
        };
    }
  };

  const config = getErrorConfig(errorCode);
  const Icon = config.icon;

  return (
    <Card className={cn(
      "overflow-hidden backdrop-blur-sm",
      config.bgColor,
      config.borderColor,
      "border-2",
      "animate-fade-in"
    )}>
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className={cn(
            "p-3 rounded-full flex-shrink-0",
            config.bgColor
          )}>
            <Icon className={cn("h-6 w-6", config.color)} />
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 className={cn("text-lg font-semibold mb-1", config.color)}>
              {config.title}
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {error}
            </p>
          </div>

          {onRetry && (
            <Button
              onClick={onRetry}
              variant="outline"
              className={cn(
                "flex-shrink-0 border-current hover:bg-current/10",
                config.color
              )}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
