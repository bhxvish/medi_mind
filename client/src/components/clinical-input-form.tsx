import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { clinicalInputSchema, type ClinicalInput } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Activity } from "lucide-react";
import { useState } from "react";

interface ClinicalInputFormProps {
  onAnalyze: (input: ClinicalInput) => void;
  isLoading: boolean;
}

export function ClinicalInputForm({ onAnalyze, isLoading }: ClinicalInputFormProps) {
  const [labsInput, setLabsInput] = useState("");
  const [labsError, setLabsError] = useState("");

  const form = useForm<ClinicalInput>({
    resolver: zodResolver(clinicalInputSchema),
    defaultValues: {
      clinical_notes: "",
      labs: {},
      imaging_summary: "",
    },
  });

  const handleSubmit = (data: ClinicalInput) => {
    // Parse labs JSON
    let parsedLabs = {};
    if (labsInput.trim()) {
      try {
        parsedLabs = JSON.parse(labsInput);
        setLabsError("");
      } catch (e) {
        setLabsError("Invalid JSON format");
        return;
      }
    }

    onAnalyze({
      ...data,
      labs: parsedLabs,
    });
  };

  return (
    <Card className="p-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="clinical_notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">
                  Clinical Notes <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Enter patient symptoms, medical history, physical exam findings..."
                    rows={8}
                    className="resize-none text-base"
                    data-testid="input-clinical-notes"
                  />
                </FormControl>
                <FormDescription className="text-xs">
                  Describe presenting symptoms, onset, duration, and relevant clinical context
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="space-y-2">
            <label htmlFor="labs-input" className="text-sm font-medium text-foreground">
              Laboratory Values
            </label>
            <Textarea
              id="labs-input"
              value={labsInput}
              onChange={(e) => {
                setLabsInput(e.target.value);
                setLabsError("");
              }}
              placeholder='{"WBC": "15.2", "Glucose": "180", "Hemoglobin": "12.5"}'
              rows={6}
              className="resize-none font-mono text-sm"
              data-testid="input-labs"
            />
            {labsError && (
              <p className="text-xs text-destructive">{labsError}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Enter lab values as JSON: {"{"}key: value pairs{"}"}
            </p>
          </div>

          <FormField
            control={form.control}
            name="imaging_summary"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">Imaging Summary</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Describe imaging findings (X-ray, CT, MRI, ultrasound results)..."
                    rows={4}
                    className="resize-none text-base"
                    data-testid="input-imaging"
                  />
                </FormControl>
                <FormDescription className="text-xs">
                  Include relevant radiological findings and interpretations
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full"
            size="lg"
            data-testid="button-analyze"
          >
            <Activity className="mr-2 h-5 w-5" />
            {isLoading ? "Analyzing..." : "Analyze Clinical Data"}
          </Button>
        </form>
      </Form>
    </Card>
  );
}
