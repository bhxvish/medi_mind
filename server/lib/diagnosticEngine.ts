import natural from "natural";
import { distance } from "fastest-levenshtein";
import type { Disease } from "@shared/schema";

const TfIdf = natural.TfIdf;
const tokenizer = new natural.WordTokenizer();

export class DiagnosticEngine {
  private diseases: Disease[];
  private tfidf: any;
  private diseaseDocuments: Map<string, string>;

  constructor(diseases: Disease[]) {
    this.diseases = diseases;
    this.tfidf = new TfIdf();
    this.diseaseDocuments = new Map();

    // Build TF-IDF index
    diseases.forEach((disease) => {
      const document = this.createDocument(disease);
      this.diseaseDocuments.set(disease.name, document);
      this.tfidf.addDocument(document);
    });
  }

  private createDocument(disease: Disease): string {
    // Combine description and keywords into searchable document
    const keywords = disease.keywords.join(" ");
    return `${disease.name} ${disease.description} ${keywords}`.toLowerCase();
  }

  private normalizeText(text: string): string {
    return text.toLowerCase().trim();
  }

  analyze(clinicalNotes: string, labs: Record<string, string>, imagingSummary: string): Array<{
    diagnosis: string;
    confidence: number;
    diseaseInfo: Disease;
  }> {
    // Create combined query document
    const labsText = Object.entries(labs)
      .map(([key, value]) => `${key} ${value}`)
      .join(" ");
    
    const query = `${clinicalNotes} ${labsText} ${imagingSummary}`.toLowerCase();
    
    // Calculate TF-IDF scores
    const scores: Array<{ diagnosis: string; confidence: number; diseaseInfo: Disease }> = [];
    
    this.diseases.forEach((disease, index) => {
      let score = 0;
      
      // TF-IDF scoring
      this.tfidf.tfidfs(query, (i: number, measure: number) => {
        if (i === index && measure > 0) {
          score += measure * 0.6; // 60% weight to TF-IDF
        }
      });
      
      // Keyword matching bonus
      const queryTokens = new Set(tokenizer.tokenize(query) || []);
      const diseaseKeywords = disease.keywords.map(k => k.toLowerCase());
      let keywordMatches = 0;
      
      diseaseKeywords.forEach(keyword => {
        const keywordTokens = tokenizer.tokenize(keyword) || [];
        keywordTokens.forEach(token => {
          if (queryTokens.has(token)) {
            keywordMatches++;
          }
        });
      });
      
      const keywordScore = (keywordMatches / Math.max(diseaseKeywords.length, 1)) * 0.4; // 40% weight
      score += keywordScore;
      
      // Fuzzy matching for disease name
      const normalizedQuery = this.normalizeText(query);
      const normalizedDiseaseName = this.normalizeText(disease.name);
      
      if (normalizedQuery.includes(normalizedDiseaseName)) {
        score += 0.3; // Strong bonus for exact name match
      } else {
        // Check for partial matches with Levenshtein distance
        const nameTokens = tokenizer.tokenize(normalizedDiseaseName) || [];
        nameTokens.forEach(nameToken => {
          queryTokens.forEach(queryToken => {
            if (queryToken.length > 3 && nameToken.length > 3) {
              const dist = distance(queryToken, nameToken);
              const similarity = 1 - (dist / Math.max(queryToken.length, nameToken.length));
              if (similarity > 0.7) {
                score += similarity * 0.1;
              }
            }
          });
        });
      }
      
      scores.push({
        diagnosis: disease.name,
        confidence: score,
        diseaseInfo: disease,
      });
    });
    
    // Sort by confidence descending
    scores.sort((a, b) => b.confidence - a.confidence);
    
    // Normalize scores to 0-1 range
    const maxScore = scores[0]?.confidence || 1;
    if (maxScore > 0) {
      scores.forEach(item => {
        item.confidence = Math.min(Math.max(item.confidence / maxScore, 0), 1);
      });
    }
    
    // Return top 5 results with confidence > 0.1
    return scores.filter(s => s.confidence > 0.1).slice(0, 5);
  }
}
