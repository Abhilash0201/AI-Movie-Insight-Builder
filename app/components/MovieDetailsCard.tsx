'use client';

import React from 'react';
import Image from 'next/image';
import { Star, Calendar, Clock, Users, Clapperboard, Award } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { cn, formatNumber, truncateText } from '@/app/lib/utils';
import { MovieMetadata } from '@/app/types';

interface MovieDetailsCardProps {
  metadata: MovieMetadata;
}

/**
 * Movie Details Card Component
 * Displays movie poster, title, rating, cast, and other metadata
 */
export function MovieDetailsCard({ metadata }: MovieDetailsCardProps) {
  // Parse IMDb rating
  const imdbRating = parseFloat(metadata.imdbRating);
  const hasRating = !isNaN(imdbRating);

  // Parse IMDb votes
  const imdbVotes = metadata.imdbVotes ? formatNumber(metadata.imdbVotes) : 'N/A';

  // Get Rotten Tomatoes rating if available
  const rtRating = metadata.Ratings?.find(r => r.Source === 'Rotten Tomatoes')?.Value;

  // Parse actors list
  const actors = metadata.Actors?.split(',').map(a => a.trim()).filter(Boolean) || [];

  // Parse genres
  const genres = metadata.Genre?.split(',').map(g => g.trim()).filter(Boolean) || [];

  return (
    <Card className={cn(
      "overflow-hidden bg-card/50 backdrop-blur-sm border-border/50",
      "transition-all duration-500 animate-fade-in"
    )}>
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row">
          {/* Poster */}
          <div className="relative w-full md:w-72 lg:w-80 flex-shrink-0">
            <div className="aspect-[2/3] relative bg-muted">
              {metadata.Poster && metadata.Poster !== 'N/A' ? (
                <Image
                  src={metadata.Poster}
                  alt={`${metadata.Title} poster`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 320px"
                  priority
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-muted to-muted/50">
                  <Clapperboard className="h-16 w-16 text-muted-foreground/30" />
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 md:p-8">
            {/* Title and Year */}
            <div className="mb-4">
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-2">
                {metadata.Title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {metadata.Year}
                </span>
                {metadata.Runtime !== 'N/A' && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {metadata.Runtime}
                  </span>
                )}
                {metadata.Rated && metadata.Rated !== 'N/A' && (
                  <span className="px-2 py-0.5 text-xs font-medium bg-muted rounded">
                    {metadata.Rated}
                  </span>
                )}
              </div>
            </div>

            {/* Ratings */}
            <div className="flex flex-wrap gap-4 mb-6">
              {hasRating && (
                <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-lg">
                  <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  <div>
                    <span className="text-lg font-bold text-foreground">{imdbRating}</span>
                    <span className="text-sm text-muted-foreground">/10</span>
                  </div>
                  <span className="text-xs text-muted-foreground ml-1">
                    ({imdbVotes} votes)
                  </span>
                </div>
              )}
              
              {rtRating && (
                <div className="flex items-center gap-2 bg-emerald-500/10 px-4 py-2 rounded-lg">
                  <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">RT</span>
                  </div>
                  <span className="text-lg font-bold text-emerald-400">{rtRating}</span>
                </div>
              )}

              {metadata.Metascore && metadata.Metascore !== 'N/A' && (
                <div className="flex items-center gap-2 bg-blue-500/10 px-4 py-2 rounded-lg">
                  <span className="text-lg font-bold text-blue-400">{metadata.Metascore}</span>
                  <span className="text-xs text-muted-foreground">Metascore</span>
                </div>
              )}
            </div>

            {/* Genres */}
            {genres.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {genres.map((genre) => (
                  <span
                    key={genre}
                    className="px-3 py-1 text-sm bg-secondary text-secondary-foreground rounded-full"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}

            {/* Plot */}
            {metadata.Plot && metadata.Plot !== 'N/A' && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                  Plot Summary
                </h3>
                <p className="text-foreground leading-relaxed">
                  {metadata.Plot}
                </p>
              </div>
            )}

            {/* Cast */}
            {actors.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wide flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Cast
                </h3>
                <div className="flex flex-wrap gap-2">
                  {actors.map((actor) => (
                    <span
                      key={actor}
                      className="text-sm text-foreground bg-muted px-3 py-1.5 rounded-md"
                    >
                      {actor}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Director */}
            {metadata.Director && metadata.Director !== 'N/A' && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="font-medium">Director:</span>
                <span className="text-foreground">{metadata.Director}</span>
              </div>
            )}

            {/* Awards */}
            {metadata.Awards && metadata.Awards !== 'N/A' && (
              <div className="mt-4 flex items-start gap-2 text-sm">
                <Award className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                <span className="text-muted-foreground">{metadata.Awards}</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
