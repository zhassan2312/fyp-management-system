"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mail, Clock, User, Users, CheckCircle, XCircle, AlertCircle, Calendar } from "lucide-react";
import { acceptInvitation, rejectInvitation } from "@/lib/actions/teacher";

interface Invitation {
  id: string;
  role: string;
  message: string | null;
  createdAt: Date;
  project: {
    id: string;
    title: string;
    description: string;
    creator: {
      id: string;
      profile: {
        firstName: string;
        lastName: string;
      } | null;
    };
    members: Array<{
      id: string;
      profile: {
        firstName: string;
        lastName: string;
      } | null;
    }>;
  };
  sender: {
    id: string;
    profile: {
      firstName: string;
      lastName: string;
    } | null;
  };
}

interface InvitationsManagementProps {
  invitations: Invitation[];
}

export function InvitationsManagement({ invitations }: InvitationsManagementProps) {
  const [selectedInvite, setSelectedInvite] = useState<Invitation | null>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleAccept = async (inviteId: string) => {
    setLoading(inviteId);
    setError("");
    
    try {
      await acceptInvitation(inviteId);
      setSuccess("Invitation accepted successfully!");
      setTimeout(() => window.location.reload(), 1000);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(null);
    }
  };

  const handleReject = async () => {
    if (!selectedInvite) return;
    
    setLoading(selectedInvite.id);
    setError("");
    
    try {
      await rejectInvitation(selectedInvite.id, rejectReason.trim() || undefined);
      setSuccess("Invitation rejected successfully!");
      setShowRejectDialog(false);
      setSelectedInvite(null);
      setRejectReason("");
      setTimeout(() => window.location.reload(), 1000);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(null);
    }
  };

  const openRejectDialog = (invitation: Invitation) => {
    setSelectedInvite(invitation);
    setShowRejectDialog(true);
  };

  const formatRole = (role: string) => {
    return role.split("_").map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(" ");
  };

  const getMemberNames = (members: Invitation["project"]["members"]) => {
    return members.map(member => 
      member.profile ? `${member.profile.firstName} ${member.profile.lastName}` : "Unknown"
    ).join(", ");
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Mail className="h-5 w-5" />
            <span>Pending Invitations</span>
          </CardTitle>
          <CardDescription>
            Review invitations to supervise or co-supervise projects
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Success/Error Messages */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}
          
          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-green-700 text-sm">{success}</span>
            </div>
          )}

          {invitations.length === 0 ? (
            <div className="text-center py-8">
              <Mail className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No pending invitations</h3>
              <p className="mt-1 text-sm text-gray-500">
                You'll see supervision invitations here when students invite you.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {invitations.map((invitation) => (
                <div key={invitation.id} className="border rounded-lg p-6 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="text-lg font-medium text-gray-900">
                          {invitation.project.title}
                        </h3>
                        <Badge variant="outline">
                          {formatRole(invitation.role)}
                        </Badge>
                      </div>
                      
                      <p className="text-gray-600 mb-3 line-clamp-2">
                        {invitation.project.description}
                      </p>
                      
                      <div className="space-y-2 text-sm text-gray-500">
                        <div className="flex items-center space-x-2">
                          <User className="h-4 w-4" />
                          <span>
                            Created by: {invitation.project.creator.profile 
                              ? `${invitation.project.creator.profile.firstName} ${invitation.project.creator.profile.lastName}`
                              : "Unknown"
                            }
                          </span>
                        </div>
                        
                        {invitation.project.members.length > 0 && (
                          <div className="flex items-center space-x-2">
                            <Users className="h-4 w-4" />
                            <span>Team members: {getMemberNames(invitation.project.members)}</span>
                          </div>
                        )}
                        
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4" />
                          <span>Invited: {new Date(invitation.createdAt).toLocaleDateString()}</span>
                        </div>
                        
                        {invitation.message && (
                          <div className="mt-2 p-2 bg-blue-50 rounded border-l-4 border-blue-200">
                            <p className="text-blue-800 text-xs italic">
                              Message: "{invitation.message}"
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-2 ml-4">
                      <Button
                        onClick={() => handleAccept(invitation.id)}
                        disabled={loading === invitation.id}
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {loading === invitation.id ? (
                          <Clock className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle className="h-4 w-4" />
                        )}
                        Accept
                      </Button>
                      
                      <Button
                        onClick={() => openRejectDialog(invitation)}
                        disabled={loading === invitation.id}
                        variant="outline"
                        size="sm"
                        className="border-red-300 text-red-600 hover:bg-red-50"
                      >
                        <XCircle className="h-4 w-4" />
                        Decline
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Decline Invitation</DialogTitle>
            <DialogDescription>
              Are you sure you want to decline this invitation? You can optionally provide a reason.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reason">Reason (Optional)</Label>
              <Textarea
                id="reason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Let the student know why you're declining..."
                className="resize-none"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleReject}
              disabled={loading === selectedInvite?.id}
              className="bg-red-600 hover:bg-red-700"
            >
              {loading === selectedInvite?.id && (
                <Clock className="h-4 w-4 animate-spin mr-2" />
              )}
              Decline Invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
