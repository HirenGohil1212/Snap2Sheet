"use client";

import { useState, useRef, useTransition, ChangeEvent } from "react";
import Image from "next/image";
import { Upload, Download, RotateCcw, FileText, AlertCircle, Table, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { extractTextFromImageAction } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Table as UiTable, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";

export default function Snap2SheetClient() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [editMode, setEditMode] = useState(false);

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (e.g., PNG, JPG, WEBP).");
      return;
    }

    setError(null);
    setExtractedData([]);
    
    const reader = new FileReader();

    reader.onload = (e) => {
      const previewUrl = e.target?.result as string;
      setImagePreview(previewUrl);

      startTransition(async () => {
        const result = await extractTextFromImageAction(previewUrl);
        if (result.error) {
          setError(result.error);
          toast({
            variant: "destructive",
            title: "Extraction Failed",
            description: "Could not extract text from the image. Please try another image.",
          });
          setImagePreview(null);
        } else {
          setExtractedData(result.data || []);
        }
      });
    };

    reader.onerror = () => {
      setError("Failed to read the file.");
      toast({
        variant: "destructive",
        title: "File Error",
        description: "There was an error reading your image file.",
      });
    };
    
    reader.readAsDataURL(file);
  };
  
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };
  
  const handleCellChange = (rowIndex: number, colIndex: number, value: string) => {
    const newData = [...extractedData];
    newData[rowIndex][colIndex] = value;
    setExtractedData(newData);
  };

  const handleExport = () => {
    if (!extractedData.length) return;

    const csvContent = extractedData.map(row => 
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ).join('\n');

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "snap2sheet_export.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setImagePreview(null);
    setExtractedData([]);
    setError(null);
    setEditMode(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => e.preventDefault();
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  return (
    <Card className="w-full shadow-lg transition-all duration-500">
      {!imagePreview ? (
        <CardContent className="p-6" onDragOver={handleDragOver} onDrop={handleDrop}>
          <div
            className="flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-border p-8 text-center transition-colors hover:border-primary/50 hover:bg-muted/50 cursor-pointer"
            onClick={handleUploadClick}
          >
            <Upload className="h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">
              Drag & drop an image here, or click to select a file
            </p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
          </div>
          <div className="mt-6 flex justify-center">
            <Button
              onClick={handleUploadClick}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload Image
            </Button>
          </div>
           {error && (
            <Alert variant="destructive" className="mt-6">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      ) : (
        <>
          <CardHeader>
             <CardTitle className="flex items-center gap-2 text-2xl font-headline">
               <FileText />
               Verification & Export
             </CardTitle>
             <CardDescription>
                Review and edit the extracted table data, then export it to CSV.
             </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col gap-4">
              <Label htmlFor="image-preview">Image Preview</Label>
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-muted">
                <Image
                  id="image-preview"
                  src={imagePreview}
                  alt="Uploaded document"
                  fill
                  className="object-contain"
                  data-ai-hint="document receipt"
                />
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <Label htmlFor="extracted-text">Extracted Data</Label>
              {isPending ? (
                <div className="space-y-2 rounded-md border p-4 h-full">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ) : (
                <div className="border rounded-md overflow-auto max-h-[300px]">
                  <UiTable>
                    <TableHeader>
                      {extractedData[0] && (
                        <TableRow>
                          {extractedData[0].map((_, colIndex) => (
                            <TableHead key={colIndex}>Column {colIndex + 1}</TableHead>
                          ))}
                        </TableRow>
                      )}
                    </TableHeader>
                    <TableBody>
                      {extractedData.map((row, rowIndex) => (
                        <TableRow key={rowIndex}>
                          {row.map((cell, colIndex) => (
                            <TableCell key={colIndex}>
                              <Input
                                type="text"
                                value={cell}
                                onChange={(e) => handleCellChange(rowIndex, colIndex, e.target.value)}
                                className="w-full"
                              />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </UiTable>
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter className="justify-end gap-4 pt-6 border-t mt-6">
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Start Over
            </Button>
            <Button
              onClick={handleExport}
              disabled={isPending || extractedData.length === 0}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              <Download className="mr-2 h-4 w-4" />
              Export to CSV
            </Button>
          </CardFooter>
        </>
      )}
    </Card>
  );
}
