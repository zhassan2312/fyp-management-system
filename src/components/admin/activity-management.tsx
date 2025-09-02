"use client";

import { useState } from "react";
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
import { PlusIcon, MoreHorizontal, Edit, Trash2, Clock, User, MessageSquare, Filter, FileText, Calendar, Star, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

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
  grade: number | null;
  feedback: string | null;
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
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "PENDING" as Activity["status"],
    deadline: "",
    type: "GRADED_ASSIGNMENT" as "PROGRESS_UPDATE" | "GRADED_ASSIGNMENT"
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

  const filteredActivities = activities.filter(activity => {
    if (statusFilter !== "ALL" && activity.status !== statusFilter) return false;
    if (typeFilter !== "ALL" && activity.type !== typeFilter) return false;
    return true;
  });

  const getUserDisplayName = (user: Activity["creator"]) => {
    if (!user.profile) return "Unknown User";
    return `${user.profile.firstName} ${user.profile.lastName}`;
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
      
      // Refresh page to show new activity
      window.location.reload();
    } catch (error) {
      console.error("Error creating activity:", error);
      toast.error("Failed to create activity");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteActivity = async (activityId: string) => {
    if (!confirm("Are you sure you want to delete this activity? This action cannot be undone.")) {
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
      
      // Refresh page to show updated list
      window.location.reload();
    } catch (error) {
      console.error("Error deleting activity:", error);
      toast.error("Failed to delete activity");
    }
  };

  const activityStats = {
    total: activities.length,
    pending: activities.filter(a => a.status === "PENDING").length,
    inProgress: activities.filter(a => a.status === "IN_PROGRESS").length,
    completed: activities.filter(a => a.status === "COMPLETED").length,
    gradedAssignments: activities.filter(a => a.type === "GRADED_ASSIGNMENT").length,
  };

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Activity Management</h1>
          <p className="text-lg text-muted-foreground">
            {project.title} - Create and manage graded assignments
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusIcon className="mr-2 h-4 w-4" />
              Create Assignment
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[525px]">
            <DialogHeader>
              <DialogTitle>Create New Assignment</DialogTitle>
              <DialogDescription>
                Create a graded assignment that supervisors can evaluate.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateActivity} className="space-y-4">
              <div>
                <Label htmlFor="create-title">Assignment Title</Label>
                <Input
                  id="create-title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter assignment title"
                  required
                />
              </div>
              <div>
                <Label htmlFor="create-description">Description</Label>
                <Textarea
                  id="create-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the assignment requirements..."
                  rows={4}
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="create-type">Assignment Type</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value as "PROGRESS_UPDATE" | "GRADED_ASSIGNMENT" })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GRADED_ASSIGNMENT">Graded Assignment</SelectItem>
                    <SelectItem value="PROGRESS_UPDATE">Progress Update</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Graded assignments can be evaluated by supervisors with grades and feedback.
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="create-status">Initial Status</Label>
                  <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as Activity["status"] })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                      <SelectItem value="COMPLETED">Completed</SelectItem>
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
                  {isSubmitting ? "Creating..." : "Create Assignment"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Activities</CardTitle>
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
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{activityStats.completed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Graded Assignments</CardTitle>
            <Star className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{activityStats.gradedAssignments}</div>
          </CardContent>
        </Card>
      </div>

      {/* Activities Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Activities & Assignments</CardTitle>
              <CardDescription>Manage all project activities and create graded assignments</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Types</SelectItem>
                  <SelectItem value="PROGRESS_UPDATE">Progress Updates</SelectItem>
                  <SelectItem value="GRADED_ASSIGNMENT">Graded Assignments</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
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
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No activities found</h3>
              <p className="text-gray-500">
                Create your first graded assignment to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Activity</TableHead>
                    <TableHead>Creator</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Deadline</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Comments</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredActivities.map((activity) => (
                    <TableRow key={activity.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{activity.title}</div>
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {activity.description}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-2 text-gray-400" />
                          {getUserDisplayName(activity.creator)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={`${typeColors[activity.type as keyof typeof typeColors]} border`}
                        >
                          {typeLabels[activity.type as keyof typeof typeLabels]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={`${statusColors[activity.status]} border`}
                        >
                          {statusLabels[activity.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {activity.deadline ? (
                          <div className="flex items-center text-sm">
                            <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                            {format(new Date(activity.deadline), "MMM dd, yyyy")}
                          </div>
                        ) : (
                          <span className="text-gray-400">No deadline</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {activity.grade !== null ? (
                          <div className="flex items-center">
                            <Star className="h-4 w-4 mr-1 text-yellow-500" />
                            <span className="font-medium">{activity.grade}/100</span>
                          </div>
                        ) : activity.isGradable ? (
                          <span className="text-gray-400">Not graded</span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <MessageSquare className="h-4 w-4 mr-2 text-gray-400" />
                          {activity.comments.length}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {format(new Date(activity.createdAt), "MMM dd, yyyy")}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem 
                              onClick={() => window.open(`/dashboard/activity/${activity.id}`, '_blank')}
                            >
                              <MessageSquare className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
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
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
