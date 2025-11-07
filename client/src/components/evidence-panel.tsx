import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, ChevronDown, ChevronUp, FileText } from "lucide-react";
import type { EvidenceArticle } from "@shared/schema";

interface EvidencePanelProps {
  evidence: EvidenceArticle[];
  diagnosisIndex: number;
}

export function EvidencePanel({ evidence, diagnosisIndex }: EvidencePanelProps) {
  const [expandedArticles, setExpandedArticles] = useState<Set<number>>(new Set());

  const toggleArticle = (articleIndex: number) => {
    const newExpanded = new Set(expandedArticles);
    if (newExpanded.has(articleIndex)) {
      newExpanded.delete(articleIndex);
    } else {
      newExpanded.add(articleIndex);
    }
    setExpandedArticles(newExpanded);
  };

  return (
    <div className="space-y-3">
      {evidence.map((article, articleIndex) => {
        const isExpanded = expandedArticles.has(articleIndex);
        const relevancePercent = Math.round(article.relevance * 100);

        return (
          <Card 
            key={articleIndex}
            className="border-l-4 border-l-primary p-4"
            data-testid={`card-evidence-${diagnosisIndex}-${articleIndex}`}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-start gap-2 text-lg font-semibold text-foreground hover:text-primary"
                    data-testid={`link-article-${diagnosisIndex}-${articleIndex}`}
                  >
                    <FileText className="mt-1 h-4 w-4 shrink-0" />
                    <span className="group-hover:underline">{article.title}</span>
                    <ExternalLink className="mt-1 h-4 w-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                  </a>
                </div>
                <Badge variant="secondary" className="shrink-0 text-xs">
                  {article.source}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${relevancePercent}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    Relevance: {relevancePercent}%
                  </span>
                </div>
              </div>

              <div className="rounded bg-muted/30 p-3">
                <p className="text-sm leading-relaxed text-foreground" data-testid={`text-summary-${diagnosisIndex}-${articleIndex}`}>
                  {article.summary}
                </p>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleArticle(articleIndex)}
                className="w-full justify-center gap-2"
                data-testid={`button-toggle-abstract-${diagnosisIndex}-${articleIndex}`}
              >
                {isExpanded ? (
                  <>
                    <ChevronUp className="h-4 w-4" />
                    Hide Full Abstract
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" />
                    View Full Abstract
                  </>
                )}
              </Button>

              {isExpanded && (
                <div className="rounded-md border bg-card p-4">
                  <h5 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Original Abstract
                  </h5>
                  <p className="text-sm leading-relaxed text-card-foreground" data-testid={`text-abstract-${diagnosisIndex}-${articleIndex}`}>
                    {article.original_snippet}
                  </p>
                </div>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
