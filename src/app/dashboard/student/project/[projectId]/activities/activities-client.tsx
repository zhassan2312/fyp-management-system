"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PlusIcon, MoreHorizontal, Edit, Trash2, Clock, User, MessageSquare, Filter, FileText, Calendar } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { CommentSection } from "@/components/project/comment-section";

interface Project {
  id: string;
  title: string;
  creator: {
    id: string;
    profile: {
      firstName: string;
      lastName: string;
    } | null;
  };
  supervisor: {
    id: string;
    profile: {
      firstName: string;
      lastName: string;
    } | null;
  } | null;
  coSupervisor: {
    id: string;
    profile: {
      firstName: string;
      lastName: string;
    } | null;
  } | null;
  members: Array<{
    id: string;
    profile: {
      firstName: string;
      lastName: string;
    } | null;
  }>;
}

interface Activity {
  id: string;
  title: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED";
  deadline: Date | null;
  attachments: string[];
  type: string;
  isGradable: boolean;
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

interface User {
  id: string;
  role: "STUDENT" | "TEACHER" | "ADMIN";
}

interface ActivitiesPageClientProps {
  project: Project;
  activities: Activity[];
  currentUser: User;
}

const statusColors = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  IN_PROGRESS: "bg-blue-100 text-blue-800 border-blue-200",
  COMPLETED: "bg-green-100 text-green-800 border-green-200",
  BLOCKED: "bg-red-100 text-red-800 border-red-200",
};

const statusLabels = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  BLOCKED: "Blocked",
};

export function ActivitiesPageClient({ project, activities, currentUser }: ActivitiesPageClientProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "PENDING" as Activity["status"],
    deadline: "",
    attachments: [] as string[],
    type: "PROGRESS_UPDATE" as "PROGRESS_UPDATE" | "GRADED_ASSIGNMENT"
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      status: "PENDING",
      deadline: "",
      attachments: [],
      type: "PROGRESS_UPDATE"
    });
  };

  const canCreateActivity = currentUser.role === "STUDENT" || currentUser.role === "TEACHER";
  const canEditActivity = (activity: Activity) => {
    return activity.creator.id === currentUser.id || currentUser.role === "TEACHER";
  };
  const canDeleteActivity = (activity: Activity) => {
    return activity.creator.id === currentUser.id || currentUser.role === "TEACHER";
  };

  const handleCreateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/activities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: project.id,
          title: formData.title,
          description: formData.description,
          status: formData.status,
          deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null,
          attachments: formData.attachments,
          type: formData.type,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create activity");
      }

      toast.success("Activity created successfully");
      setIsCreateDialogOpen(false);
      resetForm();
      window.location.reload(); // Refresh to show new activity
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create activity");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActivity) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/activities/${selectedActivity.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          status: formData.status,
          deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null,
          attachments: formData.attachments,
          type: formData.type,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update activity");
      }

      toast.success("Activity updated successfully");
      setIsEditDialogOpen(false);
      setSelectedActivity(null);
      resetForm();
      window.location.reload(); // Refresh to show updated activity
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update activity");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteActivity = async (activityId: string) => {
    if (!window.confirm("Are you sure you want to delete this activity?")) {
      return;
    }

    try {
      const response = await fetch(`/api/activities/${activityId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete activity");
      }

      toast.success("Activity deleted successfully");
      window.location.reload(); // Refresh to remove deleted activity
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete activity");
    }
  };

  const openEditDialog = (activity: Activity) => {
    setSelectedActivity(activity);
    setFormData({
      title: activity.title,
      description: activity.description,
      status: activity.status,
      deadline: activity.deadline ? format(activity.deadline, "yyyy-MM-dd'T'HH:mm") : "",
      attachments: activity.attachments,
      type: activity.type as "PROGRESS_UPDATE" | "GRADED_ASSIGNMENT"
    });
    setIsEditDialogOpen(true);
  };

  const filteredActivities = activities.filter(activity => 
    statusFilter === "all" || activity.status === statusFilter
  );

  const activityStats = {
    total: activities.length,
    pending: activities.filter(a => a.status === "PENDING").length,
    inProgress: activities.filter(a => a.status === "IN_PROGRESS").length,
    completed: activities.filter(a => a.status === "COMPLETED").length,
    blocked: activities.filter(a => a.status === "BLOCKED").length,
  };

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Project Activities</h1>
          <p className="text-lg text-muted-foreground">
            {project.title} - Activity Management
          </p>
        </div>
        {canCreateActivity && (
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusIcon className="mr-2 h-4 w-4" />
                New Activity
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
                  <Label htmlFor="create-title">Activity Title</Label>
                  <Input
                    id="create-title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter activity title"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="create-description">Description</Label>
                  <Textarea
                    id="create-description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the activity..."
                    rows={3}
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="create-type">Activity Type</Label>
                  <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value as "PROGRESS_UPDATE" | "GRADED_ASSIGNMENT" })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PROGRESS_UPDATE">Progress Update</SelectItem>
                      {currentUser.role === "ADMIN" && (
                        <SelectItem value="GRADED_ASSIGNMENT">Graded Assignment</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formData.type === "PROGRESS_UPDATE" 
                      ? "Use this to update your supervisor about your progress" 
                      : "This activity can be graded by supervisors"
                    }
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="create-status">Status</Label>
                    <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as Activity["status"] })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">Pending</SelectItem>
                        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                        <SelectItem value="COMPLETED">Completed</SelectItem>
                        <SelectItem value="BLOCKED">Blocked</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="create-deadline">Deadline (Optional)</Label>
                    <Input
                      id="create-deadline"
                      type="datetime-local"
                      value={formData.deadline}
                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    />
                  </div>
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

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activityStats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{activityStats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{activityStats.inProgress}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Clock className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{activityStats.completed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Blocked</CardTitle>
            <Clock className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{activityStats.blocked}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Activities Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Activities</CardTitle>
              <CardDescription>
                Track and manage project activities
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="BLOCKED">Blocked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredActivities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>No activities found. Create your first activity to get started!</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Creator</TableHead>
                  <TableHead>Deadline</TableHead>
                  <TableHead>Comments</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredActivities.map((activity) => (
                  <>
                    <TableRow key={activity.id}>
                      <TableCell className="font-medium">
                        <div>
                          <Link 
                            href={`/dashboard/activity/${activity.id}`}
                            className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            {activity.title}
                          </Link>
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {activity.description}
                          </p>
                        </div>
                      </TableCell>
                    <TableCell>
                      <Badge className={statusColors[activity.status]}>
                        {statusLabels[activity.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4" />
                        <span className="text-sm">
                          {activity.creator.profile?.firstName} {activity.creator.profile?.lastName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {activity.deadline ? (
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4" />
                          <span className="text-sm">
                            {format(activity.deadline, "MMM d, yyyy")}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">No deadline</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <MessageSquare className="h-4 w-4" />
                        <span className="text-sm">{activity.comments.length}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {format(activity.createdAt, "MMM d, yyyy")}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {canEditActivity(activity) && (
                            <DropdownMenuItem onClick={() => openEditDialog(activity)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                          )}
                          {canDeleteActivity(activity) && (
                            <DropdownMenuItem 
                              onClick={() => handleDeleteActivity(activity.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                  
                  {/* Comments section for each activity */}
                  <TableRow>
                    <TableCell colSpan={7} className="p-0">
                      <div className="border-t bg-muted/30 p-4">
                        <CommentSection 
                          activityId={activity.id}
                          comments={activity.comments}
                          userRole={currentUser.role}
                          userId={currentUser.id}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                </>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Activity Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Edit Activity</DialogTitle>
            <DialogDescription>
              Update activity details and status.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditActivity} className="space-y-4">
            <div>
              <Label htmlFor="edit-title">Activity Title</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter activity title"
                required
              />
            </div>
            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the activity..."
                rows={3}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as Activity["status"] })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                    <SelectItem value="BLOCKED">Blocked</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-deadline">Deadline (Optional)</Label>
                <Input
                  id="edit-deadline"
                  type="datetime-local"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Updating..." : "Update Activity"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
