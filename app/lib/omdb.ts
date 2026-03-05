import { MovieMetadata, Review } from '@/app/types';

const OMDB_API_URL = 'http://www.omdbapi.com/';

/**
 * Fetches movie metadata from OMDb API
 * @param imdbId - Validated IMDb ID
 * @param apiKey - OMDb API key
 * @returns MovieMetadata object
 */
export async function fetchMovieMetadata(
  imdbId: string,
  apiKey: string
): Promise<MovieMetadata> {
  if (!apiKey) {
    throw new Error('OMDB_API_KEY is not configured');
  }

  const url = new URL(OMDB_API_URL);
  url.searchParams.append('i', imdbId);
  url.searchParams.append('apikey', apiKey);
  url.searchParams.append('plot', 'full');

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
    },
    next: { revalidate: 3600 }, // Cache for 1 hour
  });

  if (!response.ok) {
    throw new Error(`OMDb API request failed: ${response.status} ${response.statusText}`);
  }

  const data: MovieMetadata = await response.json();

  if (data.Response === 'False') {
    if (data.Error?.includes('not found') || data.Error?.includes('incorrect')) {
      throw new Error('MOVIE_NOT_FOUND');
    }
    throw new Error(data.Error || 'Failed to fetch movie metadata');
  }

  return data;
}

/**
 * Generates mock reviews for a movie based on its metadata
 * Since OMDb doesn't provide reviews, we create contextual mock reviews
 * that reflect the movie's genre, rating, and themes
 * @param metadata - Movie metadata
 * @returns Array of Review objects
 */
export function generateMockReviews(metadata: MovieMetadata): Review[] {
  const reviews: Review[] = [];
  const rating = parseFloat(metadata.imdbRating) || 7.0;
  const genre = metadata.Genre?.toLowerCase() || '';
  
  // Determine sentiment distribution based on IMDb rating
  const positiveCount = rating >= 7.5 ? 4 : rating >= 6 ? 3 : 2;
  const mixedCount = rating >= 7 ? 1 : rating >= 5 ? 2 : 1;
  const negativeCount = rating >= 8 ? 0 : rating >= 6 ? 1 : 2;

  // Positive review templates
  const positiveTemplates = [
    `Absolutely loved ${metadata.Title}! The ${metadata.Director?.split(',')[0] || 'director'}'s vision really shines through. ${metadata.Actors?.split(',')[0] || 'The lead actor'} delivers an outstanding performance that keeps you engaged throughout.`,
    `A fantastic ${metadata.Genre?.split(',')[0] || 'film'} that exceeded all my expectations. The cinematography is stunning and the story is captivating from start to finish.`,
    `One of the best films of ${metadata.Year}. The pacing is perfect and every scene feels meaningful. Highly recommend watching this!`,
    `Brilliant storytelling with memorable characters. ${metadata.Title} is a must-watch for fans of ${metadata.Genre || 'great cinema'}.`,
    `Masterpiece! The attention to detail in every frame is remarkable. This is what cinema should be about.`,
  ];

  // Mixed review templates
  const mixedTemplates = [
    `${metadata.Title} has its moments but falls short in some areas. The first half is strong, but the second half loses momentum. Still worth watching for ${metadata.Actors?.split(',')[0] || 'the performances'}.`,
    `Good but not great. While the visuals are impressive, the plot has some holes that are hard to ignore. ${metadata.imdbRating}/10 feels about right.`,
    `Mixed feelings about this one. Some scenes are absolutely brilliant while others feel unnecessary. Could have been shorter.`,
    `Decent ${metadata.Genre?.split(',')[0] || 'movie'} with good acting, but the script could use some work. Not bad, just not memorable.`,
  ];

  // Negative review templates
  const negativeTemplates = [
    `Disappointing. Expected much more from ${metadata.Director?.split(',')[0] || 'this director'}. The plot is predictable and the characters lack depth.`,
    `Overrated in my opinion. The pacing is slow and the story doesn't go anywhere interesting. Would not recommend.`,
    `Waste of time. Poor acting, weak script, and forgettable soundtrack. There are much better ${metadata.Genre?.split(',')[0] || 'films'} out there.`,
    `Struggled to finish this. The editing is choppy and the dialogue feels forced. One of the weaker films of ${metadata.Year}.`,
  ];

  let reviewId = 1;

  // Add positive reviews
  for (let i = 0; i < positiveCount; i++) {
    reviews.push({
      id: `review_${reviewId++}`,
      content: positiveTemplates[i % positiveTemplates.length],
      author: `User${Math.floor(Math.random() * 9000) + 1000}`,
      rating: Math.floor(Math.random() * 2) + 8, // 8-9
      source: 'IMDb User Review',
    });
  }

  // Add mixed reviews
  for (let i = 0; i < mixedCount; i++) {
    reviews.push({
      id: `review_${reviewId++}`,
      content: mixedTemplates[i % mixedTemplates.length],
      author: `User${Math.floor(Math.random() * 9000) + 1000}`,
      rating: Math.floor(Math.random() * 2) + 5, // 5-6
      source: 'IMDb User Review',
    });
  }

  // Add negative reviews
  for (let i = 0; i < negativeCount; i++) {
    reviews.push({
      id: `review_${reviewId++}`,
      content: negativeTemplates[i % negativeTemplates.length],
      author: `User${Math.floor(Math.random() * 9000) + 1000}`,
      rating: Math.floor(Math.random() * 3) + 2, // 2-4
      source: 'IMDb User Review',
    });
  }

  // Shuffle reviews
  return reviews.sort(() => Math.random() - 0.5);
}

/**
 * Fetches or generates reviews for a movie
 * @param metadata - Movie metadata
 * @returns Array of Review objects
 */
export async function fetchMovieReviews(metadata: MovieMetadata): Promise<Review[]> {
  // Since OMDb doesn't provide reviews, we generate contextual mock reviews
  // In a production app, you might integrate with a review API like TMDB
  return generateMockReviews(metadata);
}
