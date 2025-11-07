import { z } from "zod";

// Disease knowledge base
export const diseaseSchema = z.object({
  name: z.string(),
  description: z.string(),
  keywords: z.array(z.string()),
});

export type Disease = z.infer<typeof diseaseSchema>;

// Clinical input from user
export const clinicalInputSchema = z.object({
  clinical_notes: z.string().min(10, "Clinical notes must be at least 10 characters"),
  labs: z.record(z.string(), z.string()).optional().default({}),
  imaging_summary: z.string().optional().default(""),
});

export type ClinicalInput = z.infer<typeof clinicalInputSchema>;

// Evidence article from PubMed
export const evidenceArticleSchema = z.object({
  title: z.string(),
  url: z.string(),
  original_snippet: z.string(),
  summary: z.string(),
  source: z.string(),
  relevance: z.number().min(0).max(1),
});

export type EvidenceArticle = z.infer<typeof evidenceArticleSchema>;

// Diagnostic result
export const diagnosticResultSchema = z.object({
  diagnosis: z.string(),
  confidence: z.number().min(0).max(1),
  evidence: z.array(evidenceArticleSchema),
});

export type DiagnosticResult = z.infer<typeof diagnosticResultSchema>;

// API response
export const analyzeResponseSchema = z.object({
  results: z.array(diagnosticResultSchema),
  processingTime: z.number().optional(),
});

export type AnalyzeResponse = z.infer<typeof analyzeResponseSchema>;
