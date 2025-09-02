"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDistanceToNow } from "date-fns";
import { Search, User, GraduationCap, Users, BookOpen, Calendar } from "lucide-react";

interface UserWithProfile {
  id: string;
  email: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
  profile: {
    id: string;
    firstName: string;
    lastName: string;
    regNumber: string | null;
    department: string | null;
    phone: string | null;
    address: string | null;
  } | null;
  _count: {
    createdProjects: number;
    supervisedProjects: number;
    coSupervisedProjects: number;
    memberOf: number;
    createdActivities: number;
    comments: number;
  };
}

interface AdminUserProfilesClientProps {
  users: UserWithProfile[];
  currentUser: {
    id: string;
    email?: string | null;
    role: string;
  };
}

export function AdminUserProfilesClient({ users, currentUser }: AdminUserProfilesClientProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [activeTab, setActiveTab] = useState("all");

  const getUserDisplayName = (user: UserWithProfile) => {
    if (user.profile?.firstName && user.profile?.lastName) {
      return `${user.profile.firstName} ${user.profile.lastName}`;
    }
    return user.email;
  };

  const getUserInitials = (user: UserWithProfile) => {
    const displayName = getUserDisplayName(user);
    return displayName
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-red-100 text-red-800";
      case "TEACHER":
        return "bg-blue-100 text-blue-800";
      case "STUDENT":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch = 
      getUserDisplayName(user).toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.profile?.regNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.profile?.department?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === "ALL" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const studentUsers = filteredUsers.filter(user => user.role === "STUDENT");
  const teacherUsers = filteredUsers.filter(user => user.role === "TEACHER");
  const adminUsers = filteredUsers.filter(user => user.role === "ADMIN");

  const UserCard = ({ user }: { user: UserWithProfile }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="text-lg font-semibold">
                {getUserInitials(user)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold text-lg">{getUserDisplayName(user)}</h3>
              <p className="text-muted-foreground text-sm">{user.email}</p>
              {user.profile?.department && (
                <p className="text-muted-foreground text-sm">{user.profile.department}</p>
              )}
            </div>
          </div>
          <Badge className={getRoleColor(user.role)}>
            {user.role}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Profile Information */}
        <div className="space-y-2">
          {user.profile?.regNumber && (
            <div className="flex items-center text-sm">
              <GraduationCap className="h-4 w-4 mr-2 text-muted-foreground" />
              <span>Registration Number: {user.profile.regNumber}</span>
            </div>
          )}

          {user.profile?.phone && (
            <div className="flex items-center text-sm">
              <span>Phone: {user.profile.phone}</span>
            </div>
          )}
        </div>

        {/* Address/Bio */}
        {user.profile?.address && (
          <div>
            <p className="text-sm text-muted-foreground">{user.profile.address}</p>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-lg font-semibold">
              {user.role === "TEACHER" 
                ? user._count.supervisedProjects + user._count.coSupervisedProjects
                : user.role === "STUDENT"
                ? user._count.createdProjects + user._count.memberOf
                : user._count.createdProjects
              }
            </div>
            <div className="text-xs text-muted-foreground">
              {user.role === "TEACHER" ? "Supervised" : "Projects"}
            </div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold">{user._count.createdActivities}</div>
            <div className="text-xs text-muted-foreground">Activities</div>
          </div>
        </div>

        {/* Join Date */}
        <div className="text-xs text-muted-foreground text-center pt-2 border-t">
          Joined {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">User Profiles</h1>
          <p className="text-muted-foreground mt-1">
            Manage and view all user profiles in the system
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Students</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(u => u.role === "STUDENT").length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Teachers</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(u => u.role === "TEACHER").length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Admins</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(u => u.role === "ADMIN").length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Search & Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, registration number, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Roles</SelectItem>
                <SelectItem value="STUDENT">Students</SelectItem>
                <SelectItem value="TEACHER">Teachers</SelectItem>
                <SelectItem value="ADMIN">Admins</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Users ({filteredUsers.length})</TabsTrigger>
          <TabsTrigger value="students">Students ({studentUsers.length})</TabsTrigger>
          <TabsTrigger value="teachers">Teachers ({teacherUsers.length})</TabsTrigger>
          <TabsTrigger value="admins">Admins ({adminUsers.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {filteredUsers.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No users found matching your criteria.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUsers.map((user) => (
                <UserCard key={user.id} user={user} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="students" className="space-y-4">
          {studentUsers.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No students found matching your criteria.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {studentUsers.map((user) => (
                <UserCard key={user.id} user={user} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="teachers" className="space-y-4">
          {teacherUsers.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No teachers found matching your criteria.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {teacherUsers.map((user) => (
                <UserCard key={user.id} user={user} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="admins" className="space-y-4">
          {adminUsers.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No admins found matching your criteria.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {adminUsers.map((user) => (
                <UserCard key={user.id} user={user} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
