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
import { Loader, ListX, FileCheck, AlertCircle, Upload, File as FileIcon } from "lucide-react";
import { identifyInvoiceErrors, type IdentifyInvoiceErrorsOutput } from "@/ai/flows/invoice-error-identification";
import { extractInvoiceData, type ExtractInvoiceDataOutput } from "@/ai/flows/extract-invoice-data";

export default function InvoiceValidationPage() {
  const [invoiceData, setInvoiceData] = useState("");
  const [result, setResult] = useState<IdentifyInvoiceErrorsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsLoading(true);
      setError(null);
      setResult(null);
      setFileName(file.name);

      const reader = new FileReader();
      reader.onload = async (e) => {
        const dataUri = e.target?.result as string;
        try {
          const extractedResult = await extractInvoiceData({ documentDataUri: dataUri });
          const invoiceText = JSON.stringify(extractedResult, null, 2);
          setInvoiceData(invoiceText);
          await handleValidation(invoiceText);
        } catch (err) {
          setError("An error occurred during OCR processing. Please try another file.");
          console.error(err);
          setFileName(null);
          setInvoiceData("");
        } finally {
          setIsLoading(false);
        }
      };
      reader.onerror = () => {
        setError("Failed to read the file.");
        setIsLoading(false);
        setFileName(null);
      }
      reader.readAsDataURL(file);
    }
  };

  const handleValidation = async (dataToValidate: string) => {
    if (!dataToValidate.trim()) {
      setError("Invoice data is empty. Cannot validate.");
      return;
    }
    setIsLoading(true);
    setResult(null);
    setError(null);
    try {
      const response = await identifyInvoiceErrors({ invoiceData: dataToValidate });
      setResult(response);
    } catch (err) {
      setError("An error occurred while validating the invoice. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    handleValidation(invoiceData);
  };
  
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Invoice OCR & Validation</CardTitle>
          <CardDescription>
            Upload an invoice (PDF or image) to extract data with OCR and validate its contents for errors.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                 <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="application/pdf,image/*"
                    disabled={isLoading}
                />
                <Button variant="outline" onClick={handleUploadClick} disabled={isLoading} className="w-full">
                    {isLoading ? (
                        <>
                            <Loader className="mr-2 h-4 w-4 animate-spin" />
                            Processing...
                        </>
                    ) : (
                       <>
                         <Upload className="mr-2 h-4 w-4" />
                         Upload Invoice
                       </>
                    )}
                </Button>
                {fileName && !isLoading && (
                    <div className="flex items-center text-sm text-muted-foreground p-2 bg-muted rounded-md">
                        <FileIcon className="h-4 w-4 mr-2"/>
                        <span>{fileName}</span>
                    </div>
                )}
                <Textarea
                    placeholder="Extracted invoice data will appear here (or paste manually)..."
                    className="min-h-[200px] font-mono text-sm"
                    value={invoiceData}
                    onChange={(e) => setInvoiceData(e.target.value)}
                    disabled={isLoading}
                />
            </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleSubmit} disabled={isLoading || !invoiceData}>
            {isLoading && !fileName ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : null}
            Validate Invoice Data
          </Button>
        </CardFooter>
      </Card>

       {error && (
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ListX className="h-5 w-5 text-destructive" /> Identified Errors
              </CardTitle>
            </CardHeader>
            <CardContent>
              {result.errors.length > 0 ? (
                <ul className="space-y-2 list-disc pl-5 text-sm">
                  {result.errors.map((error, index) => (
                    <li key={index} className="text-destructive">
                      {error}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No errors identified. The invoice data appears to be correct.
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5 text-green-600" /> Corrected Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-sm bg-muted p-4 rounded-md whitespace-pre-wrap font-mono">
                {result.correctedData}
              </pre>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
