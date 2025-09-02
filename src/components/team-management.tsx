"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { User, UserPlus, UserMinus, Mail, Crown } from "lucide-react";
import { inviteStudentToTeam, removeTeamMember } from "@/lib/actions/team";

interface TeamMember {
  id: string;
  email: string;
  profile: {
    firstName: string;
    lastName: string;
    regNumber?: string | null;
  } | null;
}

interface TeamManagementProps {
  projectId: string;
  projectTitle: string;
  members: TeamMember[];
  creatorId: string;
  currentUserId: string;
  isCreator: boolean;
}

export function TeamManagement({ 
  projectId, 
  projectTitle, 
  members, 
  creatorId, 
  currentUserId, 
  isCreator 
}: TeamManagementProps) {
  const [inviteEmail, setInviteEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsInviting(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("email", inviteEmail);
      formData.append("projectId", projectId);

      await inviteStudentToTeam(formData);
      setSuccess("Invitation sent successfully!");
      setInviteEmail("");
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to send invitation");
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm("Are you sure you want to remove this team member?")) {
      return;
    }

    try {
      await removeTeamMember(projectId, memberId);
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to remove team member");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <User className="h-5 w-5" />
          <span>Team Management</span>
        </CardTitle>
        <CardDescription>
          Manage your project team members and send invitations
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Team Members */}
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3">Current Team Members</h4>
          <div className="space-y-3">
            {members.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {member.profile?.firstName} {member.profile?.lastName}
                    </p>
                    <p className="text-xs text-gray-500">{member.email}</p>
                    {member.profile?.regNumber && (
                      <p className="text-xs text-gray-400">{member.profile.regNumber}</p>
                    )}
                  </div>
                  {member.id === creatorId && (
                    <Badge variant="outline" className="ml-2">
                      <Crown className="h-3 w-3 mr-1" />
                      Creator
                    </Badge>
                  )}
                </div>
                {isCreator && member.id !== creatorId && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveMember(member.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <UserMinus className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Invite New Member (only for creator) */}
        {isCreator && (
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Invite Team Member</h4>
            <form onSubmit={handleInvite} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                  {error}
                </div>
              )}
              {success && (
                <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md text-sm">
                  {success}
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="invite-email">Student Email</Label>
                <div className="flex space-x-2">
                  <div className="flex-1 relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="invite-email"
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="Enter student email address"
                      className="pl-10"
                      required
                      disabled={isInviting}
                    />
                  </div>
                  <Button type="submit" disabled={isInviting || !inviteEmail.trim()}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    {isInviting ? "Sending..." : "Invite"}
                  </Button>
                </div>
              </div>
            </form>
            
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>Note:</strong> Only active students can be invited. The invited student will receive a notification and can accept or decline the invitation.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
