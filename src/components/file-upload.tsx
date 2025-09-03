"use client";

import { useState, useCallback } from "react";
import { UploadDropzone } from "@/lib/uploadthing";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  X, 
  FileIcon, 
  ImageIcon, 
  FileTextIcon, 
  CodeIcon,
  DownloadIcon,
  TrashIcon,
  AlertCircleIcon
} from "lucide-react";
import { cn } from "@/lib/utils";

// File type categorization
const getFileType = (mimeType: string): string => {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType === 'application/pdf') return 'document';
  if (mimeType.includes('word') || mimeType.includes('document')) return 'document';
  if (mimeType.includes('text') || mimeType.includes('javascript') || mimeType.includes('json')) return 'code';
  return 'other';
};

const getFileIcon = (fileType: string) => {
  switch (fileType) {
    case 'image': return ImageIcon;
    case 'document': return FileTextIcon;
    case 'code': return CodeIcon;
    default: return FileIcon;
  }
};

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// File validation
const validateFile = (file: File): string | null => {
  const maxSize = 8 * 1024 * 1024; // 8MB
  const allowedTypes = [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'application/pdf',
    'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain', 'text/csv', 'application/json',
    'text/javascript', 'application/javascript',
    'text/html', 'text/css',
    'application/zip', 'application/x-zip-compressed'
  ];

  if (file.size > maxSize) {
    return `File size must be less than ${formatFileSize(maxSize)}`;
  }

  if (!allowedTypes.includes(file.type)) {
    return 'File type not supported. Allowed: Images, PDF, Word documents, text files, code files, ZIP archives';
  }

  return null;
};

export interface FileAttachment {
  id?: string;
  fileName: string;
  originalName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  fileType: string;
  uploadKey: string;
  createdAt?: string;
  uploadedBy?: {
    profile: {
      firstName: string;
      lastName: string;
    };
  };
}

interface FileUploadProps {
  activityId: string;
  existingFiles?: FileAttachment[];
  onFilesChange?: (files: FileAttachment[]) => void;
  onUploadComplete?: (files: FileAttachment[]) => void;
  onFileDelete?: (fileId: string) => void;
  maxFiles?: number;
  disabled?: boolean;
}

export function FileUpload({
  activityId,
  existingFiles = [],
  onFilesChange,
  onUploadComplete,
  onFileDelete,
  maxFiles = 10,
  disabled = false
}: FileUploadProps) {
  const [files, setFiles] = useState<FileAttachment[]>(existingFiles);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [errors, setErrors] = useState<string[]>([]);

  const canUploadMore = files.length < maxFiles;

  const handleUploadComplete = useCallback((uploadedFiles: any[]) => {
    const newFiles: FileAttachment[] = uploadedFiles.map(file => ({
      fileName: file.name,
      originalName: file.name,
      fileUrl: file.url,
      fileSize: file.size,
      mimeType: file.type || 'application/octet-stream',
      fileType: getFileType(file.type || 'application/octet-stream'),
      uploadKey: file.key
    }));

    const updatedFiles = [...files, ...newFiles];
    setFiles(updatedFiles);
    onFilesChange?.(updatedFiles);
    onUploadComplete?.(newFiles);
    setUploading(false);
    setUploadProgress({});
  }, [files, onFilesChange, onUploadComplete]);

  const handleFileDelete = async (file: FileAttachment) => {
    if (file.id && onFileDelete) {
      onFileDelete(file.id);
    }
    
    const updatedFiles = files.filter(f => f.uploadKey !== file.uploadKey);
    setFiles(updatedFiles);
    onFilesChange?.(updatedFiles);
  };

  const downloadFile = (file: FileAttachment) => {
    const link = document.createElement('a');
    link.href = file.fileUrl;
    link.download = file.originalName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      {canUploadMore && !disabled && (
        <Card className="border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors">
          <CardContent className="p-6">
            <UploadDropzone
              endpoint="activityFiles"
              input={{ activityId }}
              onClientUploadComplete={handleUploadComplete}
              onUploadError={(error: Error) => {
                setErrors(prev => [...prev, error.message]);
                setUploading(false);
              }}
              onUploadBegin={() => {
                setUploading(true);
                setErrors([]);
              }}
              className="ut-label:text-sm ut-allowed-content:text-xs ut-button:bg-blue-600 ut-button:ut-readying:bg-blue-500"
              content={{
                label: "Choose files or drag and drop",
                allowedContent: "Images, PDF, Word docs, text files, code files (max 8MB each)",
                button: uploading ? "Uploading..." : "Select Files"
              }}
            />
            
            {uploading && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>Uploading files...</span>
                </div>
                <Progress value={50} className="h-2" />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="space-y-2">
          {errors.map((error, index) => (
            <div key={index} className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-600">
              <AlertCircleIcon className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setErrors(prev => prev.filter((_, i) => i !== index))}
                className="ml-auto p-1 h-auto text-red-600 hover:text-red-700"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">
            Attached Files ({files.length}/{maxFiles})
          </h4>
          <div className="space-y-2">
            {files.map((file) => {
              const FileIconComponent = getFileIcon(file.fileType);
              
              return (
                <Card key={file.uploadKey} className="p-3">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "p-2 rounded-md",
                      file.fileType === 'image' && "bg-green-100 text-green-600",
                      file.fileType === 'document' && "bg-blue-100 text-blue-600",
                      file.fileType === 'code' && "bg-purple-100 text-purple-600",
                      file.fileType === 'other' && "bg-gray-100 text-gray-600"
                    )}>
                      <FileIconComponent className="h-4 w-4" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {file.originalName}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatFileSize(file.fileSize)}
                        {file.uploadedBy && (
                          <span className="ml-2">
                            • Uploaded by {file.uploadedBy.profile.firstName} {file.uploadedBy.profile.lastName}
                          </span>
                        )}
                        {file.createdAt && (
                          <span className="ml-2">
                            • {new Date(file.createdAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => downloadFile(file)}
                        className="p-2 h-auto text-gray-600 hover:text-gray-700"
                        title="Download file"
                      >
                        <DownloadIcon className="h-4 w-4" />
                      </Button>
                      
                      {!disabled && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleFileDelete(file)}
                          className="p-2 h-auto text-red-600 hover:text-red-700"
                          title="Delete file"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* File Count Limit Warning */}
      {files.length >= maxFiles && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-700">
          Maximum number of files ({maxFiles}) reached. Delete some files to upload more.
        </div>
      )}
    </div>
  );
}
