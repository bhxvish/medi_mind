# MediMind - AI-Enhanced Diagnostic Engine

MediMind is an evidence-based differential diagnosis tool that analyzes clinical presentations and provides ranked diagnostic suggestions supported by medical literature from PubMed.

## ⚠️ Medical Disclaimer

**This tool is for educational and research purposes only.** It is NOT a substitute for professional medical diagnosis or treatment. Always consult qualified healthcare providers for medical decisions. Do not enter real patient health information (PHI) when using this application.

## Features

- **Clinical Analysis**: Process symptoms, lab values, and imaging findings using advanced text similarity algorithms
- **Disease Matching**: TF-IDF-based similarity engine matches clinical presentations against 100+ curated conditions
- **Evidence Retrieval**: Automatic integration with NCBI PubMed for supporting medical literature
- **Extractive Summarization**: AI-powered summarization highlights most relevant findings from research abstracts
- **Privacy-First**: All analysis performed locally - no PHI sent to external AI services
- **Professional UI**: Clean, accessible interface designed for medical information density

## Architecture

### Frontend (React + TypeScript)
- **Clinical Input Form**: Structured data entry for symptoms, labs (JSON), and imaging
- **Diagnostic Results**: Ranked differential diagnoses with confidence scores (0-100%)
- **Evidence Panel**: PubMed articles with relevance scoring and expandable abstracts
- **Loading States**: Beautiful animated placeholders during analysis

### Backend (Node.js + Express)
- **DiagnosticEngine**: TF-IDF similarity matching with keyword and fuzzy matching bonuses
- **PubMedRetriever**: NCBI E-utilities integration (esearch + efetch)
- **EvidenceSummarizer**: Extractive summarization using sentence scoring and stopword removal
- **Disease Knowledge Base**: 100 curated conditions with descriptions and clinical keywords

## Technology Stack

**Frontend:**
- React 18 with TypeScript
- Tailwind CSS + Shadcn UI components
- TanStack Query for data fetching
- Zod for validation
- Wouter for routing

**Backend:**
- Node.js + Express
- Natural (NLP + TF-IDF)
- Compromise (sentence extraction)
- Stopword removal
- Axios (HTTP requests)
- xml2js (PubMed XML parsing)

## Quick Start

### Prerequisites
- Node.js 20.x or higher
- npm or yarn

### Installation

1. **Clone or download the repository**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   - Navigate to `http://localhost:5000`
   - The application should load with the clinical input form

## Usage Guide

### 1. Enter Clinical Information

**Clinical Notes** (Required):
```
62-year-old male with fever, productive cough, and dyspnea for 3 days. 
Physical exam shows crackles in right lower lobe. Temperature 101.5°F.
```

**Laboratory Values** (Optional JSON):
```json
{
  "WBC": "15.2",
  "Hemoglobin": "13.5",
  "Platelets": "220"
}
```

**Imaging Summary** (Optional):
```
Chest X-ray shows right lower lobe consolidation with air bronchograms
```

### 2. Click "Analyze Clinical Data"

The system will:
- Match the presentation against 100+ diseases using TF-IDF similarity
- Retrieve relevant PubMed articles for top matches
- Generate extractive summaries highlighting key findings
- Return ranked differential diagnoses with confidence scores

### 3. Review Results

Each diagnosis displays:
- **Condition name** with rank badge
- **Confidence score** (0-100%) with visual progress bar
- **Evidence articles** from PubMed with:
  - Article title (clickable link to PubMed)
  - Relevance score
  - Extractive summary (1-2 key sentences)
  - Expandable full abstract

## Sample Test Cases

### 1. Pneumonia
```
Clinical Notes: 62-year-old male with fever, productive cough and right lower lobe consolidation on CXR
Labs: {"WBC": "15.2"}
Imaging: Right lower lobe consolidation
```

### 2. Myocardial Infarction
```
Clinical Notes: 55-year-old male with crushing chest pain radiating to left arm, diaphoresis, nausea
Labs: {"Troponin": "0.8", "CK-MB": "elevated"}
Imaging: ECG shows ST elevation in leads II, III, aVF
```

### 3. Stroke
```
Clinical Notes: 68-year-old female with sudden onset right-sided weakness and speech difficulty 2 hours ago
Labs: {"Glucose": "110", "INR": "1.1"}
Imaging: CT head shows no acute hemorrhage
```

### 4. Appendicitis
```
Clinical Notes: 25-year-old male with periumbilical pain migrating to RLQ, nausea, fever. McBurney's point tenderness.
Labs: {"WBC": "16.5"}
Imaging: Right lower quadrant pain on palpation
```

### 5. Diabetic Ketoacidosis
```
Clinical Notes: 30-year-old type 1 diabetic with polyuria, polydipsia, nausea, Kussmaul breathing
Labs: {"Glucose": "450", "pH": "7.1", "Ketones": "positive"}
Imaging: Normal chest X-ray
```

### 6. Tuberculosis
```
Clinical Notes: 45-year-old with chronic cough for 8 weeks, night sweats, weight loss of 15 lbs, hemoptysis
Labs: {"WBC": "normal"}
Imaging: Chest X-ray shows upper lobe cavitary lesions
```

## API Documentation

### POST /api/analyze

Analyzes clinical data and returns differential diagnoses with evidence.

**Request Body:**
```json
{
  "clinical_notes": "string (required, min 10 characters)",
  "labs": {
    "key": "value"
  },
  "imaging_summary": "string (optional)"
}
```

**Response:**
```json
{
  "results": [
    {
      "diagnosis": "Pneumonia",
      "confidence": 0.85,
      "evidence": [
        {
          "title": "Article title",
          "url": "https://pubmed.ncbi.nlm.nih.gov/12345678/",
          "original_snippet": "Full abstract text...",
          "summary": "Key findings from abstract...",
          "source": "PubMed",
          "relevance": 0.92
        }
      ]
    }
  ],
  "processingTime": 3.45
}
```

**Error Responses:**
- `400 Bad Request`: Invalid input (validation errors)
- `500 Internal Server Error`: Analysis or PubMed retrieval failure

### GET /api/health

Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "diseases": "loaded",
  "timestamp": "2025-01-07T16:30:00.000Z"
}
```

## Testing with cURL

```bash
curl -X POST "http://localhost:5000/api/analyze" \
  -H "Content-Type: application/json" \
  -d '{
    "clinical_notes": "62-year-old male with fever, productive cough and right lower lobe consolidation on CXR",
    "labs": {"WBC": "15.2"},
    "imaging_summary": "Right lower lobe consolidation"
  }'
```

## Troubleshooting

### PubMed Rate Limiting
- The application implements automatic rate limiting (~3 requests/second)
- If you see empty evidence arrays, this is expected during high volume testing
- Wait 30-60 seconds between large batches of requests

### No Diagnostic Matches
- Ensure clinical notes are at least 10 characters
- Use medical terminology when possible (e.g., "dyspnea" vs "short of breath")
- Include key symptoms, physical findings, or imaging results
- Try broadening the clinical description

### JSON Lab Input Errors
- Lab values must be valid JSON: `{"WBC": "15.2", "Hemoglobin": "12"}`
- Keys and values must be in double quotes
- Leave field empty if no lab data available

### Application Won't Start
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Restart the development server
npm run dev
```

## Privacy & Security

✅ **What MediMind Does:**
- Processes clinical text locally using TF-IDF algorithms
- Retrieves publicly available medical literature from PubMed
- All disease matching happens on your local server

❌ **What MediMind Does NOT Do:**
- Send PHI to external AI APIs (OpenAI, Anthropic, etc.)
- Store patient data in databases
- Share information with third parties
- Use machine learning models that phone home

**For HIPAA Compliance:**
- Do not enter real patient names, MRNs, dates of birth, or other PHI
- Use this tool only for educational case studies or de-identified data
- Implement additional security controls if deploying to production

## Disease Knowledge Base

The system includes 100 curated diseases across:
- **Infectious**: Pneumonia, TB, UTI, Meningitis, COVID-19, Sepsis
- **Cardiovascular**: MI, CHF, Afib, Stroke, PE, DVT
- **Endocrine**: Diabetes, DKA, Thyroid disorders, Adrenal insufficiency
- **Gastrointestinal**: Appendicitis, Pancreatitis, Cholecystitis, GERD
- **Neurological**: Stroke, MS, Parkinson's, Epilepsy, Migraine
- **Oncologic**: Lung, Breast, Colorectal, Prostate, Leukemia
- **Renal**: AKI, CKD, Glomerulonephritis, Nephrotic syndrome
- **Respiratory**: COPD, Asthma, Pneumothorax, Pleural effusion
- **Rheumatologic**: RA, Osteoarthritis, Gout, Lupus
- **Other**: Anemia, Electrolyte disorders, Depression, Anxiety

## Future Enhancements

Potential improvements:
1. **Enhanced Caching**: Cache PubMed results per diagnosis to reduce API calls
2. **Structured Lab Input**: GUI form fields for common lab values (WBC, Hemoglobin, etc.)
3. **Diagnostic Explanations**: Show which keywords matched each diagnosis
4. **Export Functionality**: Generate PDF reports with diagnoses and evidence
5. **User Accounts**: Save diagnostic sessions and track case history
6. **Advanced ML**: Integrate local transformer models for semantic matching
7. **Lab Value Interpretation**: Highlight abnormal ranges and suggest differential based on patterns
8. **Imaging Upload**: Support DICOM or image file analysis
9. **Clinical Decision Support**: Link to treatment guidelines and protocols
10. **Multi-language Support**: Translate interface and support non-English medical terms

## Contributing

This is an educational project. Contributions welcome:
- Add more diseases to the knowledge base
- Improve summarization algorithms
- Enhance UI/UX
- Add unit and integration tests
- Optimize TF-IDF scoring weights

## License

MIT License - Educational and research use only

## Acknowledgments

- **NCBI/NLM**: PubMed E-utilities for medical literature access
- **Natural NLP**: TF-IDF and text processing
- **Shadcn UI**: Beautiful, accessible component library
- **Medical community**: For the clinical knowledge that powers this tool

---

**Built with ❤️ for medical education and research**

*Version 1.0.0 - January 2025*
