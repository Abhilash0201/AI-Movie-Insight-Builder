/**
 * Type definitions for the AI Movie Insight Builder application
 */

// Sentiment types
export type SentimentType = 'positive' | 'mixed' | 'negative';

// AI Analysis result
export interface AIAnalysis {
  summary: string;
  sentiment: SentimentType;
  top_themes: string[];
}

// Movie metadata from OMDb API
export interface MovieMetadata {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Poster: string;
  Ratings: Array<{
    Source: string;
    Value: string;
  }>;
  Metascore: string;
  imdbRating: string;
  imdbVotes: string;
  imdbID: string;
  Type: string;
  DVD?: string;
  BoxOffice?: string;
  Production?: string;
  Website?: string;
  Response: string;
  Error?: string;
}

// Review data structure
export interface Review {
  id: string;
  content: string;
  author?: string;
  rating?: number;
  source: string;
}

// Complete movie data response
export interface MovieData {
  metadata: MovieMetadata;
  reviews: Review[];
  analysis: AIAnalysis;
}

// API request/response types
export interface MovieRequest {
  imdbId: string;
}

export interface MovieResponse {
  success: boolean;
  data?: MovieData;
  error?: string;
  errorCode?: ErrorCode;
}

// Error codes for better error handling
export type ErrorCode = 
  | 'INVALID_IMDB_ID'
  | 'MOVIE_NOT_FOUND'
  | 'METADATA_FETCH_FAILED'
  | 'REVIEWS_FETCH_FAILED'
  | 'AI_ANALYSIS_FAILED'
  | 'INTERNAL_ERROR';

// UI Component prop types
export interface MovieInputFormProps {
  onSubmit: (imdbId: string) => void;
  isLoading: boolean;
}

export interface MovieDetailsCardProps {
  metadata: MovieMetadata;
}

export interface AISummarySectionProps {
  analysis: AIAnalysis;
}

export interface SentimentBadgeProps {
  sentiment: SentimentType;
  size?: 'sm' | 'md' | 'lg';
}

export interface ErrorDisplayProps {
  error: string;
  errorCode?: ErrorCode;
  onRetry?: () => void;
}
