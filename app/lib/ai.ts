import { AIAnalysis, Review } from '@/app/types';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

/**
 * System prompt for the AI sentiment analysis
 * This ensures consistent, structured JSON output
 */
const SENTIMENT_SYSTEM_PROMPT = `You are an expert film critic and sentiment analyst. Your task is to analyze movie reviews and provide a structured sentiment analysis.

You must respond with a valid JSON object containing exactly these fields:
- "summary": A concise summary (max 120 words) of the overall audience sentiment, highlighting key points of consensus and disagreement
- "sentiment": One of "positive", "mixed", or "negative" based on the overall tone of reviews
- "top_themes": An array of exactly 3 short strings (2-4 words each) representing the most discussed themes in the reviews

Guidelines:
- Be objective and base your analysis only on the provided reviews
- The summary should capture the nuance of mixed opinions when they exist
- Sentiment should reflect the dominant tone: positive (>60% positive), mixed (balanced), negative (>60% negative)
- Themes should be specific to the movie's content, not generic (e.g., "visual effects" not "good movie")

Example response format:
{
  "summary": "Audiences widely praise the stunning visual effects and compelling lead performance. However, some find the pacing slow in the second act. Overall, fans of the genre are satisfied despite minor criticisms.",
  "sentiment": "positive",
  "top_themes": ["visual effects", "lead performance", "pacing issues"]
}`;

/**
 * Parses and validates the AI response
 * @param responseText - Raw response from AI
 * @returns Parsed AIAnalysis object
 */
export function parseAIResponse(responseText: string): AIAnalysis {
  try {
    // Try to extract JSON from the response (in case there's markdown or extra text)
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const jsonString = jsonMatch ? jsonMatch[0] : responseText;
    
    const parsed = JSON.parse(jsonString);

    // Validate required fields
    if (!parsed.summary || typeof parsed.summary !== 'string') {
      throw new Error('Missing or invalid "summary" field');
    }

    if (!parsed.sentiment || !['positive', 'mixed', 'negative'].includes(parsed.sentiment)) {
      throw new Error('Missing or invalid "sentiment" field');
    }

    if (!Array.isArray(parsed.top_themes) || parsed.top_themes.length !== 3) {
      throw new Error('Missing or invalid "top_themes" field - must be array of 3 strings');
    }

    // Validate theme strings
    const validThemes = parsed.top_themes.every(
      (theme: unknown) => typeof theme === 'string' && theme.length > 0
    );
    
    if (!validThemes) {
      throw new Error('All themes must be non-empty strings');
    }

    // Ensure summary is within word limit (approximately)
    const words = parsed.summary.split(/\s+/);
    let summary = parsed.summary;
    if (words.length > 130) {
      summary = words.slice(0, 120).join(' ') + '...';
    }

    return {
      summary: summary.trim(),
      sentiment: parsed.sentiment as 'positive' | 'mixed' | 'negative',
      top_themes: parsed.top_themes.map((t: string) => t.trim()),
    };
  } catch (error) {
    console.error('Failed to parse AI response:', error);
    console.error('Raw response:', responseText);
    
    // Return fallback analysis
    return generateFallbackAnalysis();
  }
}

/**
 * Generates a fallback analysis when AI parsing fails
 * @returns Default AIAnalysis object
 */
function generateFallbackAnalysis(): AIAnalysis {
  return {
    summary: 'Based on the available reviews, audiences have expressed a range of opinions about this film. Some viewers appreciate the creative elements and performances, while others have raised concerns about certain aspects of the production. The overall reception appears to be mixed with valid points on both sides.',
    sentiment: 'mixed',
    top_themes: ['audience reception', 'critical response', 'viewer opinions'],
  };
}

/**
 * Analyzes movie reviews using AI
 * @param reviews - Array of reviews to analyze
 * @param movieTitle - Title of the movie for context
 * @param apiKey - OpenRouter API key
 * @returns AIAnalysis object
 */
export async function analyzeReviewsWithAI(
  reviews: Review[],
  movieTitle: string,
  apiKey: string
): Promise<AIAnalysis> {
  if (!apiKey) {
    console.warn('OPENROUTER_API_KEY not configured, using fallback analysis');
    return generateFallbackAnalysis();
  }

  if (!reviews || reviews.length === 0) {
    return generateFallbackAnalysis();
  }

  // Prepare reviews text for the prompt
  const reviewsText = reviews
    .map((review, index) => `Review ${index + 1} (Rating: ${review.rating || 'N/A'}/10): ${review.content}`)
    .join('\n\n');

  const userPrompt = `Analyze the following audience reviews for the movie "${movieTitle}":\n\n${reviewsText}`;

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        'X-Title': 'AI Movie Insight Builder',
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3.5-haiku',
        messages: [
          { role: 'system', content: SENTIMENT_SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3, // Lower temperature for more consistent output
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('OpenRouter API error:', errorData);
      throw new Error(`AI analysis failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.choices || !data.choices[0]?.message?.content) {
      throw new Error('Invalid response structure from AI API');
    }

    const aiResponse = data.choices[0].message.content;
    return parseAIResponse(aiResponse);
  } catch (error) {
    console.error('AI analysis error:', error);
    return generateFallbackAnalysis();
  }
}

/**
 * Analyzes reviews with a local fallback when API is unavailable
 * This provides basic sentiment analysis without external API calls
 * @param reviews - Array of reviews
 * @returns AIAnalysis object
 */
export function analyzeReviewsLocal(reviews: Review[]): AIAnalysis {
  if (!reviews || reviews.length === 0) {
    return generateFallbackAnalysis();
  }

  // Calculate average rating
  const ratings = reviews
    .map(r => r.rating)
    .filter((r): r is number => r !== undefined);
  
  const avgRating = ratings.length > 0 
    ? ratings.reduce((a, b) => a + b, 0) / ratings.length 
    : 7;

  // Determine sentiment based on average rating
  let sentiment: 'positive' | 'mixed' | 'negative';
  if (avgRating >= 7) {
    sentiment = 'positive';
  } else if (avgRating >= 5) {
    sentiment = 'mixed';
  } else {
    sentiment = 'negative';
  }

  // Extract common words for themes (simplified)
  const allText = reviews.map(r => r.content.toLowerCase()).join(' ');
  const commonThemes = [
    { word: 'acting', theme: 'acting performance' },
    { word: 'performance', theme: 'acting performance' },
    { word: 'story', theme: 'storytelling' },
    { word: 'plot', theme: 'storytelling' },
    { word: 'visual', theme: 'visual effects' },
    { word: 'effects', theme: 'visual effects' },
    { word: 'cinematography', theme: 'visual style' },
    { word: 'director', theme: 'direction' },
    { word: 'pacing', theme: 'pacing' },
    { word: 'soundtrack', theme: 'music score' },
    { word: 'music', theme: 'music score' },
    { word: 'character', theme: 'character development' },
  ];

  const foundThemes = commonThemes
    .filter(({ word }) => allText.includes(word))
    .map(({ theme }) => theme)
    .filter((theme, index, self) => self.indexOf(theme) === index)
    .slice(0, 3);

  // Ensure we have 3 themes
  while (foundThemes.length < 3) {
    const defaults = ['audience reception', 'critical response', 'viewer opinions'];
    if (!foundThemes.includes(defaults[foundThemes.length])) {
      foundThemes.push(defaults[foundThemes.length]);
    } else {
      foundThemes.push(`aspect ${foundThemes.length + 1}`);
    }
  }

  // Generate summary based on sentiment
  let summary: string;
  if (sentiment === 'positive') {
    summary = `Audiences have responded very positively to this film, with an average rating of ${avgRating.toFixed(1)}/10. Viewers frequently praise the ${foundThemes[0]} and appreciate the ${foundThemes[1]}. While minor criticisms exist, the overall reception is enthusiastic and recommendations are common.`;
  } else if (sentiment === 'mixed') {
    summary = `Audience reactions to this film are mixed, with an average rating of ${avgRating.toFixed(1)}/10. While some viewers appreciate the ${foundThemes[0]} and ${foundThemes[1]}, others have expressed reservations. The film seems to divide opinion, with enjoyment often depending on personal preferences.`;
  } else {
    summary = `Audience reception has been generally negative, with an average rating of ${avgRating.toFixed(1)}/10. Viewers have raised concerns about the ${foundThemes[0]} and ${foundThemes[1]}. While a few positive elements are noted, most reviews express disappointment with the overall experience.`;
  }

  return {
    summary: summary.slice(0, 500),
    sentiment,
    top_themes: foundThemes.slice(0, 3),
  };
}
