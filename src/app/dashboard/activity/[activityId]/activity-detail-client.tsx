"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { 
  ArrowLeft, 
  Calendar, 
  User, 
  Clock, 
  FileText, 
  MessageSquare, 
  Send, 
  Edit, 
  Trash2, 
  MoreHorizontal,
  Star,
  Download
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { usePusher } from "@/hooks/use-pusher";

interface Profile {
  firstName: string;
  lastName: string;
}

interface User {
  id: string;
  email: string;
  profile: Profile | null;
}

interface Comment {
  id: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  author: User;
}

interface Activity {
  id: string;
  title: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED";
  type: "PROGRESS_UPDATE" | "GRADED_ASSIGNMENT";
  isGradable: boolean;
  deadline: Date | null;
  attachments: string[];
  grade: number | null;
  feedback: string | null;
  createdAt: Date;
  creator: User;
  project: {
    id: string;
    title: string;
    creator: User;
    supervisor: User | null;
    coSupervisor: User | null;
    members: User[];
  };
  comments: Comment[];
}

interface CurrentUser {
  id: string;
  role: "STUDENT" | "TEACHER" | "ADMIN";
  email: string;
}

interface ActivityDetailClientProps {
  activity: Activity;
  currentUser: CurrentUser;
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

export function ActivityDetailClient({ activity: initialActivity, currentUser }: ActivityDetailClientProps) {
  const router = useRouter();
  const [activity, setActivity] = useState(initialActivity);
  const [comments, setComments] = useState(initialActivity.comments);
  const [newComment, setNewComment] = useState("");
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pusher for real-time updates
  const { pusher, isConnected } = usePusher();

  useEffect(() => {
    if (isConnected && pusher) {
      const channelName = `activity-${activity.id}`;
      const channel = pusher.subscribe(channelName);

      const handleCommentAdded = (data: Comment) => {
        setComments(prev => [...prev, data]);
        toast.success("New comment added");
      };

      const handleCommentUpdated = (data: Comment) => {
        setComments(prev => prev.map(comment => 
          comment.id === data.id ? data : comment
        ));
      };

      const handleCommentDeleted = (data: { commentId: string }) => {
        setComments(prev => prev.filter(comment => comment.id !== data.commentId));
      };

      channel.bind("comment-added", handleCommentAdded);
      channel.bind("comment-updated", handleCommentUpdated);
      channel.bind("comment-deleted", handleCommentDeleted);

      return () => {
        channel.unbind("comment-added", handleCommentAdded);
        channel.unbind("comment-updated", handleCommentUpdated);
        channel.unbind("comment-deleted", handleCommentDeleted);
        pusher.unsubscribe(channelName);
      };
    }
  }, [isConnected, pusher, activity.id]);

  const getUserDisplayName = (user: User) => {
    if (user.profile) {
      return `${user.profile.firstName} ${user.profile.lastName}`;
    }
    return user.email;
  };

  const getUserInitials = (user: User) => {
    if (user.profile) {
      return `${user.profile.firstName[0]}${user.profile.lastName[0]}`.toUpperCase();
    }
    return user.email?.[0]?.toUpperCase() || "U";
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/activities/${activity.id}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: newComment.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add comment");
      }

      const comment = await response.json();
      
      // Optimistic update if Pusher is not connected
      if (!isConnected) {
        setComments(prev => [...prev, comment]);
      }
      
      setNewComment("");
      toast.success("Comment added successfully");
    } catch (error) {
      console.error("Error adding comment:", error);
      toast.error("Failed to add comment");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditComment = async (commentId: string) => {
    if (!editContent.trim()) return;

    try {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: editContent.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to edit comment");
      }

      const updatedComment = await response.json();
      
      // Optimistic update if Pusher is not connected
      if (!isConnected) {
        setComments(prev => prev.map(comment => 
          comment.id === commentId ? updatedComment : comment
        ));
      }
      
      setEditingComment(null);
      setEditContent("");
      toast.success("Comment updated successfully");
    } catch (error) {
      console.error("Error editing comment:", error);
      toast.error("Failed to edit comment");
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    try {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete comment");
      }

      // Optimistic update if Pusher is not connected
      if (!isConnected) {
        setComments(prev => prev.filter(comment => comment.id !== commentId));
      }
      
      toast.success("Comment deleted successfully");
    } catch (error) {
      console.error("Error deleting comment:", error);
      toast.error("Failed to delete comment");
    }
  };

  const startEditing = (comment: Comment) => {
    setEditingComment(comment.id);
    setEditContent(comment.content);
  };

  const cancelEditing = () => {
    setEditingComment(null);
    setEditContent("");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mt-4">{activity.title}</h1>
            <p className="text-gray-600">
              in <Link href={`/dashboard/project/${activity.project.id}`} className="text-blue-600 hover:underline">
                {activity.project.title}
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Activity Details */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Activity Details</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Badge 
                      variant="outline" 
                      className={`${typeColors[activity.type]} border`}
                    >
                      {typeLabels[activity.type]}
                    </Badge>
                    <Badge 
                      variant="outline" 
                      className={`${statusColors[activity.status]} border`}
                    >
                      {statusLabels[activity.status]}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{activity.description}</p>
                </div>

                {activity.attachments.length > 0 && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Attachments</h3>
                    <div className="space-y-2">
                      {activity.attachments.map((attachment, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <FileText className="h-4 w-4 text-gray-400" />
                          <a 
                            href={attachment} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            Attachment {index + 1}
                          </a>
                          <Button variant="ghost" size="sm" asChild>
                            <a href={attachment} download>
                              <Download className="h-4 w-4" />
                            </a>
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activity.grade !== null && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Grade</h3>
                    <div className="flex items-center space-x-2">
                      <Star className="h-5 w-5 text-yellow-500" />
                      <span className="text-lg font-semibold">{activity.grade}/100</span>
                    </div>
                  </div>
                )}

                {activity.feedback && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Feedback</h3>
                    <p className="text-gray-700 whitespace-pre-wrap bg-gray-50 p-3 rounded-md">
                      {activity.feedback}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Comments Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageSquare className="h-5 w-5 mr-2" />
                  Comments ({comments.length})
                </CardTitle>
                <CardDescription>
                  Discuss this activity with your team members and supervisors
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Comments List */}
                <div className="space-y-4">
                  {comments.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No comments yet</h3>
                      <p className="text-gray-500">Be the first to comment on this activity</p>
                    </div>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment.id} className="flex space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getUserInitials(comment.author)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-sm font-medium text-gray-900">
                                {getUserDisplayName(comment.author)}
                              </p>
                              {comment.author.id === currentUser.id && (
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                      <MoreHorizontal className="h-3 w-3" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => startEditing(comment)}>
                                      <Edit className="mr-2 h-3 w-3" />
                                      Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                      onClick={() => handleDeleteComment(comment.id)}
                                      className="text-red-600"
                                    >
                                      <Trash2 className="mr-2 h-3 w-3" />
                                      Delete
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              )}
                            </div>
                            {editingComment === comment.id ? (
                              <div className="space-y-2">
                                <Textarea
                                  value={editContent}
                                  onChange={(e) => setEditContent(e.target.value)}
                                  placeholder="Edit your comment..."
                                  rows={3}
                                />
                                <div className="flex space-x-2">
                                  <Button 
                                    size="sm" 
                                    onClick={() => handleEditComment(comment.id)}
                                  >
                                    Save
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={cancelEditing}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                                {comment.content}
                              </p>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {format(new Date(comment.createdAt), "MMM dd, yyyy 'at' h:mm a")}
                            {comment.updatedAt > comment.createdAt && " (edited)"}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Comment Form */}
                <div className="border-t pt-4">
                  <div className="flex space-x-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {currentUser.email?.[0]?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <Textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Add a comment..."
                        rows={3}
                      />
                      <Button 
                        onClick={handleAddComment}
                        disabled={!newComment.trim() || isSubmitting}
                        className="w-full sm:w-auto"
                      >
                        <Send className="h-4 w-4 mr-2" />
                        {isSubmitting ? "Adding..." : "Add Comment"}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Activity Info */}
            <Card>
              <CardHeader>
                <CardTitle>Activity Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium">Created by</p>
                    <p className="text-sm text-gray-600">
                      {getUserDisplayName(activity.creator)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium">Created</p>
                    <p className="text-sm text-gray-600">
                      {format(new Date(activity.createdAt), "MMM dd, yyyy")}
                    </p>
                  </div>
                </div>

                {activity.deadline && (
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium">Deadline</p>
                      <p className="text-sm text-gray-600">
                        {format(new Date(activity.deadline), "MMM dd, yyyy")}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Project Team */}
            <Card>
              <CardHeader>
                <CardTitle>Project Team</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs">
                      {getUserInitials(activity.project.creator)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">
                      {getUserDisplayName(activity.project.creator)}
                    </p>
                    <p className="text-xs text-gray-500">Project Creator</p>
                  </div>
                </div>

                {activity.project.supervisor && (
                  <div className="flex items-center space-x-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {getUserInitials(activity.project.supervisor)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">
                        {getUserDisplayName(activity.project.supervisor)}
                      </p>
                      <p className="text-xs text-gray-500">Supervisor</p>
                    </div>
                  </div>
                )}

                {activity.project.coSupervisor && (
                  <div className="flex items-center space-x-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {getUserInitials(activity.project.coSupervisor)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">
                        {getUserDisplayName(activity.project.coSupervisor)}
                      </p>
                      <p className="text-xs text-gray-500">Co-Supervisor</p>
                    </div>
                  </div>
                )}

                {activity.project.members.map((member) => (
                  <div key={member.id} className="flex items-center space-x-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {getUserInitials(member)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">
                        {getUserDisplayName(member)}
                      </p>
                      <p className="text-xs text-gray-500">Team Member</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
