import axios from "axios";
import { parseStringPromise } from "xml2js";

const PUBMED_BASE_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";
const EMAIL = "medimind@example.com"; // Required for NCBI E-utilities

export interface PubMedArticle {
  pmid: string;
  title: string;
  abstract: string;
  url: string;
}

export class PubMedRetriever {
  private async searchPubMed(query: string, maxResults: number = 5): Promise<string[]> {
    try {
      const searchUrl = `${PUBMED_BASE_URL}/esearch.fcgi`;
      const params = {
        db: "pubmed",
        term: query,
        retmax: maxResults,
        retmode: "json",
        email: EMAIL,
      };

      const response = await axios.get(searchUrl, { 
        params,
        timeout: 10000 
      });
      
      const pmids = response.data?.esearchresult?.idlist || [];
      return pmids;
    } catch (error) {
      console.error("PubMed search error:", error);
      return [];
    }
  }

  private async fetchArticles(pmids: string[]): Promise<PubMedArticle[]> {
    if (pmids.length === 0) return [];

    try {
      const fetchUrl = `${PUBMED_BASE_URL}/efetch.fcgi`;
      const params = {
        db: "pubmed",
        id: pmids.join(","),
        retmode: "xml",
        rettype: "abstract",
        email: EMAIL,
      };

      const response = await axios.get(fetchUrl, { 
        params,
        timeout: 15000 
      });
      
      const parsed = await parseStringPromise(response.data);
      const articles: PubMedArticle[] = [];

      const pubmedArticles = parsed?.PubmedArticleSet?.PubmedArticle || [];
      
      for (const article of pubmedArticles) {
        try {
          const medlineCitation = article.MedlineCitation?.[0];
          const pmid = medlineCitation?.PMID?.[0]?._ || medlineCitation?.PMID?.[0] || "";
          
          const articleData = medlineCitation?.Article?.[0];
          const title = articleData?.ArticleTitle?.[0] || "Untitled";
          
          const abstractData = articleData?.Abstract?.[0]?.AbstractText || [];
          let abstract = "";
          
          if (Array.isArray(abstractData)) {
            abstract = abstractData
              .map((section: any) => {
                if (typeof section === "string") return section;
                if (section?._) return section._;
                return "";
              })
              .filter(Boolean)
              .join(" ");
          }

          if (!abstract) {
            abstract = "Abstract not available for this article.";
          }

          articles.push({
            pmid,
            title,
            abstract,
            url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
          });
        } catch (err) {
          console.error("Error parsing article:", err);
        }
      }

      return articles;
    } catch (error) {
      console.error("PubMed fetch error:", error);
      return [];
    }
  }

  async retrieveEvidence(diagnosis: string, clinicalContext: string = ""): Promise<PubMedArticle[]> {
    // Build search query
    const searchTerms = [diagnosis];
    
    // Add context if available (limited to key terms to avoid too specific searches)
    if (clinicalContext) {
      const contextWords = clinicalContext
        .toLowerCase()
        .split(/\s+/)
        .filter(word => word.length > 4)
        .slice(0, 3); // Limit to 3 words
      
      searchTerms.push(...contextWords);
    }

    const query = `${searchTerms.join(" ")} [Title/Abstract]`;
    
    // Add rate limiting delay
    await this.delay(334); // ~3 requests per second max
    
    const pmids = await this.searchPubMed(query, 3);
    
    if (pmids.length === 0) {
      return [];
    }

    await this.delay(334);
    const articles = await this.fetchArticles(pmids);
    
    return articles;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
