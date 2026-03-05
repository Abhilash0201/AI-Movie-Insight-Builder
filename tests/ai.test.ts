/**
 * Unit tests for AI integration layer
 */

import { parseAIResponse, analyzeReviewsLocal } from '../app/lib/ai';
import { AIAnalysis, Review } from '../app/types';

describe('AI Integration', () => {
  describe('parseAIResponse', () => {
    it('should parse valid AI response correctly', () => {
      const validResponse = JSON.stringify({
        summary: 'This is a great movie that audiences love.',
        sentiment: 'positive',
        top_themes: ['acting', 'visual effects', 'storytelling']
      });

      const result = parseAIResponse(validResponse);

      expect(result.summary).toBe('This is a great movie that audiences love.');
      expect(result.sentiment).toBe('positive');
      expect(result.top_themes).toEqual(['acting', 'visual effects', 'storytelling']);
    });

    it('should handle JSON embedded in markdown', () => {
      const markdownResponse = `
        Here's the analysis:
        \`\`\`json
        {
          "summary": "Mixed reception from audiences.",
          "sentiment": "mixed",
          "top_themes": ["pacing", "character development", "ending"]
        }
        \`\`\`
      `;

      const result = parseAIResponse(markdownResponse);

      expect(result.sentiment).toBe('mixed');
      expect(result.top_themes).toHaveLength(3);
    });

    it('should truncate summary if too long', () => {
      const longSummary = 'Word '.repeat(150);
      const response = JSON.stringify({
        summary: longSummary,
        sentiment: 'positive',
        top_themes: ['theme1', 'theme2', 'theme3']
      });

      const result = parseAIResponse(response);
      const wordCount = result.summary.split(/\s+/).length;
      
      expect(wordCount).toBeLessThanOrEqual(125); // Should be truncated
    });

    it('should return fallback for invalid JSON', () => {
      const invalidResponse = 'This is not valid JSON';

      const result = parseAIResponse(invalidResponse);

      expect(result.sentiment).toBe('mixed');
      expect(result.summary).toContain('range of opinions');
      expect(result.top_themes).toHaveLength(3);
    });

    it('should return fallback for missing required fields', () => {
      const incompleteResponse = JSON.stringify({
        summary: 'Only summary provided'
        // missing sentiment and top_themes
      });

      const result = parseAIResponse(incompleteResponse);

      expect(result.sentiment).toBe('mixed');
      expect(result.top_themes).toBeDefined();
    });

    it('should return fallback for invalid sentiment value', () => {
      const invalidSentiment = JSON.stringify({
        summary: 'Test summary',
        sentiment: 'invalid_sentiment',
        top_themes: ['theme1', 'theme2', 'theme3']
      });

      const result = parseAIResponse(invalidSentiment);

      expect(result.sentiment).toBe('mixed');
    });

    it('should return fallback for wrong number of themes', () => {
      const wrongThemes = JSON.stringify({
        summary: 'Test summary',
        sentiment: 'positive',
        top_themes: ['theme1', 'theme2'] // Only 2 themes
      });

      const result = parseAIResponse(wrongThemes);

      expect(result.sentiment).toBe('mixed');
    });

    it('should handle empty themes array', () => {
      const emptyThemes = JSON.stringify({
        summary: 'Test summary',
        sentiment: 'positive',
        top_themes: []
      });

      const result = parseAIResponse(emptyThemes);

      expect(result.sentiment).toBe('mixed');
    });
  });

  describe('analyzeReviewsLocal', () => {
    const mockReviews: Review[] = [
      {
        id: '1',
        content: 'Great acting and amazing visual effects!',
        rating: 9,
        source: 'Test'
      },
      {
        id: '2',
        content: 'Good story but pacing was slow.',
        rating: 7,
        source: 'Test'
      },
      {
        id: '3',
        content: 'Loved the cinematography and soundtrack.',
        rating: 8,
        source: 'Test'
      }
    ];

    it('should return fallback for empty reviews', () => {
      const result = analyzeReviewsLocal([]);

      expect(result.sentiment).toBe('mixed');
      expect(result.summary).toContain('range of opinions');
    });

    it('should classify positive sentiment for high ratings', () => {
      const highRatedReviews: Review[] = [
        { id: '1', content: 'Amazing!', rating: 9, source: 'Test' },
        { id: '2', content: 'Loved it!', rating: 10, source: 'Test' },
        { id: '3', content: 'Great movie!', rating: 8, source: 'Test' }
      ];

      const result = analyzeReviewsLocal(highRatedReviews);

      expect(result.sentiment).toBe('positive');
      expect(result.summary).toContain('positive');
    });

    it('should classify negative sentiment for low ratings', () => {
      const lowRatedReviews: Review[] = [
        { id: '1', content: 'Terrible!', rating: 2, source: 'Test' },
        { id: '2', content: 'Boring!', rating: 3, source: 'Test' },
        { id: '3', content: 'Waste of time!', rating: 4, source: 'Test' }
      ];

      const result = analyzeReviewsLocal(lowRatedReviews);

      expect(result.sentiment).toBe('negative');
      expect(result.summary).toContain('negative');
    });

    it('should classify mixed sentiment for average ratings', () => {
      const averageReviews: Review[] = [
        { id: '1', content: 'Okay movie', rating: 5, source: 'Test' },
        { id: '2', content: 'Some good parts', rating: 6, source: 'Test' },
        { id: '3', content: 'Could be better', rating: 5, source: 'Test' }
      ];

      const result = analyzeReviewsLocal(averageReviews);

      expect(result.sentiment).toBe('mixed');
    });

    it('should extract themes from review content', () => {
      const result = analyzeReviewsLocal(mockReviews);

      expect(result.top_themes).toHaveLength(3);
      // Should find acting/performance theme
      expect(result.top_themes.some(t => 
        t.toLowerCase().includes('acting') || 
        t.toLowerCase().includes('performance')
      )).toBe(true);
    });

    it('should handle reviews without ratings', () => {
      const noRatingReviews: Review[] = [
        { id: '1', content: 'Good movie', source: 'Test' },
        { id: '2', content: 'Bad movie', source: 'Test' }
      ];

      const result = analyzeReviewsLocal(noRatingReviews);

      expect(result.sentiment).toBeDefined();
      expect(result.top_themes).toHaveLength(3);
    });

    it('should include default themes when no common words found', () => {
      const obscureReviews: Review[] = [
        { id: '1', content: 'Xyz abc def ghi', rating: 7, source: 'Test' }
      ];

      const result = analyzeReviewsLocal(obscureReviews);

      expect(result.top_themes).toHaveLength(3);
      expect(result.top_themes.every(t => t.length > 0)).toBe(true);
    });

    it('should generate appropriate summary based on sentiment', () => {
      const positiveResult = analyzeReviewsLocal([
        { id: '1', content: 'Amazing acting!', rating: 9, source: 'Test' }
      ]);
      expect(positiveResult.summary.toLowerCase()).toContain('positive');

      const negativeResult = analyzeReviewsLocal([
        { id: '1', content: 'Terrible acting!', rating: 3, source: 'Test' }
      ]);
      expect(negativeResult.summary.toLowerCase()).toContain('negative');
    });
  });
});
