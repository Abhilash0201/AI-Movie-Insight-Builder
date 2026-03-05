'use client';

import React, { useState, useCallback } from 'react';
import { Search, Film } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn, isValidImdbId } from '@/app/lib/utils';

interface MovieInputFormProps {
  onSubmit: (imdbId: string) => void;
  isLoading: boolean;
}

/**
 * Movie Input Form Component
 * Allows users to enter an IMDb ID and submit for analysis
 */
export function MovieInputForm({ onSubmit, isLoading }: MovieInputFormProps) {
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const validateInput = useCallback((value: string): boolean => {
    if (!value.trim()) {
      setError('Please enter an IMDb ID');
      return false;
    }
    
    if (!isValidImdbId(value)) {
      setError('Invalid IMDb ID format. Use format: tt0133093');
      return false;
    }
    
    setError(null);
    return true;
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    
    if (touched) {
      validateInput(value);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    
    if (validateInput(inputValue)) {
      onSubmit(inputValue.trim().toLowerCase());
    }
  };

  const handleBlur = () => {
    setTouched(true);
    validateInput(inputValue);
  };

  // Example IDs for quick selection
  const exampleIds = [
    { id: 'tt0133093', label: 'The Matrix' },
    { id: 'tt0111161', label: 'Shawshank' },
    { id: 'tt0468569', label: 'Dark Knight' },
  ];

  const handleExampleClick = (id: string) => {
    setInputValue(id);
    setError(null);
    setTouched(true);
    onSubmit(id);
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Film className="h-5 w-5 text-muted-foreground" />
          </div>
          <Input
            type="text"
            placeholder="Enter IMDb ID (e.g., tt0133093)"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleBlur}
            disabled={isLoading}
            className={cn(
              'pl-12 pr-32 h-14 text-lg bg-card border-2 transition-all duration-200',
              'placeholder:text-muted-foreground/60',
              'focus-visible:ring-primary focus-visible:ring-offset-2',
              error && touched && 'border-destructive focus-visible:border-destructive',
              !error && touched && inputValue && 'border-green-500/50'
            )}
            aria-invalid={!!error}
            aria-describedby={error ? 'imdb-error' : undefined}
          />
          <div className="absolute inset-y-0 right-2 flex items-center">
            <Button
              type="submit"
              disabled={isLoading}
              className="h-10 px-4 bg-primary hover:bg-primary/90 transition-all duration-200"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Analyzing
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  Analyze
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Error message */}
        {error && touched && (
          <p 
            id="imdb-error" 
            className="text-sm text-destructive animate-fade-in pl-1"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* Quick examples */}
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground pl-1">
          <span>Try:</span>
          {exampleIds.map((example) => (
            <button
              key={example.id}
              type="button"
              onClick={() => handleExampleClick(example.id)}
              disabled={isLoading}
              className="text-primary hover:text-primary/80 hover:underline transition-colors disabled:opacity-50"
            >
              {example.label}
            </button>
          ))}
        </div>
      </form>
    </div>
  );
}
