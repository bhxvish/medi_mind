import natural from "natural";
import compromise from "compromise";
import { removeStopwords } from "stopword";

const TfIdf = natural.TfIdf;
const tokenizer = new natural.WordTokenizer();

export class EvidenceSummarizer {
  private extractSentences(text: string): string[] {
    const doc = compromise(text);
    const sentences = doc.sentences().out("array");
    return sentences.filter(s => s.length > 20); // Filter out very short sentences
  }

  private calculateSentenceScore(
    sentence: string,
    query: string,
    tfidf: any,
    sentenceIndex: number
  ): number {
    let score = 0;

    // TF-IDF similarity
    const queryTokens = new Set(tokenizer.tokenize(query.toLowerCase()) || []);
    const sentenceTokens = tokenizer.tokenize(sentence.toLowerCase()) || [];
    
    // Remove stopwords for better matching
    const filteredSentenceTokens = removeStopwords(sentenceTokens);
    const filteredQueryTokens = removeStopwords(Array.from(queryTokens));
    
    // Count overlapping keywords
    let overlaps = 0;
    filteredSentenceTokens.forEach(token => {
      if (filteredQueryTokens.includes(token)) {
        overlaps++;
      }
    });
    
    const overlapScore = overlaps / Math.max(filteredSentenceTokens.length, 1);
    score += overlapScore * 0.7;
    
    // Position bonus (earlier sentences often more important)
    const positionScore = (1 - (sentenceIndex / 10)) * 0.2;
    score += Math.max(positionScore, 0);
    
    // Length penalty for very long sentences
    const wordCount = sentenceTokens.length;
    if (wordCount > 50) {
      score *= 0.8;
    }
    
    return score;
  }

  summarize(abstract: string, diagnosis: string, clinicalContext: string = ""): {
    summary: string;
    relevance: number;
  } {
    if (!abstract || abstract.includes("not available")) {
      return {
        summary: "Abstract not available for this article.",
        relevance: 0.3,
      };
    }

    const sentences = this.extractSentences(abstract);
    
    if (sentences.length === 0) {
      return {
        summary: abstract.substring(0, 200) + "...",
        relevance: 0.4,
      };
    }

    // Create query from diagnosis and context
    const query = `${diagnosis} ${clinicalContext}`.toLowerCase();
    
    // Build TF-IDF model
    const tfidf = new TfIdf();
    sentences.forEach(sentence => {
      tfidf.addDocument(sentence.toLowerCase());
    });
    
    // Score each sentence
    const scoredSentences = sentences.map((sentence, index) => ({
      sentence,
      score: this.calculateSentenceScore(sentence, query, tfidf, index),
      index,
    }));
    
    // Sort by score and take top 1-2 sentences
    scoredSentences.sort((a, b) => b.score - a.score);
    
    const topSentences = scoredSentences.slice(0, 2);
    
    // Sort back by original position for coherent reading
    topSentences.sort((a, b) => a.index - b.index);
    
    const summary = topSentences.map(s => s.sentence).join(" ");
    
    // Calculate overall relevance score
    const maxScore = scoredSentences[0]?.score || 0;
    const relevance = Math.min(Math.max(maxScore, 0.3), 1);
    
    return {
      summary: summary || abstract.substring(0, 200) + "...",
      relevance,
    };
  }
}
