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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader, ShieldCheck, ShieldAlert, AlertCircle, Upload, File as FileIcon } from "lucide-react";
import { detectFraudulentInvoice, type DetectFraudulentInvoiceOutput } from "@/ai/flows/fraudulent-invoice-detection";
import { extractInvoiceData } from "@/ai/flows/extract-invoice-data";

export default function AnomalyDetectionPage() {
  const [invoiceData, setInvoiceData] = useState("");
  const [result, setResult] = useState<DetectFraudulentInvoiceOutput | null>(null);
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
      setInvoiceData("");
      setFileName(file.name);

      const reader = new FileReader();
      reader.onload = async (e) => {
        const dataUri = e.target?.result as string;
        try {
          const extractedResult = await extractInvoiceData({ documentDataUri: dataUri });
          const invoiceText = JSON.stringify(extractedResult, null, 2);
          setInvoiceData(invoiceText);
          // Automatically run analysis after successful OCR
          await handleAnalysis(invoiceText);
        } catch (err) {
          setError("An error occurred during OCR processing. Please try another file.");
          console.error(err);
          setFileName(null);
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

  const handleAnalysis = async (data: string) => {
    if (!data.trim()) {
      setError("Invoice data cannot be empty.");
      return;
    }
    setIsLoading(true);
    setResult(null);
    setError(null);
    try {
      const response = await detectFraudulentInvoice({ invoiceData: data });
      setResult(response);
    } catch (err) {
      setError("An error occurred while analyzing the invoice. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    handleAnalysis(invoiceData);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Anomaly Detection</CardTitle>
          <CardDescription>
            Upload or paste invoice data to identify suspicious or potentially fraudulent entries.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
             <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="application/pdf,image/*"
                disabled={isLoading || isUploading}
            />
            <Button variant="outline" type="button" onClick={handleUploadClick} disabled={isLoading || isUploading} className="w-full mb-2">
                {isUploading ? (
                    <>
                        <Loader className="mr-2 h-4 w-4 animate-spin" />
                        Processing Invoice...
                    </>
                ) : (
                   <>
                     <Upload className="mr-2 h-4 w-4" />
                     Upload Invoice
                   </>
                )}
            </Button>
            {fileName && (
                <div className="flex items-center text-sm text-muted-foreground p-2 bg-muted rounded-md">
                    <FileIcon className="h-4 w-4 mr-2"/>
                    <span>{fileName}</span>
                </div>
            )}
            <Textarea
              placeholder="Upload an invoice or paste its text here..."
              className="min-h-[200px] font-mono text-sm"
              value={invoiceData}
              onChange={(e) => setInvoiceData(e.target.value)}
              disabled={isLoading || isUploading}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isLoading || isUploading || !invoiceData}>
              {(isLoading && !isUploading) && <Loader className="mr-2 h-4 w-4 animate-spin" />}
              Analyze Invoice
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
            <CardTitle>Analysis Result</CardTitle>
          </CardHeader>
          <CardContent>
            {result.isFraudulent ? (
              <Alert variant="destructive">
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>Potential Fraud Detected</AlertTitle>
                <AlertDescription>{result.reason}</AlertDescription>
              </Alert>
            ) : (
              <Alert>
                <ShieldCheck className="h-4 w-4" />
                <AlertTitle>No Fraud Detected</AlertTitle>
                <AlertDescription>{result.reason}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
