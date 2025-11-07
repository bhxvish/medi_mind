import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EvidencePanel } from "@/components/evidence-panel";
import { FileText, TrendingUp } from "lucide-react";
import type { AnalyzeResponse } from "@shared/schema";

interface DiagnosticResultsProps {
  results: AnalyzeResponse | null;
}

export function DiagnosticResults({ results }: DiagnosticResultsProps) {
  if (!results || !results.results || results.results.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex flex-col items-center justify-center space-y-3 py-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground/40" />
          <p className="text-sm font-medium text-muted-foreground">
            No matches found
          </p>
          <p className="text-xs text-muted-foreground">
            Try adjusting clinical inputs or providing more details
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {results.results.map((result, index) => {
        const confidencePercent = Math.round(result.confidence * 100);
        
        return (
          <Card key={index} className="overflow-hidden p-6" data-testid={`card-diagnosis-${index}`}>
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-foreground" data-testid={`text-diagnosis-${index}`}>
                      {result.diagnosis}
                    </h3>
                    <Badge variant="secondary" className="text-xs">
                      Rank #{index + 1}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-foreground" data-testid={`text-confidence-${index}`}>
                      {confidencePercent}
                    </span>
                    <span className="text-sm text-muted-foreground">%</span>
                  </div>
                  <p className="text-xs text-muted-foreground">confidence</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Match strength</span>
                  <span className="font-medium text-foreground">{confidencePercent}%</span>
                </div>
                <Progress value={confidencePercent} className="h-2" />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <Badge variant="outline" className="text-xs">
                  {result.evidence.length} Evidence Article{result.evidence.length !== 1 ? "s" : ""}
                </Badge>
              </div>

              {result.evidence.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="mb-3 text-sm font-semibold text-foreground">
                    Supporting Evidence
                  </h4>
                  <EvidencePanel evidence={result.evidence} diagnosisIndex={index} />
                </div>
              )}
            </div>
          </Card>
        );
      })}

      {results.processingTime && (
        <p className="text-center text-xs text-muted-foreground">
          Analysis completed in {results.processingTime.toFixed(2)}s
        </p>
      )}
    </div>
  );
}
