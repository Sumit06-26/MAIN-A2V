"use client";

import { useState, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader, Wand2, AlertCircle, TrendingUp, Upload, File as FileIcon } from "lucide-react";
import { generateFilingSuggestions, type FilingSuggestionsOutput } from "@/ai/flows/gstr-filing-suggestions";
import { extractInvoiceData } from "@/ai/flows/extract-invoice-data";

export default function FilingSuggestionsPage() {
  const [invoiceData, setInvoiceData] = useState("");
  const [filingPeriod, setFilingPeriod] = useState("");
  const [gstrType, setGstrType] = useState<"GSTR-1" | "GSTR-3B" | "">("");
  const [result, setResult] = useState<FilingSuggestionsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setError(null);
      setResult(null);
      setFileName(file.name);

      const reader = new FileReader();
      reader.onload = async (e) => {
        const dataUri = e.target?.result as string;
        try {
          const extractedResult = await extractInvoiceData({ documentDataUri: dataUri });
          setInvoiceData(JSON.stringify(extractedResult, null, 2));
        } catch (err) {
          setError("An error occurred during OCR processing. Please try another file.");
          console.error(err);
          setFileName(null);
          setInvoiceData("");
        } finally {
          setIsUploading(false);
        }
      };
      reader.onerror = () => {
        setError("Failed to read the file.");
        setIsUploading(false);
        setFileName(null);
      }
      reader.readAsDataURL(file);
    }
  };
  
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceData.trim() || !filingPeriod.trim() || !gstrType) {
      setError("All fields are required.");
      return;
    }
    setIsLoading(true);
    setResult(null);
    setError(null);
    try {
      const response = await generateFilingSuggestions({
        invoiceData,
        filingPeriod,
        gstrType: gstrType as "GSTR-1" | "GSTR-3B",
      });
      setResult(response);
    } catch (err) {
      setError("An error occurred while generating suggestions. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };
  
  const confidenceColor = (score: number) => {
    if (score > 0.8) return 'text-green-600';
    if (score > 0.6) return 'text-yellow-600';
    return 'text-red-600';
  }


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>GSTR Filing Suggestions</CardTitle>
          <CardDescription>
            Upload invoices or paste data to get AI-powered suggestions for your GSTR-1 and GSTR-3B filings.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gstrType">GSTR Type</Label>
                <Select
                  onValueChange={(value) => setGstrType(value as any)}
                  value={gstrType}
                  disabled={isLoading || isUploading}
                >
                  <SelectTrigger id="gstrType">
                    <SelectValue placeholder="Select GSTR type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GSTR-1">GSTR-1</SelectItem>
                    <SelectItem value="GSTR-3B">GSTR-3B</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="filingPeriod">Filing Period</Label>
                <Input
                  id="filingPeriod"
                  placeholder="e.g., June 2024"
                  value={filingPeriod}
                  onChange={(e) => setFilingPeriod(e.target.value)}
                  disabled={isLoading || isUploading}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoiceData">Invoice Data</Label>
               <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="application/pdf,image/*"
                    disabled={isLoading || isUploading}
                    multiple
                />
                <Button variant="outline" type="button" onClick={handleUploadClick} disabled={isUploading} className="w-full mb-2">
                    {isUploading ? (
                        <>
                            <Loader className="mr-2 h-4 w-4 animate-spin" />
                            Processing...
                        </>
                    ) : (
                       <>
                         <Upload className="mr-2 h-4 w-4" />
                         Upload Invoice(s)
                       </>
                    )}
                </Button>
                 {fileName && (
                    <div className="flex items-center text-sm text-muted-foreground p-2 bg-muted rounded-md">
                        <FileIcon className="h-4 w-4 mr-2"/>
                        <span>Using data from {fileName}. Upload another to combine.</span>
                    </div>
                )}
              <Textarea
                id="invoiceData"
                placeholder="Upload an invoice or paste OCR-extracted invoice data here..."
                className="min-h-[200px] font-mono text-sm"
                value={invoiceData}
                onChange={(e) => setInvoiceData(e.target.value)}
                disabled={isLoading || isUploading}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isLoading || isUploading}>
              {isLoading && <Loader className="mr-2 h-4 w-4 animate-spin" />}
              Generate Suggestions
            </Button>
          </CardFooter>
        </form>
      </Card>

      {error && (
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>AI-Generated Suggestions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span className="font-semibold">Confidence Score</span>
              </div>
              <span className={`font-bold text-lg ${confidenceColor(result.confidenceScore)}`}>
                {(result.confidenceScore * 100).toFixed(0)}%
              </span>
            </div>
            <Alert>
              <Wand2 className="h-4 w-4" />
              <AlertTitle>Filing Suggestions</AlertTitle>
              <AlertDescription>
                <pre className="mt-2 whitespace-pre-wrap font-sans text-sm">
                  {result.suggestions}
                </pre>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
