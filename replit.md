# MediMind - AI-Enhanced Diagnostic Engine

## Project Overview

MediMind is a fullstack JavaScript application that provides evidence-based differential diagnoses by analyzing clinical presentations and retrieving supporting medical literature.

## Recent Changes (January 7, 2025)

### Complete Implementation
- Built fullstack diagnostic engine with React frontend and Express backend
- Implemented TF-IDF-based disease similarity matching against 100+ conditions
- Integrated NCBI PubMed E-utilities for evidence retrieval
- Created extractive text summarization for medical abstracts
- Designed professional medical UI with Tailwind CSS and Shadcn components

## Architecture

### Frontend (client/)
- **pages/home.tsx**: Main application page with clinical input and results
- **components/clinical-input-form.tsx**: Form for entering symptoms, labs, imaging
- **components/diagnostic-results.tsx**: Displays ranked differential diagnoses
- **components/evidence-panel.tsx**: Shows PubMed articles with summaries

### Backend (server/)
- **routes.ts**: Express API with /api/analyze endpoint
- **lib/diagnosticEngine.ts**: TF-IDF similarity matching engine
- **lib/pubmedRetriever.ts**: NCBI PubMed integration
- **lib/evidenceSummarizer.ts**: Extractive summarization algorithm
- **data/diseases.json**: 100 curated disease conditions with keywords

### Shared (shared/)
- **schema.ts**: TypeScript types and Zod schemas for clinical data

## Key Features

1. **Clinical Analysis**: Process symptoms, lab values, imaging findings
2. **Disease Matching**: TF-IDF + keyword + fuzzy matching algorithms
3. **Evidence Retrieval**: Automatic PubMed article search
4. **Summarization**: Extract key sentences from medical abstracts
5. **Privacy-First**: No PHI sent to external AI services
6. **Professional UI**: Medical-grade interface design

## Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Shadcn UI, TanStack Query
- **Backend**: Node.js, Express, Natural (NLP), Compromise, Stopword
- **APIs**: NCBI PubMed E-utilities
- **Validation**: Zod schemas
- **Build**: Vite

## How It Works

1. User enters clinical notes, optional labs (JSON), and imaging summary
2. Frontend validates input and sends POST to /api/analyze
3. Backend DiagnosticEngine:
   - Combines clinical data into query document
   - Calculates TF-IDF similarity against 100 disease documents
   - Adds keyword matching and fuzzy name matching bonuses
   - Returns top 5 diagnoses with confidence scores
4. For each diagnosis:
   - PubMedRetriever searches NCBI database for relevant articles
   - EvidenceSummarizer extracts key sentences from abstracts
   - Returns structured evidence with relevance scores
5. Frontend displays ranked results with expandable evidence

## Running the Application

```bash
npm run dev
```

Application runs on http://localhost:5000

## Sample Test Case

```
Clinical Notes: 62-year-old male with fever, productive cough and right lower lobe consolidation on CXR
Labs: {"WBC": "15.2"}
Imaging: Right lower lobe consolidation
```

Expected: Pneumonia as top diagnosis with PubMed evidence

## User Preferences

None set yet.

## Project Status

✅ **Completed MVP Features:**
- Clinical input form with validation
- TF-IDF diagnostic matching
- PubMed integration with rate limiting
- Extractive summarization
- Professional medical UI
- Error handling and loading states
- 100 disease knowledge base

**Not Included (Future Enhancements):**
- Result caching
- Structured lab input fields
- Diagnostic explanations
- Export to PDF
- User accounts
