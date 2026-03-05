'use client';

import React from 'react';
import { TrendingUp, Minus, TrendingDown } from 'lucide-react';
import { cn } from '@/app/lib/utils';
import { SentimentType } from '@/app/types';

interface SentimentBadgeProps {
  sentiment: SentimentType;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

/**
 * Sentiment Badge Component
 * Displays the sentiment classification with appropriate styling
 */
export function SentimentBadge({ 
  sentiment, 
  size = 'md',
  showIcon = true 
}: SentimentBadgeProps) {
  const config = {
    positive: {
      label: 'Positive',
      icon: TrendingUp,
      gradient: 'from-emerald-500/20 to-green-500/20',
      border: 'border-emerald-500/30',
      text: 'text-emerald-400',
      iconColor: 'text-emerald-400',
      glow: 'shadow-emerald-500/20',
    },
    mixed: {
      label: 'Mixed',
      icon: Minus,
      gradient: 'from-amber-500/20 to-yellow-500/20',
      border: 'border-amber-500/30',
      text: 'text-amber-400',
      iconColor: 'text-amber-400',
      glow: 'shadow-amber-500/20',
    },
    negative: {
      label: 'Negative',
      icon: TrendingDown,
      gradient: 'from-rose-500/20 to-red-500/20',
      border: 'border-rose-500/30',
      text: 'text-rose-400',
      iconColor: 'text-rose-400',
      glow: 'shadow-rose-500/20',
    },
  };

  const { label, icon: Icon, gradient, border, text, iconColor, glow } = config[sentiment];

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-3 py-1 text-sm gap-1.5',
    lg: 'px-4 py-2 text-base gap-2',
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium border backdrop-blur-sm',
        'bg-gradient-to-r',
        gradient,
        border,
        text,
        sizeClasses[size],
        'shadow-lg',
        glow,
        'transition-all duration-300 hover:scale-105'
      )}
    >
      {showIcon && <Icon className={cn(iconSizes[size], iconColor)} />}
      {label}
    </span>
  );
}
