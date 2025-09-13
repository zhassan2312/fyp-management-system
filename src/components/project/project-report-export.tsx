'use client';
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Download, FileText, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/ui/loading";

interface ProjectReportExportProps {
  projectId: string;
  projectTitle: string;
  className?: string;
  variant?: "button" | "card" | "minimal";
}

export function ProjectReportExport({ 
  projectId, 
  projectTitle, 
  className = "",
  variant = "card"
}: ProjectReportExportProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<string>("word");
  const [lastGenerated, setLastGenerated] = useState<Date | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleDownloadReport = async () => {
    if (!selectedFormat) return;

    setIsGenerating(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/reports?format=${selectedFormat}`, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Failed to generate report");
      }

      // Get filename from response headers
      const contentDisposition = response.headers.get("content-disposition");
      let filename = `${projectTitle.replace(/[^a-zA-Z0-9]/g, "_")}_Report`;
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
        if (filenameMatch) {
          filename = filenameMatch[1]!;
        }
      } else {
        // Fallback filename based on format
        const extensions = { word: ".docx", pdf: ".pdf", summary: ".txt" };
        filename += extensions[selectedFormat as keyof typeof extensions] || ".txt";
      }

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setLastGenerated(new Date());
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (error) {
      console.error("Error downloading report:", error);
      alert("Failed to generate report. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const formatOptions = [
    {
      value: "word",
      label: "Word Document",
      description: "Complete project report with formatting (.docx)",
      icon: <FileText className="h-4 w-4" />,
      color: "info" as const,
    },
    {
      value: "pdf",
      label: "PDF Document", 
      description: "Professional formatted report (.pdf)",
      icon: <FileText className="h-4 w-4" />,
      color: "error" as const,
    },
    {
      value: "summary",
      label: "Text Summary",
      description: "Plain text overview (.txt)",
      icon: <FileText className="h-4 w-4" />,
      color: "secondary" as const,
    },
  ];

  if (variant === "minimal") {
    return (
      <div className={className}>
        <Select value={selectedFormat} onValueChange={setSelectedFormat}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Format" />
          </SelectTrigger>
          <SelectContent>
            {formatOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                <div className="flex items-center gap-2">
                  {option.icon}
                  {option.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          onClick={handleDownloadReport}
          disabled={isGenerating || !selectedFormat}
          size="sm"
          className="ml-2 group relative overflow-hidden"
        >
          {isGenerating ? (
            <>
              <LoadingSpinner size="sm" className="mr-2" />
              Generating...
            </>
          ) : downloadSuccess ? (
            <>
              <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
              Downloaded!
            </>
          ) : (
            <>
              <Download className="mr-2 h-4 w-4 transition-transform group-hover:scale-110" />
              Export
            </>
          )}
        </Button>
      </div>
    );
  }

  if (variant === "button") {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" className={className}>
            <Download className="mr-2 h-4 w-4" />
            Export Project
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Export Project Report</DialogTitle>
            <DialogDescription>
              Generate a comprehensive report for "{projectTitle}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Export Format</label>
              <Select value={selectedFormat} onValueChange={setSelectedFormat}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue placeholder="Select format" />
                </SelectTrigger>
                <SelectContent>
                  {formatOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        {option.icon}
                        <div>
                          <div className="font-medium">{option.label}</div>
                          <div className="text-sm text-muted-foreground">
                            {option.description}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {lastGenerated && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                Last generated: {lastGenerated.toLocaleString()}
              </div>
            )}

            <Button
              onClick={handleDownloadReport}
              disabled={isGenerating || !selectedFormat}
              variant={downloadSuccess ? "success" : "default"}
              className="w-full group relative overflow-hidden transition-all duration-300"
            >
              {isGenerating ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Generating Report...
                </>
              ) : downloadSuccess ? (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4 text-success-foreground animate-bounce" />
                  Downloaded Successfully!
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4 transition-transform group-hover:scale-110" />
                  Download Report
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Default card variant
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="h-5 w-5" />
          Export Project Report
        </CardTitle>
        <CardDescription>
          Generate comprehensive reports for project "{projectTitle}"
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Export Format</label>
          <Select value={selectedFormat} onValueChange={setSelectedFormat}>
            <SelectTrigger>
              <SelectValue placeholder="Select format" />
            </SelectTrigger>
            <SelectContent>
              {formatOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    {option.icon}
                    <div>
                      <div className="font-medium">{option.label}</div>
                      <div className="text-sm text-muted-foreground">
                        {option.description}
                      </div>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="border rounded-lg p-3 bg-muted/50 transition-all duration-200 hover:bg-muted/70">
          <h4 className="font-medium mb-2">Report Contents</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Badge variant="outline-info" className="animate-fade-in-up" style={{animationDelay: '0.1s'}}>Project Overview</Badge>
            <Badge variant="outline-success" className="animate-fade-in-up" style={{animationDelay: '0.2s'}}>Team Information</Badge>
            <Badge variant="outline-warning" className="animate-fade-in-up" style={{animationDelay: '0.3s'}}>Activities Timeline</Badge>
            <Badge variant="outline-error" className="animate-fade-in-up" style={{animationDelay: '0.4s'}}>Grading Details</Badge>
            <Badge variant="outline-info" className="animate-fade-in-up" style={{animationDelay: '0.5s'}}>Supervision Records</Badge>
            <Badge variant="outline-success" className="animate-fade-in-up" style={{animationDelay: '0.6s'}}>Project Statistics</Badge>
          </div>
        </div>

        {lastGenerated && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            Last generated: {lastGenerated.toLocaleString()}
          </div>
        )}

        <Button
          onClick={handleDownloadReport}
          disabled={isGenerating || !selectedFormat}
          variant={downloadSuccess ? "success" : "default"}
          className="w-full group relative overflow-hidden transition-all duration-300 hover:shadow-lg"
        >
          {isGenerating ? (
            <>
              <LoadingSpinner size="sm" className="mr-2" />
              Generating Report...
            </>
          ) : downloadSuccess ? (
            <>
              <CheckCircle2 className="mr-2 h-4 w-4 text-success-foreground animate-bounce" />
              Downloaded Successfully!
            </>
          ) : (
            <>
              <Download className="mr-2 h-4 w-4 transition-transform group-hover:scale-110" />
              Generate & Download Report
            </>
          )}
        </Button>

        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <AlertCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />
          <span>
            Reports include all project data, activities, grading information, and team details. 
            Large projects may take longer to generate.
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
