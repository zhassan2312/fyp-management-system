"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, MoreHorizontal, FolderOpen, Trash2, Star, CheckCircle, XCircle, AlertCircle, Eye } from "lucide-react";
import { updateProjectGrades, deleteProject, updateProjectStatus } from "@/lib/actions/admin";
import Link from "next/link";

interface Project {
  id: string;
  title: string;
  description: string | null;
  status: string;
  submissionDate: Date | null;
  gradeA?: number | null;
  gradeB?: number | null;
  finalGrade?: number | null;
  student: {
    id: string;
    name: string | null;
    email: string;
    profile?: {
      studentId?: string | null;
    } | null;
  };
  supervisor?: {
    id: string;
    name: string | null;
    email: string;
  } | null;
  teamMembers: Array<{
    id: string;
    name: string | null;
    profile?: {
      studentId?: string | null;
    } | null;
  }>;
  createdAt: Date;
}

interface ProjectManagementProps {
  projects: Project[];
  currentUser: {
    id: string;
    role: string;
    isSuperAdmin?: boolean;
  };
}

export function ProjectManagement({ projects, currentUser }: ProjectManagementProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [gradeDialog, setGradeDialog] = useState(false);
  const [titleDefenseGrade, setTitleDefenseGrade] = useState("");
  const [midDefenseGrade, setMidDefenseGrade] = useState("");
  const [finalDefenseGrade, setFinalDefenseGrade] = useState("");
  const [practicalGrade, setPracticalGrade] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const filteredProjects = projects.filter(project => {
    const matchesSearch = 
      project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.supervisor?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.student.profile?.studentId?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || project.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleGradeSubmit = async () => {
    if (!selectedProject) return;

    try {
      setError("");
      const grades: any = {};
      
      if (titleDefenseGrade) grades.titleDefenseGrade = parseFloat(titleDefenseGrade);
      if (midDefenseGrade) grades.midDefenseGrade = parseFloat(midDefenseGrade);
      if (finalDefenseGrade) grades.finalDefenseGrade = parseFloat(finalDefenseGrade);
      if (practicalGrade) grades.practicalGrade = parseFloat(practicalGrade);

      await updateProjectGrades(selectedProject.id, grades);
      setSuccess("Grades updated successfully");
      setGradeDialog(false);
      setSelectedProject(null);
      setTitleDefenseGrade("");
      setMidDefenseGrade("");
      setFinalDefenseGrade("");
      setPracticalGrade("");
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      setError("Failed to update grades");
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm("Are you sure you want to delete this project? This action cannot be undone.")) {
      return;
    }

    try {
      setError("");
      await deleteProject(projectId);
      setSuccess("Project deleted successfully");
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      setError("Failed to delete project");
    }
  };

  const handleStatusUpdate = async (projectId: string, newStatus: string) => {
    try {
      setError("");
      await updateProjectStatus(projectId, newStatus);
      setSuccess("Project status updated successfully");
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      setError("Failed to update project status");
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "COMPLETED": return "bg-green-100 text-green-800";
      case "IN_PROGRESS": return "bg-blue-100 text-blue-800";
      case "PENDING_SUPERVISOR_APPROVAL": return "bg-yellow-100 text-yellow-800";
      case "PENDING_ADMIN_APPROVAL": return "bg-orange-100 text-orange-800";
      case "REJECTED": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatStatus = (status: string) => {
    return status.split("_").map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(" ");
  };

  const openGradeDialog = (project: Project) => {
    setSelectedProject(project);
    setTitleDefenseGrade("");
    setMidDefenseGrade("");
    setFinalDefenseGrade("");
    setPracticalGrade("");
    setGradeDialog(true);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FolderOpen className="h-5 w-5" />
            <span>Project Management</span>
          </CardTitle>
          <CardDescription>
            Oversee all Final Year Projects, grades, and approvals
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

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search projects by title, student, or supervisor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="PENDING_ADMIN_APPROVAL">Pending Admin Approval</SelectItem>
                <SelectItem value="PENDING_SUPERVISOR_APPROVAL">Pending Supervisor</SelectItem>
                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Projects Table */}
          <div className="rounded-md border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Project
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student(s)
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Supervisor
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Grades
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredProjects.map((project) => (
                    <tr key={project.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="max-w-xs">
                          <div className="text-sm font-medium text-gray-900 truncate">
                            {project.title}
                          </div>
                          {project.description && (
                            <div className="text-sm text-gray-500 truncate">
                              {project.description}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {project.student.name || "No name"}
                          {project.student.profile?.studentId && (
                            <div className="text-xs text-gray-500">
                              ID: {project.student.profile.studentId}
                            </div>
                          )}
                          {project.teamMembers.length > 0 && (
                            <div className="text-xs text-gray-500 mt-1">
                              +{project.teamMembers.length} team member(s)
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {project.supervisor?.name || "Not assigned"}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <Badge className={getStatusBadgeColor(project.status)}>
                          {formatStatus(project.status)}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {project.finalGrade ? (
                            <span className="font-medium">{project.finalGrade}%</span>
                          ) : project.gradeA || project.gradeB ? (
                            <div>
                              {project.gradeA && <div>A: {project.gradeA}%</div>}
                              {project.gradeB && <div>B: {project.gradeB}%</div>}
                            </div>
                          ) : (
                            <span className="text-gray-400">Not graded</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(project.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/dashboard/admin/project/${project.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => openGradeDialog(project)}
                            >
                              <Star className="mr-2 h-4 w-4" />
                              Grade Project
                            </DropdownMenuItem>
                            
                            {project.status === "PENDING_ADMIN_APPROVAL" && (
                              <>
                                <DropdownMenuItem
                                  onClick={() => handleStatusUpdate(project.id, "APPROVED")}
                                >
                                  <CheckCircle className="mr-2 h-4 w-4" />
                                  Approve
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleStatusUpdate(project.id, "REJECTED")}
                                >
                                  <XCircle className="mr-2 h-4 w-4" />
                                  Reject
                                </DropdownMenuItem>
                              </>
                            )}
                            
                            <DropdownMenuItem
                              onClick={() => handleDeleteProject(project.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {filteredProjects.length === 0 && (
            <div className="text-center py-8">
              <FolderOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No projects found</h3>
              <p className="mt-1 text-sm text-gray-500">
                Try adjusting your search or filter criteria.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Grade Dialog */}
      <Dialog open={gradeDialog} onOpenChange={setGradeDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Grade Project</DialogTitle>
            <DialogDescription>
              Enter grades for {selectedProject?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="titleDefenseGrade" className="text-right">
                Title Defense
              </Label>
              <Input
                id="titleDefenseGrade"
                type="number"
                min="0"
                max="100"
                value={titleDefenseGrade}
                onChange={(e) => setTitleDefenseGrade(e.target.value)}
                className="col-span-3"
                placeholder="0-100"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="midDefenseGrade" className="text-right">
                Mid Defense
              </Label>
              <Input
                id="midDefenseGrade"
                type="number"
                min="0"
                max="100"
                value={midDefenseGrade}
                onChange={(e) => setMidDefenseGrade(e.target.value)}
                className="col-span-3"
                placeholder="0-100"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="finalDefenseGrade" className="text-right">
                Final Defense
              </Label>
              <Input
                id="finalDefenseGrade"
                type="number"
                min="0"
                max="100"
                value={finalDefenseGrade}
                onChange={(e) => setFinalDefenseGrade(e.target.value)}
                className="col-span-3"
                placeholder="0-100"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="practicalGrade" className="text-right">
                Practical
              </Label>
              <Input
                id="practicalGrade"
                type="number"
                min="0"
                max="100"
                value={practicalGrade}
                onChange={(e) => setPracticalGrade(e.target.value)}
                className="col-span-3"
                placeholder="0-100"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGradeDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleGradeSubmit}>
              Save Grades
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
