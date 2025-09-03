"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  User, 
  GraduationCap, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar,
  BookOpen,
  Award,
  Edit,
  Save,
  X,
  Globe,
  Linkedin,
  ExternalLink,
  Building,
  Users,
  Clock,
  FileText
} from "lucide-react";
import { toast } from "sonner";

interface StudentProfile {
  id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  regNumber?: string;
  studentId?: string;
  personalEmail?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  religion?: string;
  
  // Academic Information
  department?: string;
  faculty?: string;
  program?: string;
  major?: string;
  semester?: number;
  year?: number;
  cgpa?: number;
  batch?: string;
  section?: string;
  advisor?: string;
  
  // Address Information
  currentAddress?: string;
  permanentAddress?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  
  // Social Links
  linkedIn?: string;
  website?: string;
  
  // Status
  status?: string;
  joiningDate?: string;
}

interface StudentProfileFormProps {
  profile: StudentProfile;
  isEditing: boolean;
  onSave: (profile: StudentProfile) => void;
  onCancel: () => void;
  onEdit?: () => void;
}

export function StudentProfileForm({ profile, isEditing, onSave, onCancel, onEdit }: StudentProfileFormProps) {
  const [editedProfile, setEditedProfile] = useState<StudentProfile>(profile);

  const handleInputChange = (field: keyof StudentProfile, value: string | number) => {
    setEditedProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    onSave(editedProfile);
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={editedProfile.avatar} />
                <AvatarFallback className="text-lg">
                  {getInitials(editedProfile.firstName, editedProfile.lastName)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold">
                  {editedProfile.firstName} {editedProfile.lastName}
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline">
                    <GraduationCap className="h-3 w-3 mr-1" />
                    Student
                  </Badge>
                  <Badge variant={editedProfile.status === "ACTIVE" ? "default" : "secondary"}>
                    {editedProfile.status || "ACTIVE"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {editedProfile.regNumber && `Reg: ${editedProfile.regNumber}`}
                  {editedProfile.studentId && ` • ID: ${editedProfile.studentId}`}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={onCancel}>
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  <Button onClick={handleSave}>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={onEdit}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={editedProfile.firstName}
                  onChange={(e) => handleInputChange("firstName", e.target.value)}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={editedProfile.lastName}
                  onChange={(e) => handleInputChange("lastName", e.target.value)}
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="dateOfBirth">Date of Birth</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={editedProfile.dateOfBirth}
                  onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label htmlFor="gender">Gender</Label>
                <Select
                  value={editedProfile.gender}
                  onValueChange={(value) => handleInputChange("gender", value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nationality">Nationality</Label>
                <Input
                  id="nationality"
                  value={editedProfile.nationality}
                  onChange={(e) => handleInputChange("nationality", e.target.value)}
                  disabled={!isEditing}
                  placeholder="e.g. Pakistani"
                />
              </div>
              <div>
                <Label htmlFor="religion">Religion</Label>
                <Input
                  id="religion"
                  value={editedProfile.religion}
                  onChange={(e) => handleInputChange("religion", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Optional"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Academic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Academic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="department">Department</Label>
                <Select
                  value={editedProfile.department}
                  onValueChange={(value) => handleInputChange("department", value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Computer Science">Computer Science</SelectItem>
                    <SelectItem value="Software Engineering">Software Engineering</SelectItem>
                    <SelectItem value="Information Technology">Information Technology</SelectItem>
                    <SelectItem value="Electrical Engineering">Electrical Engineering</SelectItem>
                    <SelectItem value="Mechanical Engineering">Mechanical Engineering</SelectItem>
                    <SelectItem value="Business Administration">Business Administration</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="faculty">Faculty</Label>
                <Select
                  value={editedProfile.faculty}
                  onValueChange={(value) => handleInputChange("faculty", value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select faculty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Engineering">Engineering</SelectItem>
                    <SelectItem value="Computer Sciences">Computer Sciences</SelectItem>
                    <SelectItem value="Business">Business</SelectItem>
                    <SelectItem value="Sciences">Sciences</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="program">Program</Label>
                <Select
                  value={editedProfile.program}
                  onValueChange={(value) => handleInputChange("program", value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select program" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bachelor's">Bachelor's</SelectItem>
                    <SelectItem value="Master's">Master's</SelectItem>
                    <SelectItem value="PhD">PhD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="major">Major/Specialization</Label>
                <Input
                  id="major"
                  value={editedProfile.major}
                  onChange={(e) => handleInputChange("major", e.target.value)}
                  disabled={!isEditing}
                  placeholder="e.g. Artificial Intelligence"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="semester">Semester</Label>
                <Input
                  id="semester"
                  type="number"
                  value={editedProfile.semester}
                  onChange={(e) => handleInputChange("semester", parseInt(e.target.value))}
                  disabled={!isEditing}
                  min="1"
                  max="12"
                />
              </div>
              <div>
                <Label htmlFor="year">Academic Year</Label>
                <Input
                  id="year"
                  type="number"
                  value={editedProfile.year}
                  onChange={(e) => handleInputChange("year", parseInt(e.target.value))}
                  disabled={!isEditing}
                  min="2020"
                  max="2030"
                />
              </div>
              <div>
                <Label htmlFor="cgpa">CGPA</Label>
                <Input
                  id="cgpa"
                  type="number"
                  step="0.01"
                  value={editedProfile.cgpa}
                  onChange={(e) => handleInputChange("cgpa", parseFloat(e.target.value))}
                  disabled={!isEditing}
                  min="0"
                  max="4"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="batch">Batch</Label>
                <Input
                  id="batch"
                  value={editedProfile.batch}
                  onChange={(e) => handleInputChange("batch", e.target.value)}
                  disabled={!isEditing}
                  placeholder="e.g. 2020-2024"
                />
              </div>
              <div>
                <Label htmlFor="section">Section</Label>
                <Input
                  id="section"
                  value={editedProfile.section}
                  onChange={(e) => handleInputChange("section", e.target.value)}
                  disabled={!isEditing}
                  placeholder="e.g. A, B, C"
                />
              </div>
              <div>
                <Label htmlFor="advisor">Academic Advisor</Label>
                <Input
                  id="advisor"
                  value={editedProfile.advisor}
                  onChange={(e) => handleInputChange("advisor", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Advisor name"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="personalEmail">Personal Email</Label>
                <Input
                  id="personalEmail"
                  type="email"
                  value={editedProfile.personalEmail}
                  onChange={(e) => handleInputChange("personalEmail", e.target.value)}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={editedProfile.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="currentAddress">Current Address</Label>
              <Textarea
                id="currentAddress"
                value={editedProfile.currentAddress}
                onChange={(e) => handleInputChange("currentAddress", e.target.value)}
                disabled={!isEditing}
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="permanentAddress">Permanent Address</Label>
              <Textarea
                id="permanentAddress"
                value={editedProfile.permanentAddress}
                onChange={(e) => handleInputChange("permanentAddress", e.target.value)}
                disabled={!isEditing}
                rows={2}
              />
            </div>

            <Separator />
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="emergencyContact">Emergency Contact</Label>
                <Input
                  id="emergencyContact"
                  value={editedProfile.emergencyContact}
                  onChange={(e) => handleInputChange("emergencyContact", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Contact person name"
                />
              </div>
              <div>
                <Label htmlFor="emergencyPhone">Emergency Phone</Label>
                <Input
                  id="emergencyPhone"
                  value={editedProfile.emergencyPhone}
                  onChange={(e) => handleInputChange("emergencyPhone", e.target.value)}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Social Links & Additional Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Social Links & Additional Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="linkedIn">LinkedIn Profile</Label>
              <Input
                id="linkedIn"
                value={editedProfile.linkedIn}
                onChange={(e) => handleInputChange("linkedIn", e.target.value)}
                disabled={!isEditing}
                placeholder="https://linkedin.com/in/username"
              />
            </div>

            <div>
              <Label htmlFor="website">Personal Website</Label>
              <Input
                id="website"
                value={editedProfile.website}
                onChange={(e) => handleInputChange("website", e.target.value)}
                disabled={!isEditing}
                placeholder="https://yourwebsite.com"
              />
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Profile Statistics</Label>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Joining Date:</span>
                  <span>{editedProfile.joiningDate ? new Date(editedProfile.joiningDate).toLocaleDateString() : "Not set"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Profile Status:</span>
                  <Badge variant={editedProfile.status === "ACTIVE" ? "default" : "secondary"}>
                    {editedProfile.status || "ACTIVE"}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
