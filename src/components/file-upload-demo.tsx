"use client";

import { FileUpload, type FileAttachment } from "@/components/file-upload";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

interface FileUploadDemoProps {
  activityId: string;
}

export function FileUploadDemo({ activityId }: FileUploadDemoProps) {
  const [files, setFiles] = useState<FileAttachment[]>([]);

  const handleFilesChange = (newFiles: FileAttachment[]) => {
    setFiles(newFiles);
  };

  const handleFileDelete = async (fileId: string) => {
    try {
      const response = await fetch(`/api/files/${fileId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete file');
      }

      // Remove from local state
      setFiles(prev => prev.filter(file => file.id !== fileId));
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  };

  const handleUploadComplete = async (uploadedFiles: FileAttachment[]) => {
    // Save file metadata to database
    try {
      const response = await fetch(`/api/activities/${activityId}/files`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(uploadedFiles.map(file => ({
          fileName: file.fileName,
          originalName: file.originalName,
          fileUrl: file.fileUrl,
          fileSize: file.fileSize,
          mimeType: file.mimeType,
          uploadKey: file.uploadKey,
        }))),
      });

      if (!response.ok) {
        throw new Error('Failed to save file metadata');
      }

      const savedFiles = await response.json();
      setFiles(prev => [...prev, ...savedFiles]);
    } catch (error) {
      console.error('Error saving file metadata:', error);
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>File Upload Integration Demo</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Upload files to activities with comprehensive file management
            </p>
          </div>
          <Badge variant="secondary">
            {files.length} file{files.length !== 1 ? 's' : ''}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <FileUpload
          activityId={activityId}
          existingFiles={files}
          onFilesChange={handleFilesChange}
          onUploadComplete={handleUploadComplete}
          onFileDelete={handleFileDelete}
          maxFiles={10}
        />
        
        {files.length > 0 && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-md">
            <h4 className="text-sm font-medium text-green-800 mb-2">
              ✅ File Upload Integration Status
            </h4>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• File upload component integrated</li>
              <li>• File validation and preview working</li>
              <li>• Database storage configured</li>
              <li>• File management (download/delete) enabled</li>
              <li>• UploadThing integration active</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
