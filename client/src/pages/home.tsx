import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ClinicalInputForm } from "@/components/clinical-input-form";
import { DiagnosticResults } from "@/components/diagnostic-results";
import { Stethoscope, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { ClinicalInput, AnalyzeResponse } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

export default function Home() {
  const [results, setResults] = useState<AnalyzeResponse | null>(null);

  const analyzeMutation = useMutation({
    mutationFn: async (input: ClinicalInput) => {
      const response = await apiRequest(
        "POST",
        "/api/analyze",
        input
      );
      const data: AnalyzeResponse = await response.json();
      return data;
    },
    onSuccess: (data) => {
      setResults(data);
    },
  });

  const handleAnalyze = (input: ClinicalInput) => {
    setResults(null);
    analyzeMutation.mutate(input);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 h-16 border-b bg-card shadow-sm">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary">
              <Stethoscope className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">MediMind</h1>
          </div>
          <p className="hidden text-sm text-muted-foreground md:block">
            AI-Enhanced Diagnostic Engine
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <div className="mb-8">
          <Alert className="border-l-4 border-l-primary bg-primary/5" data-testid="alert-disclaimer">
            <AlertTriangle className="h-5 w-5 text-primary" />
            <AlertDescription className="text-sm leading-relaxed">
              <strong className="font-semibold">Medical Disclaimer:</strong> This tool is for educational and research purposes only. 
              It is NOT a substitute for professional medical diagnosis or treatment. 
              Always consult qualified healthcare providers for medical decisions.
            </AlertDescription>
          </Alert>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground">Clinical Input</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Enter patient symptoms, lab results, and imaging findings to generate differential diagnoses
              </p>
            </div>
            <ClinicalInputForm 
              onAnalyze={handleAnalyze} 
              isLoading={analyzeMutation.isPending}
            />
          </div>

          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground">Diagnostic Results</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Evidence-based differential diagnoses ranked by confidence
              </p>
            </div>
            
            {analyzeMutation.isPending && (
              <Card className="p-6">
                <div className="flex flex-col items-center justify-center space-y-4 py-12">
                  <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                  <p className="text-sm font-medium text-muted-foreground">
                    Analyzing clinical data...
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Searching medical literature for evidence
                  </p>
                </div>
              </Card>
            )}

            {analyzeMutation.isError && (
              <Card className="border-l-4 border-l-destructive p-6">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 text-destructive" />
                  <div>
                    <h3 className="font-semibold text-foreground">Analysis Failed</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {analyzeMutation.error instanceof Error 
                        ? analyzeMutation.error.message 
                        : "Unable to process clinical data. Please check your input and try again."}
                    </p>
                  </div>
                </div>
              </Card>
            )}

            {!analyzeMutation.isPending && !analyzeMutation.isError && !results && (
              <Card className="p-6">
                <div className="flex flex-col items-center justify-center space-y-3 py-12 text-center">
                  <Stethoscope className="h-12 w-12 text-muted-foreground/40" />
                  <p className="text-sm font-medium text-muted-foreground">
                    No analysis yet
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Enter clinical information and click "Analyze" to generate diagnoses
                  </p>
                </div>
              </Card>
            )}

            {results && !analyzeMutation.isPending && (
              <DiagnosticResults results={results} />
            )}
          </div>
        </div>

        <div className="mt-12 rounded-lg border bg-card p-6">
          <h3 className="mb-4 text-lg font-semibold text-foreground">About MediMind</h3>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              MediMind uses advanced text similarity algorithms to match clinical presentations with known disease patterns. 
              Each diagnosis is supported by relevant medical literature from PubMed.
            </p>
            <p>
              <strong className="text-foreground">Privacy:</strong> All analysis is performed locally. 
              No patient health information (PHI) is sent to external AI services.
            </p>
            <p>
              <strong className="text-foreground">Evidence:</strong> Supporting articles are retrieved from NCBI PubMed, 
              the authoritative database of biomedical literature.
            </p>
          </div>
        </div>
      </main>

      <footer className="mt-16 border-t bg-card py-6">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <p className="text-center text-xs text-muted-foreground">
            MediMind © 2025 • Evidence-based diagnostic support • Not for clinical use
          </p>
        </div>
      </footer>
    </div>
  );
}
