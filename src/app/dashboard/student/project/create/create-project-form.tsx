"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createProject } from "@/lib/actions/project";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UploadDropzone } from "@/lib/uploadthing";
import { ArrowLeft } from "lucide-react";

interface Teacher {
  id: string;
  email: string;
  profile: {
    firstName: string;
    lastName: string;
    department: string | null;
  } | null;
  _count: {
    supervisedProjects: number;
    coSupervisedProjects: number;
  };
}

interface CreateProjectFormProps {
  teachers: Teacher[];
}

export default function CreateProjectForm({ teachers }: CreateProjectFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string>("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    supervisorId: "",
    coSupervisorId: "",
  });
  const [error, setError] = useState<string>("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const formDataObj = new FormData();
      formDataObj.append("title", formData.title);
      formDataObj.append("description", formData.description);
      formDataObj.append("supervisorId", formData.supervisorId);
      if (formData.coSupervisorId) {
        formDataObj.append("coSupervisorId", formData.coSupervisorId);
      }
      if (uploadedImage) {
        formDataObj.append("image", uploadedImage);
      }

      const result = await createProject(formDataObj);
      if (result.success && result.projectId) {
        router.push(`/dashboard/student/project/${result.projectId}`);
      } else {
        router.push("/dashboard/student");
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to create project");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/student">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Dashboard
                </Link>
              </Button>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mt-4">Create New Project</h1>
            <p className="text-gray-600">Fill in the details to create your Final Year Project</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Project Information</CardTitle>
            <CardDescription>
              Provide the basic information about your Final Year Project
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                  {error}
                </div>
              )}

              {/* Project Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Project Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  placeholder="Enter your project title"
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Project Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Project Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleInputChange("description", e.target.value)}
                  placeholder="Describe your project goals, methodology, and expected outcomes..."
                  rows={6}
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Project Image Upload */}
              <div className="space-y-2">
                <Label>Project Image (Optional)</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                  {uploadedImage ? (
                    <div className="text-center">
                      <img 
                        src={uploadedImage} 
                        alt="Project" 
                        className="mx-auto max-w-xs rounded-lg shadow-md"
                      />
                      <p className="mt-2 text-sm text-gray-600">Image uploaded successfully</p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setUploadedImage("")}
                        className="mt-2"
                      >
                        Remove Image
                      </Button>
                    </div>
                  ) : (
                    <UploadDropzone
                      endpoint="projectImage"
                      onClientUploadComplete={(res) => {
                        if (res?.[0]?.url) {
                          setUploadedImage(res[0].url);
                        }
                      }}
                      onUploadError={(error: Error) => {
                        setError(`Upload failed: ${error.message}`);
                      }}
                    />
                  )}
                </div>
              </div>

              {/* Supervisor Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="supervisor">Supervisor *</Label>
                  <Select
                    value={formData.supervisorId}
                    onValueChange={(value: string) => handleInputChange("supervisorId", value)}
                    disabled={isLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a supervisor" />
                    </SelectTrigger>
                    <SelectContent>
                      {teachers.map((teacher) => (
                        <SelectItem key={teacher.id} value={teacher.id}>
                          <div>
                            <div className="font-medium">
                              {teacher.profile?.firstName} {teacher.profile?.lastName}
                            </div>
                            <div className="text-sm text-gray-500">
                              {teacher.profile?.department} • 
                              Supervising: {teacher._count.supervisedProjects + teacher._count.coSupervisedProjects}/5
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="coSupervisor">Co-Supervisor (Optional)</Label>
                  <Select
                    value={formData.coSupervisorId}
                    onValueChange={(value: string) => handleInputChange("coSupervisorId", value)}
                    disabled={isLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a co-supervisor" />
                    </SelectTrigger>
                    <SelectContent>
                      {teachers
                        .filter(teacher => teacher.id !== formData.supervisorId)
                        .map((teacher) => (
                          <SelectItem key={teacher.id} value={teacher.id}>
                            <div>
                              <div className="font-medium">
                                {teacher.profile?.firstName} {teacher.profile?.lastName}
                              </div>
                              <div className="text-sm text-gray-500">
                                {teacher.profile?.department} • 
                                Supervising: {teacher._count.supervisedProjects + teacher._count.coSupervisedProjects}/5
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end space-x-4 pt-6">
                <Button type="button" variant="outline" asChild disabled={isLoading}>
                  <Link href="/dashboard/student">Cancel</Link>
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Creating Project..." : "Create Project"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
