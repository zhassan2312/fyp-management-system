"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, PlusIcon, Clock, User, MessageSquare, Trash2, Paperclip } from "lucide-react";
import { createActivity, updateActivityStatus, deleteActivity, type CreateActivityData } from "@/lib/actions/activity";
import { FileUpload, type FileAttachment } from "@/components/file-upload";
import { toast } from "sonner";
import { format } from "date-fns";

interface Activity {
  id: string;
  title: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED";
  deadline: Date | null;
  attachments: string[];
  fileAttachments?: FileAttachment[];
  createdAt: Date;
  creator: {
    id: string;
    profile: {
      firstName: string;
      lastName: string;
    } | null;
  };
  comments: Array<{
    id: string;
    content: string;
    createdAt: Date;
    author: {
      id: string;
      profile: {
        firstName: string;
        lastName: string;
      } | null;
    };
  }>;
}

interface ActivityManagementProps {
  projectId: string;
  activities: Activity[];
  userRole: "STUDENT" | "TEACHER" | "ADMIN";
  userId: string;
}

const statusColors = {
  PENDING: "bg-yellow-100 text-yellow-800",
  IN_PROGRESS: "bg-blue-100 text-blue-800",
  COMPLETED: "bg-green-100 text-green-800",
  BLOCKED: "bg-red-100 text-red-800",
};

const statusLabels = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  BLOCKED: "Blocked",
};

export function ActivityManagement({ projectId, activities, userRole, userId }: ActivityManagementProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<FileAttachment[]>([]);
  const [formData, setFormData] = useState<CreateActivityData>({
    projectId,
    title: "",
    description: "",
    deadline: undefined,
    attachments: [],
  });

  const handleCreateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const activityData = {
        ...formData,
        attachments: pendingFiles.map(file => file.fileUrl)
      };
      
      const result = await createActivity(activityData);
      
      // Save file attachment metadata to database if files were uploaded
      if (pendingFiles.length > 0 && result?.activity?.id) {
        try {
          const response = await fetch(`/api/activities/${result.activity.id}/files`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(pendingFiles.map(file => ({
              fileName: file.fileName,
              originalName: file.originalName,
              fileUrl: file.fileUrl,
              fileSize: file.fileSize,
              mimeType: file.mimeType,
              uploadKey: file.uploadKey,
            }))),
          });

          if (!response.ok) {
            console.error('Failed to save file metadata');
          }
        } catch (fileError) {
          console.error('Error saving file metadata:', fileError);
          // Don't fail the activity creation if file metadata fails
        }
      }
      
      toast.success("Activity created successfully");
      setIsCreateDialogOpen(false);
      setPendingFiles([]);
      setFormData({
        projectId,
        title: "",
        description: "",
        deadline: undefined,
        attachments: [],
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create activity");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileDelete = async (fileId: string) => {
    try {
      const response = await fetch(`/api/files/${fileId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete file');
      }

      toast.success("File deleted successfully");
    } catch (error) {
      toast.error("Failed to delete file");
      console.error('Error deleting file:', error);
    }
  };

  const handleStatusUpdate = async (activityId: string, newStatus: Activity["status"]) => {
    try {
      await updateActivityStatus(activityId, newStatus);
      toast.success("Activity status updated successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update activity status");
    }
  };

  const handleDeleteActivity = async (activityId: string) => {
    if (!window.confirm("Are you sure you want to delete this activity?")) {
      return;
    }

    try {
      await deleteActivity(activityId);
      toast.success("Activity deleted successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete activity");
    }
  };

  const canCreateActivity = userRole === "STUDENT" || userRole === "TEACHER";
  const canEditActivity = (activity: Activity) => {
    return activity.creator.id === userId || userRole === "TEACHER";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Project Activities</h2>
          <p className="text-muted-foreground">
            Track project progress and milestones
          </p>
        </div>
        {canCreateActivity && (
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusIcon className="mr-2 h-4 w-4" />
                Add Activity
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[525px]">
              <DialogHeader>
                <DialogTitle>Create New Activity</DialogTitle>
                <DialogDescription>
                  Add a new activity to track project progress.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateActivity} className="space-y-4">
                <div>
                  <Label htmlFor="title">Activity Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter activity title"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the activity..."
                    rows={3}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="deadline">Deadline (Optional)</Label>
                  <Input
                    id="deadline"
                    type="datetime-local"
                    value={formData.deadline ? format(formData.deadline, "yyyy-MM-dd'T'HH:mm") : ""}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      deadline: e.target.value ? new Date(e.target.value) : undefined 
                    })}
                  />
                </div>
                <div>
                  <Label>File Attachments (Optional)</Label>
                  <FileUpload
                    activityId="" // Will be set after activity creation
                    existingFiles={pendingFiles}
                    onFilesChange={setPendingFiles}
                    maxFiles={10}
                    disabled={isSubmitting}
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Creating..." : "Create Activity"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="space-y-4">
        {activities.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center text-muted-foreground">
                <Clock className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p>No activities yet. Create your first activity to get started!</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          activities.map((activity) => (
            <Card key={activity.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{activity.title}</CardTitle>
                    <CardDescription className="flex items-center space-x-4">
                      <span className="flex items-center">
                        <User className="mr-1 h-4 w-4" />
                        {activity.creator.profile?.firstName} {activity.creator.profile?.lastName}
                      </span>
                      <span className="flex items-center">
                        <CalendarIcon className="mr-1 h-4 w-4" />
                        {format(activity.createdAt, "MMM d, yyyy")}
                      </span>
                      {activity.deadline && (
                        <span className="flex items-center">
                          <Clock className="mr-1 h-4 w-4" />
                          Due: {format(activity.deadline, "MMM d, yyyy")}
                        </span>
                      )}
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={statusColors[activity.status]}>
                      {statusLabels[activity.status]}
                    </Badge>
                    {canEditActivity(activity) && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteActivity(activity.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{activity.description}</p>
                
                {/* File Attachments */}
                {(activity.fileAttachments && activity.fileAttachments.length > 0) && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                      <Paperclip className="h-4 w-4 mr-1" />
                      Attachments ({activity.fileAttachments.length})
                    </h4>
                    <FileUpload
                      activityId={activity.id}
                      existingFiles={activity.fileAttachments}
                      onFileDelete={handleFileDelete}
                      maxFiles={10}
                      disabled={!canEditActivity(activity)}
                    />
                  </div>
                )}
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MessageSquare className="mr-1 h-4 w-4" />
                      {activity.comments.length} comment{activity.comments.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                  
                  {canEditActivity(activity) && (
                    <Select
                      value={activity.status}
                      onValueChange={(value) => handleStatusUpdate(activity.id, value as Activity["status"])}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">Pending</SelectItem>
                        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                        <SelectItem value="COMPLETED">Completed</SelectItem>
                        <SelectItem value="BLOCKED">Blocked</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
