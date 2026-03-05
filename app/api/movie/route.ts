import { NextRequest, NextResponse } from 'next/server';
import { MovieRequest, MovieResponse, ErrorCode } from '@/app/types';
import { isValidImdbId, formatImdbId } from '@/app/lib/utils';
import { fetchMovieMetadata, fetchMovieReviews } from '@/app/lib/omdb';
import { analyzeReviewsWithAI, analyzeReviewsLocal } from '@/app/lib/ai';

/**
 * POST /api/movie
 * Main API endpoint for fetching movie data and AI sentiment analysis
 */
export async function POST(request: NextRequest): Promise<NextResponse<MovieResponse>> {
  try {
    // Parse request body
    let body: MovieRequest;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid JSON in request body',
          errorCode: 'INVALID_IMDB_ID',
        },
        { status: 400 }
      );
    }

    const { imdbId } = body;

    // Validate IMDb ID format
    if (!imdbId || !isValidImdbId(imdbId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid IMDb ID format. ID must start with "tt" followed by 7-9 digits (e.g., tt0133093)',
          errorCode: 'INVALID_IMDB_ID',
        },
        { status: 400 }
      );
    }

    const formattedId = formatImdbId(imdbId);
    if (!formattedId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to format IMDb ID',
          errorCode: 'INVALID_IMDB_ID',
        },
        { status: 400 }
      );
    }

    // Get API keys from environment
    const omdbApiKey = process.env.OMDB_API_KEY;
    const openRouterApiKey = process.env.OPENROUTER_API_KEY;

    if (!omdbApiKey) {
      console.error('OMDB_API_KEY is not configured');
      return NextResponse.json(
        {
          success: false,
          error: 'Server configuration error: Movie database API key is missing',
          errorCode: 'INTERNAL_ERROR',
        },
        { status: 500 }
      );
    }

    // Fetch movie metadata
    let metadata;
    try {
      metadata = await fetchMovieMetadata(formattedId, omdbApiKey);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      if (errorMessage === 'MOVIE_NOT_FOUND') {
        return NextResponse.json(
          {
            success: false,
            error: `Movie with ID "${imdbId}" was not found. Please check the ID and try again.`,
            errorCode: 'MOVIE_NOT_FOUND',
          },
          { status: 404 }
        );
      }

      console.error('Metadata fetch error:', error);
      return NextResponse.json(
        {
          success: false,
          error: `Failed to fetch movie metadata: ${errorMessage}`,
          errorCode: 'METADATA_FETCH_FAILED',
        },
        { status: 502 }
      );
    }

    // Fetch or generate reviews
    let reviews: any[] = [];
    try {
      reviews = await fetchMovieReviews(metadata);
    } catch (error) {
      console.error('Reviews fetch error:', error);
      // Continue with empty reviews - AI can handle this
      reviews = [];
    }

    // Analyze reviews with AI
    let analysis;
    try {
      // Try AI analysis if API key is available
      if (openRouterApiKey && reviews.length > 0) {
        analysis = await analyzeReviewsWithAI(reviews, metadata.Title, openRouterApiKey);
      } else {
        // Fall back to local analysis
        analysis = analyzeReviewsLocal(reviews);
      }
    } catch (error) {
      console.error('AI analysis error:', error);
      // Use local fallback analysis
      analysis = analyzeReviewsLocal(reviews);
    }

    // Return successful response
    return NextResponse.json(
      {
        success: true,
        data: {
          metadata,
          reviews,
          analysis,
        },
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Unexpected error in /api/movie:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        errorCode: 'INTERNAL_ERROR',
      },
      { status: 500 }
    );
  }
}

/**
 * GET handler for health check
 */
export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    {
      status: 'ok',
      message: 'Movie API is running. Use POST /api/movie with { imdbId: "tt0133093" }',
    },
    { status: 200 }
  );
}
