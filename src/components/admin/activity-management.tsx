"use client";

import { useState, useEffect } from "react";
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
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { PlusIcon, MoreHorizontal, Edit, Trash2, Clock, User, MessageSquare, Filter, FileText, Calendar, Star, CheckCircle, BarChart3, Download, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

interface Project {
  id: string;
  title: string;
  creator: {
    id: string;
    profile: {
      firstName: string | null;
      lastName: string | null;
    } | null;
  };
  supervisor?: {
    id: string;
    profile: {
      firstName: string | null;
      lastName: string | null;
    } | null;
  } | null;
  coSupervisor?: {
    id: string;
    profile: {
      firstName: string | null;
      lastName: string | null;
    } | null;
  } | null;
  members?: Array<{
    id: string;
    profile: {
      firstName: string | null;
      lastName: string | null;
    } | null;
  }>;
}

interface Activity {
  id: string;
  title: string;
  description: string;
  status?: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED";
  deadline?: Date | null;
  attachments?: string[];
  type: string;
  isGradable: boolean;
  grade?: number | null;
  feedback?: string | null;
  createdAt: Date;
  updatedAt?: Date;
  creator: {
    id: string;
    profile: {
      firstName: string | null;
      lastName: string | null;
    } | null;
  };
  comments?: Array<{
    id: string;
    content: string;
    createdAt: Date;
    author: {
      id: string;
      profile: {
        firstName: string | null;
        lastName: string | null;
      } | null;
    };
  }>;
}

interface User {
  id: string;
  role: string;
}

interface AdminActivityManagementProps {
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

const typeColors = {
  PROGRESS_UPDATE: "bg-blue-100 text-blue-800 border-blue-200",
  GRADED_ASSIGNMENT: "bg-purple-100 text-purple-800 border-purple-200",
};

const typeLabels = {
  PROGRESS_UPDATE: "Progress Update",
  GRADED_ASSIGNMENT: "Graded Assignment",
};

export function AdminActivityManagement({ project, activities, currentUser }: AdminActivityManagementProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isGradeDialogOpen, setIsGradeDialogOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "PENDING" as keyof typeof statusColors,
    deadline: "",
    type: "GRADED_ASSIGNMENT" as "PROGRESS_UPDATE" | "GRADED_ASSIGNMENT"
  });

  const [gradeData, setGradeData] = useState({
    grade: "",
    feedback: ""
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      status: "PENDING",
      deadline: "",
      type: "GRADED_ASSIGNMENT"
    });
  };

  const resetGradeForm = () => {
    setGradeData({
      grade: "",
      feedback: ""
    });
  };

  // Calculate statistics
  const activityStats = {
    total: activities.length,
    pending: activities.filter(a => a.status === "PENDING").length,
    inProgress: activities.filter(a => a.status === "IN_PROGRESS").length,
    completed: activities.filter(a => a.status === "COMPLETED").length,
    blocked: activities.filter(a => a.status === "BLOCKED").length,
    graded: activities.filter(a => a.isGradable && a.grade !== null).length,
    avgGrade: (() => {
      const gradedActivities = activities.filter(a => a.grade !== null);
      if (gradedActivities.length === 0) return 0;
      return Math.round(gradedActivities.reduce((sum, a) => sum + (a.grade || 0), 0) / gradedActivities.length);
    })()
  };

  const filteredActivities = activities.filter(activity => {
    if (statusFilter !== "ALL" && activity.status !== statusFilter) return false;
    if (typeFilter !== "ALL" && activity.type !== typeFilter) return false;
    return true;
  });

  const getUserDisplayName = (user: Activity["creator"]) => {
    if (!user.profile?.firstName || !user.profile.lastName) return "Unknown User";
    return `${user.profile.firstName} ${user.profile.lastName}`;
  };

  const getActivityStatus = (activity: Activity): keyof typeof statusColors => {
    return activity.status || "PENDING";
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      window.location.reload();
    } catch (error) {
      toast.error("Failed to refresh data");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCreateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/activities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: project.id,
          title: formData.title,
          description: formData.description,
          status: formData.status,
          deadline: formData.deadline || null,
          type: formData.type,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create activity");
      }

      toast.success("Activity created successfully");
      setIsCreateDialogOpen(false);
      resetForm();
      window.location.reload();
    } catch (error) {
      console.error("Error creating activity:", error);
      toast.error("Failed to create activity");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActivity) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/admin/activities/${selectedActivity.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          status: formData.status,
          deadline: formData.deadline || null,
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
      window.location.reload();
    } catch (error) {
      console.error("Error updating activity:", error);
      toast.error("Failed to update activity");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGradeActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActivity) return;

    setIsSubmitting(true);

    try {
      const grade = gradeData.grade ? parseInt(gradeData.grade) : null;
      if (grade !== null && (grade < 0 || grade > 100)) {
        toast.error("Grade must be between 0 and 100");
        return;
      }

      const response = await fetch(`/api/admin/activities/${selectedActivity.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          grade,
          feedback: gradeData.feedback || null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to grade activity");
      }

      toast.success("Activity graded successfully");
      setIsGradeDialogOpen(false);
      setSelectedActivity(null);
      resetGradeForm();
      window.location.reload();
    } catch (error) {
      console.error("Error grading activity:", error);
      toast.error("Failed to grade activity");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteActivity = async (activityId: string) => {
    if (!confirm("Are you sure you want to delete this activity? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/activities/${activityId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete activity");
      }

      toast.success("Activity deleted successfully");
      window.location.reload();
    } catch (error) {
      console.error("Error deleting activity:", error);
      toast.error("Failed to delete activity");
    }
  };

  const openEditDialog = (activity: Activity) => {
    setSelectedActivity(activity);
    setFormData({
      title: activity.title,
      description: activity.description,
      status: getActivityStatus(activity),
      deadline: activity.deadline ? format(new Date(activity.deadline), "yyyy-MM-dd'T'HH:mm") : "",
      type: activity.type as "PROGRESS_UPDATE" | "GRADED_ASSIGNMENT"
    });
    setIsEditDialogOpen(true);
  };

  const openGradeDialog = (activity: Activity) => {
    setSelectedActivity(activity);
    setGradeData({
      grade: activity.grade?.toString() || "",
      feedback: activity.feedback || ""
    });
    setIsGradeDialogOpen(true);
  };

  const handleBulkStatusUpdate = async (newStatus: Activity["status"]) => {
    if (selectedActivities.length === 0) {
      toast.error("Please select activities to update");
      return;
    }

    if (!confirm(`Are you sure you want to update ${selectedActivities.length} activities to ${newStatus}?`)) {
      return;
    }

    try {
      const promises = selectedActivities.map(activityId =>
        fetch(`/api/admin/activities/${activityId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        })
      );

      await Promise.all(promises);
      toast.success(`${selectedActivities.length} activities updated successfully`);
      setSelectedActivities([]);
      window.location.reload();
    } catch (error) {
      console.error("Error bulk updating activities:", error);
      toast.error("Failed to update activities");
    }
  };

  const toggleActivitySelection = (activityId: string) => {
    setSelectedActivities(prev =>
      prev.includes(activityId)
        ? prev.filter(id => id !== activityId)
        : [...prev, activityId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedActivities.length === filteredActivities.length) {
      setSelectedActivities([]);
    } else {
      setSelectedActivities(filteredActivities.map(a => a.id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Activities</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activityStats.total}</div>
            <p className="text-xs text-muted-foreground">
              {activityStats.graded} graded
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {activityStats.total > 0 ? Math.round((activityStats.completed / activityStats.total) * 100) : 0}%
            </div>
            <Progress 
              value={activityStats.total > 0 ? (activityStats.completed / activityStats.total) * 100 : 0} 
              className="mt-2" 
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Grade</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activityStats.avgGrade}/100</div>
            <p className="text-xs text-muted-foreground">
              {activityStats.graded} activities graded
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activityStats.pending}</div>
            <p className="text-xs text-muted-foreground">
              Need attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Header and Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Activity Management</h3>
          <p className="text-sm text-muted-foreground">
            Create and manage activities for this project
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusIcon className="h-4 w-4 mr-2" />
                Create Activity
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Create New Activity</DialogTitle>
                <DialogDescription>
                  Create a new graded assignment or progress update for this project.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateActivity} className="space-y-4">
                <div>
                  <Label htmlFor="activity-title">Title</Label>
                  <Input
                    id="activity-title"
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter activity title"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="activity-description">Description</Label>
                  <Textarea
                    id="activity-description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter activity description"
                    rows={3}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="activity-type">Type</Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value: "PROGRESS_UPDATE" | "GRADED_ASSIGNMENT") =>
                        setFormData({ ...formData, type: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GRADED_ASSIGNMENT">Graded Assignment</SelectItem>
                        <SelectItem value="PROGRESS_UPDATE">Progress Update</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="activity-status">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) =>
                        setFormData({ ...formData, status: value as keyof typeof statusColors })
                      }
                    >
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
                </div>
                <div>
                  <Label htmlFor="activity-deadline">Deadline (Optional)</Label>
                  <Input
                    id="activity-deadline"
                    type="datetime-local"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreateDialogOpen(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Creating..." : "Create Activity"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters and Bulk Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filters & Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4" />
                <Label htmlFor="status-filter">Status:</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Statuses</SelectItem>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                    <SelectItem value="BLOCKED">Blocked</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <Label htmlFor="type-filter">Type:</Label>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Types</SelectItem>
                    <SelectItem value="GRADED_ASSIGNMENT">Graded Assignment</SelectItem>
                    <SelectItem value="PROGRESS_UPDATE">Progress Update</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {selectedActivities.length > 0 && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">
                  {selectedActivities.length} selected
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      Bulk Actions
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel>Update Status</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => handleBulkStatusUpdate("PENDING")}>
                      Mark as Pending
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkStatusUpdate("IN_PROGRESS")}>
                      Mark as In Progress
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkStatusUpdate("COMPLETED")}>
                      Mark as Completed
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkStatusUpdate("BLOCKED")}>
                      Mark as Blocked
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Activities Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Activities ({filteredActivities.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredActivities.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No activities found</h3>
              <p className="text-gray-500 mb-4">
                {activities.length === 0 
                  ? "Create your first activity to get started."
                  : "Try adjusting your filters to see more activities."
                }
              </p>
              {activities.length === 0 && (
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Create First Activity
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <input
                      type="checkbox"
                      checked={selectedActivities.length === filteredActivities.length}
                      onChange={toggleSelectAll}
                      className="rounded border-gray-300"
                    />
                  </TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Creator</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredActivities.map((activity) => (
                  <TableRow key={activity.id} className="hover:bg-muted/50">
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedActivities.includes(activity.id)}
                        onChange={() => toggleActivitySelection(activity.id)}
                        className="rounded border-gray-300"
                      />
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{activity.title}</div>
                        <div className="text-sm text-muted-foreground line-clamp-2">
                          {activity.description}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={typeColors[activity.type as keyof typeof typeColors]}>
                        {typeLabels[activity.type as keyof typeof typeLabels]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[getActivityStatus(activity)]}>
                        {statusLabels[getActivityStatus(activity)]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {activity.isGradable ? (
                        activity.grade !== null ? (
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{activity.grade}/100</span>
                            <Badge variant="outline" className="text-xs">
                              Graded
                            </Badge>
                          </div>
                        ) : (
                          <Badge variant="outline" className="text-amber-600 border-amber-200">
                            Pending
                          </Badge>
                        )
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{getUserDisplayName(activity.creator)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {format(new Date(activity.createdAt), "MMM dd, yyyy")}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {format(new Date(activity.createdAt), "HH:mm")}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => openEditDialog(activity)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          {activity.isGradable && (
                            <DropdownMenuItem onClick={() => openGradeDialog(activity)}>
                              <Star className="mr-2 h-4 w-4" />
                              Grade
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleDeleteActivity(activity.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Activity Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Activity</DialogTitle>
            <DialogDescription>
              Update the activity details.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditActivity} className="space-y-4">
            <div>
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-type">Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: "PROGRESS_UPDATE" | "GRADED_ASSIGNMENT") =>
                    setFormData({ ...formData, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GRADED_ASSIGNMENT">Graded Assignment</SelectItem>
                    <SelectItem value="PROGRESS_UPDATE">Progress Update</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) =>
                    setFormData({ ...formData, status: value as keyof typeof statusColors })
                  }
                >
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
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditDialogOpen(false);
                  setSelectedActivity(null);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Updating..." : "Update Activity"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Grade Activity Dialog */}
      <Dialog open={isGradeDialogOpen} onOpenChange={setIsGradeDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Grade Activity</DialogTitle>
            <DialogDescription>
              Provide a grade and feedback for "{selectedActivity?.title}"
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleGradeActivity} className="space-y-4">
            <div>
              <Label htmlFor="grade">Grade (0-100)</Label>
              <Input
                id="grade"
                type="number"
                min="0"
                max="100"
                value={gradeData.grade}
                onChange={(e) => setGradeData({ ...gradeData, grade: e.target.value })}
                placeholder="Enter grade"
              />
            </div>
            <div>
              <Label htmlFor="feedback">Feedback (Optional)</Label>
              <Textarea
                id="feedback"
                value={gradeData.feedback}
                onChange={(e) => setGradeData({ ...gradeData, feedback: e.target.value })}
                placeholder="Enter feedback for the student..."
                rows={3}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsGradeDialogOpen(false);
                  setSelectedActivity(null);
                  resetGradeForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Grade"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
