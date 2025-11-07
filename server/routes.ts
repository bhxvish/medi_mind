import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";
import fs from "fs/promises";
import path from "path";
import { DiagnosticEngine } from "./lib/diagnosticEngine";
import { PubMedRetriever } from "./lib/pubmedRetriever";
import { EvidenceSummarizer } from "./lib/evidenceSummarizer";
import { clinicalInputSchema, type Disease, type DiagnosticResult } from "@shared/schema";

let diagnosticEngine: DiagnosticEngine | null = null;
const pubmedRetriever = new PubMedRetriever();
const evidenceSummarizer = new EvidenceSummarizer();

async function loadDiseases(): Promise<Disease[]> {
  try {
    const diseasesPath = path.join(process.cwd(), "server", "data", "diseases.json");
    const data = await fs.readFile(diseasesPath, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error loading diseases:", error);
    return [];
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize diagnostic engine
  const diseases = await loadDiseases();
  diagnosticEngine = new DiagnosticEngine(diseases);
  console.log(`Loaded ${diseases.length} diseases into diagnostic engine`);

  // POST /api/analyze - Analyze clinical data and return differential diagnoses
  app.post("/api/analyze", async (req, res) => {
    try {
      const startTime = Date.now();

      // Validate input
      const validationResult = clinicalInputSchema.safeParse(req.body);
      if (!validationResult.success) {
        const validationError = fromZodError(validationResult.error);
        return res.status(400).json({
          error: "Invalid input",
          details: validationError.message,
        });
      }

      const { clinical_notes, labs, imaging_summary } = validationResult.data;

      if (!diagnosticEngine) {
        return res.status(500).json({ error: "Diagnostic engine not initialized" });
      }

      // Run diagnostic analysis
      const diagnosticResults = diagnosticEngine.analyze(
        clinical_notes,
        labs || {},
        imaging_summary || ""
      );

      if (diagnosticResults.length === 0) {
        return res.json({
          results: [],
          processingTime: (Date.now() - startTime) / 1000,
        });
      }

      // Retrieve evidence for each diagnosis (in parallel)
      const results: DiagnosticResult[] = await Promise.all(
        diagnosticResults.map(async (result) => {
          try {
            // Get relevant articles from PubMed
            const articles = await pubmedRetriever.retrieveEvidence(
              result.diagnosis,
              clinical_notes.substring(0, 200) // Limited context
            );

            // Summarize each article
            const evidence = articles.map((article) => {
              const { summary, relevance } = evidenceSummarizer.summarize(
                article.abstract,
                result.diagnosis,
                clinical_notes.substring(0, 100)
              );

              return {
                title: article.title,
                url: article.url,
                original_snippet: article.abstract,
                summary,
                source: "PubMed",
                relevance,
              };
            });

            return {
              diagnosis: result.diagnosis,
              confidence: result.confidence,
              evidence,
            };
          } catch (error) {
            console.error(`Error retrieving evidence for ${result.diagnosis}:`, error);
            // Return diagnosis without evidence if retrieval fails
            return {
              diagnosis: result.diagnosis,
              confidence: result.confidence,
              evidence: [],
            };
          }
        })
      );

      const processingTime = (Date.now() - startTime) / 1000;

      res.json({
        results,
        processingTime,
      });
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({
        error: "Internal server error during analysis",
        details: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  // GET /api/health - Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "healthy",
      diseases: diagnosticEngine ? "loaded" : "not loaded",
      timestamp: new Date().toISOString(),
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
