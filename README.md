# AI Movie Insight Builder

A production-ready web application that provides AI-powered sentiment analysis of audience reviews for any movie. Enter an IMDb movie ID and get instant insights including sentiment classification, summary, and key discussion themes.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC)

## Features

- **Movie Metadata Display**: Title, poster, cast, release year, IMDb rating, plot summary
- **AI-Powered Sentiment Analysis**: Automatically analyzes audience reviews using Claude AI
- **Sentiment Classification**: Positive, Mixed, or Negative overall sentiment
- **Theme Extraction**: Identifies top 3 discussion themes from reviews
- **Responsive Design**: Fully responsive UI optimized for mobile and desktop
- **Loading States**: Smooth skeleton loaders and transitions
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Type Safety**: Full TypeScript implementation

## Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations (via CSS)
- **Lucide React** - Modern icon library

### Backend
- **Next.js API Routes** - Server-side API endpoints
- **OMDb API** - Movie metadata provider
- **OpenRouter API** - AI model access (Claude 3.5 Haiku)

### Testing
- **Jest** - Unit testing framework
- **React Testing Library** - Component testing utilities

## Architecture

```
app/
├── api/movie/           # API route handlers
│   └── route.ts         # POST /api/movie endpoint
├── components/          # React components
│   ├── ui/              # Reusable UI components
│   ├── MovieInputForm.tsx
│   ├── MovieDetailsCard.tsx
│   ├── AISummarySection.tsx
│   ├── SentimentBadge.tsx
│   ├── ErrorDisplay.tsx
│   └── LoadingSkeleton.tsx
├── lib/                 # Utility functions
│   ├── utils.ts         # General utilities
│   ├── omdb.ts          # OMDb API integration
│   └── ai.ts            # AI analysis integration
├── types/               # TypeScript type definitions
│   └── index.ts
├── page.tsx             # Main application page
├── layout.tsx           # Root layout
└── globals.css          # Global styles

tests/                   # Unit tests
├── utils.test.ts        # Validation logic tests
└── ai.test.ts           # AI response parsing tests
```

## Setup Instructions

### Prerequisites
- Node.js 18+ 
- npm or yarn
- OMDb API key (free at [omdbapi.com](http://www.omdbapi.com/apikey.aspx))
- OpenRouter API key (free at [openrouter.ai](https://openrouter.ai/))

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-movie-insight-builder
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

4. Edit `.env.local` with your API keys:
```env
OMDB_API_KEY=your_omdb_api_key_here
OPENROUTER_API_KEY=your_openrouter_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

### Building for Production

```bash
npm run build
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OMDB_API_KEY` | Yes | API key for OMDb movie database |
| `OPENROUTER_API_KEY` | No* | API key for AI sentiment analysis |
| `NEXT_PUBLIC_APP_URL` | No | Your app URL (defaults to localhost) |

*If `OPENROUTER_API_KEY` is not provided, the app falls back to local sentiment analysis based on review ratings.

## API Documentation

### POST /api/movie

Fetches movie metadata and performs AI sentiment analysis.

**Request Body:**
```json
{
  "imdbId": "tt0133093"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "metadata": {
      "Title": "The Matrix",
      "Year": "1999",
      "imdbRating": "8.7",
      ...
    },
    "reviews": [...],
    "analysis": {
      "summary": "Audiences praise the groundbreaking visual effects...",
      "sentiment": "positive",
      "top_themes": ["visual effects", "philosophy", "action sequences"]
    }
  }
}
```

**Error Responses:**
- `400` - Invalid IMDb ID format
- `404` - Movie not found
- `500` - Internal server error
- `502` - External API failure

## Tech Stack Rationale

### Why Next.js?
- **Server Components**: API calls happen server-side, protecting API keys
- **App Router**: Modern routing with built-in layouts and loading states
- **API Routes**: Single codebase for frontend and backend
- **Vercel Integration**: Easy deployment with optimal performance

### Why TypeScript?
- Type safety across the entire application
- Better IDE support and autocompletion
- Catch errors at compile time
- Self-documenting code through types

### Why OMDb API?
- Free tier available
- Simple REST API
- Comprehensive movie data
- Reliable and well-maintained

### Why OpenRouter?
- Access to multiple AI models
- Simple API interface
- Cost-effective for small projects
- No need to manage model infrastructure

## Assumptions and Limitations

### Current Limitations

1. **Review Data**: Since OMDb API doesn't provide audience reviews, the application generates contextual mock reviews based on the movie's IMDb rating, genre, and metadata. In a production environment, you would integrate with a review API like TMDB or scrape reviews from IMDb (with proper permissions).

2. **AI Analysis**: Requires an OpenRouter API key for full AI analysis. Without it, the app uses a local fallback algorithm based on review ratings.

3. **Rate Limiting**: The free OMDb API tier has rate limits (1000 requests/day). For production use, consider upgrading or implementing caching.

4. **Image Optimization**: Movie posters are loaded directly from IMDb. In production, consider using Next.js Image optimization with a CDN.

### Design Decisions

1. **Server-Side AI Calls**: All AI API calls happen on the server to protect API keys and allow response parsing before sending to client.

2. **Structured AI Prompts**: The AI is given strict instructions to return JSON, with fallback parsing for malformed responses.

3. **Component Modularity**: UI is broken into reusable components for maintainability and testability.

4. **Error Boundaries**: Each layer has proper error handling with user-friendly messages.

## Future Enhancements

- [ ] Integration with real review APIs (TMDB, IMDb with permissions)
- [ ] Caching layer for movie metadata (Redis)
- [ ] Search by movie title (not just IMDb ID)
- [ ] Compare sentiment across multiple movies
- [ ] Historical sentiment tracking
- [ ] User authentication and saved searches
- [ ] Export reports as PDF

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Support

If you found this project helpful, please give it a ⭐ on GitHub!

---

Built with ❤️ using Next.js, TypeScript, and AI
