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
import { PlusIcon, MoreHorizontal, Edit, Trash2, Clock, User, MessageSquare, Filter, FileText, Calendar, Star, CheckCircle, AlertCircle } from "lucide-react";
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
  type: "PROGRESS_UPDATE" | "GRADED_ASSIGNMENT";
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

interface TeacherActivitiesPageClientProps {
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

export function TeacherActivitiesPageClient({ project, activities, currentUser }: TeacherActivitiesPageClientProps) {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [isGradingDialogOpen, setIsGradingDialogOpen] = useState(false);
  const [grade, setGrade] = useState<string>("");
  const [feedback, setFeedback] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const filteredActivities = activities.filter(activity => {
    if (statusFilter === "ALL") return true;
    return activity.status === statusFilter;
  });

  const getCreatorName = (creator: Activity["creator"]) => {
    if (!creator.profile) return "Unknown User";
    return `${creator.profile.firstName} ${creator.profile.lastName}`;
  };

  const handleGradeActivity = async () => {
    if (!selectedActivity) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`/api/activities/${selectedActivity.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          grade: grade ? parseFloat(grade) : null,
          feedback: feedback || null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to grade activity");
      }

      toast.success("Activity graded successfully");
      setIsGradingDialogOpen(false);
      setSelectedActivity(null);
      setGrade("");
      setFeedback("");
      
      // Refresh page to show updated data
      window.location.reload();
    } catch (error) {
      console.error("Error grading activity:", error);
      toast.error("Failed to grade activity");
    } finally {
      setIsLoading(false);
    }
  };

  const openGradingDialog = (activity: Activity) => {
    setSelectedActivity(activity);
    setGrade(activity.grade?.toString() || "");
    setFeedback(activity.feedback || "");
    setIsGradingDialogOpen(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle className="h-4 w-4" />;
      case "IN_PROGRESS":
        return <Clock className="h-4 w-4" />;
      case "BLOCKED":
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{project.title} - Activities</h1>
                <p className="text-gray-600 mt-1">Monitor and grade student activities</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-500">Total Activities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activities.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-500">Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {activities.filter(a => a.status === "COMPLETED").length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-500">In Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {activities.filter(a => a.status === "IN_PROGRESS").length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-500">Graded</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {activities.filter(a => a.grade !== null).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Activities Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Project Activities</CardTitle>
                <CardDescription>Monitor student progress and provide grades and feedback</CardDescription>
              </div>
              <div className="flex items-center space-x-2">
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
                  {statusFilter === "ALL" 
                    ? "No activities have been created for this project yet."
                    : `No activities with ${statusFilter.toLowerCase()} status.`
                  }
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
                            <Link 
                              href={`/dashboard/activity/${activity.id}`}
                              className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                            >
                              {activity.title}
                            </Link>
                            <div className="text-sm text-gray-500 truncate max-w-xs">
                              {activity.description}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <User className="h-4 w-4 mr-2 text-gray-400" />
                            {getCreatorName(activity.creator)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={activity.isGradable 
                              ? "bg-purple-100 text-purple-800 border-purple-200" 
                              : "bg-gray-100 text-gray-800 border-gray-200"
                            }
                          >
                            {activity.type === "GRADED_ASSIGNMENT" ? "Graded Assignment" : "Progress Update"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={`${statusColors[activity.status]} border`}
                          >
                            <div className="flex items-center">
                              {getStatusIcon(activity.status)}
                              <span className="ml-1">{statusLabels[activity.status]}</span>
                            </div>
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
                          ) : (
                            <span className="text-gray-400">Not graded</span>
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
                              {activity.isGradable && (
                                <>
                                  <DropdownMenuItem onClick={() => openGradingDialog(activity)}>
                                    <Star className="mr-2 h-4 w-4" />
                                    Grade Activity
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                </>
                              )}
                              <DropdownMenuItem onClick={() => setSelectedActivity(activity)}>
                                <MessageSquare className="mr-2 h-4 w-4" />
                                View Comments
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

        {/* Comments Section */}
        {selectedActivity && !isGradingDialogOpen && (
          <div className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Comments for "{selectedActivity.title}"</CardTitle>
                <CardDescription>View and add comments to this activity</CardDescription>
              </CardHeader>
              <CardContent>
                <CommentSection
                  activityId={selectedActivity.id}
                  comments={selectedActivity.comments}
                  userRole={currentUser.role}
                  userId={currentUser.id}
                />
              </CardContent>
            </Card>
          </div>
        )}

        {/* Grading Dialog */}
        <Dialog open={isGradingDialogOpen} onOpenChange={setIsGradingDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Grade Activity</DialogTitle>
              <DialogDescription>
                Provide a grade and feedback for "{selectedActivity?.title}"
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="grade">Grade (0-100)</Label>
                <Input
                  id="grade"
                  type="number"
                  min="0"
                  max="100"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder="Enter grade..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="feedback">Feedback</Label>
                <Textarea
                  id="feedback"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Provide feedback on this activity..."
                  rows={4}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => setIsGradingDialogOpen(false)}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleGradeActivity}
                  disabled={isLoading}
                >
                  {isLoading ? "Saving..." : "Save Grade"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
