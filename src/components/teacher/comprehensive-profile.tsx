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
  FileText,
  Briefcase,
  School,
  Trophy,
  BookmarkPlus
} from "lucide-react";
import { toast } from "sonner";

interface TeacherProfile {
  id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  regNumber?: string;
  employeeId?: string;
  personalEmail?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  
  // Academic Information
  department?: string;
  faculty?: string;
  designation?: string;
  qualification?: string;
  experience?: number;
  specialization?: string;
  researchInterests?: string;
  publications?: string;
  courses?: string;
  officeHours?: string;
  officeLocation?: string;
  
  // Address Information
  currentAddress?: string;
  permanentAddress?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  
  // Social Links
  linkedIn?: string;
  researchGate?: string;
  googleScholar?: string;
  orcid?: string;
  website?: string;
  
  // Status
  status?: string;
  joiningDate?: string;
}

interface TeacherProfileFormProps {
  profile: TeacherProfile;
  isEditing: boolean;
  onSave: (profile: TeacherProfile) => void;
  onCancel: () => void;
  onEdit?: () => void;
}

export function TeacherProfileForm({ profile, isEditing, onSave, onCancel, onEdit }: TeacherProfileFormProps) {
  const [editedProfile, setEditedProfile] = useState<TeacherProfile>(profile);

  const handleInputChange = (field: keyof TeacherProfile, value: string | number) => {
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
                  {editedProfile.designation && `${editedProfile.designation} `}
                  {editedProfile.firstName} {editedProfile.lastName}
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline">
                    <Briefcase className="h-3 w-3 mr-1" />
                    Faculty
                  </Badge>
                  <Badge variant={editedProfile.status === "ACTIVE" ? "default" : "secondary"}>
                    {editedProfile.status || "ACTIVE"}
                  </Badge>
                  {editedProfile.experience && (
                    <Badge variant="outline">
                      {editedProfile.experience} years exp.
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {editedProfile.department && `${editedProfile.department}`}
                  {editedProfile.employeeId && ` • ID: ${editedProfile.employeeId}`}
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
                <Label htmlFor="employeeId">Employee ID</Label>
                <Input
                  id="employeeId"
                  value={editedProfile.employeeId}
                  onChange={(e) => handleInputChange("employeeId", e.target.value)}
                  disabled={!isEditing}
                />
              </div>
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
            </div>

            <div className="grid grid-cols-2 gap-4">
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
            </div>
          </CardContent>
        </Card>

        {/* Academic & Professional Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <School className="h-5 w-5" />
              Academic & Professional Information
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
                <Label htmlFor="designation">Designation</Label>
                <Select
                  value={editedProfile.designation}
                  onValueChange={(value) => handleInputChange("designation", value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select designation" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Professor">Professor</SelectItem>
                    <SelectItem value="Associate Professor">Associate Professor</SelectItem>
                    <SelectItem value="Assistant Professor">Assistant Professor</SelectItem>
                    <SelectItem value="Lecturer">Lecturer</SelectItem>
                    <SelectItem value="Senior Lecturer">Senior Lecturer</SelectItem>
                    <SelectItem value="Visiting Faculty">Visiting Faculty</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="qualification">Highest Qualification</Label>
                <Select
                  value={editedProfile.qualification}
                  onValueChange={(value) => handleInputChange("qualification", value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select qualification" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PhD">PhD</SelectItem>
                    <SelectItem value="Master's">Master's</SelectItem>
                    <SelectItem value="Bachelor's">Bachelor's</SelectItem>
                    <SelectItem value="Diploma">Diploma</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="experience">Years of Experience</Label>
                <Input
                  id="experience"
                  type="number"
                  value={editedProfile.experience}
                  onChange={(e) => handleInputChange("experience", parseInt(e.target.value))}
                  disabled={!isEditing}
                  min="0"
                />
              </div>
              <div>
                <Label htmlFor="joiningDate">Joining Date</Label>
                <Input
                  id="joiningDate"
                  type="date"
                  value={editedProfile.joiningDate}
                  onChange={(e) => handleInputChange("joiningDate", e.target.value)}
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="specialization">Area of Specialization</Label>
              <Input
                id="specialization"
                value={editedProfile.specialization}
                onChange={(e) => handleInputChange("specialization", e.target.value)}
                disabled={!isEditing}
                placeholder="e.g. Machine Learning, Software Engineering"
              />
            </div>
          </CardContent>
        </Card>

        {/* Office Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Office Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="officeLocation">Office Location</Label>
                <Input
                  id="officeLocation"
                  value={editedProfile.officeLocation}
                  onChange={(e) => handleInputChange("officeLocation", e.target.value)}
                  disabled={!isEditing}
                  placeholder="e.g. Room 302, CS Building"
                />
              </div>
              <div>
                <Label htmlFor="officeHours">Office Hours</Label>
                <Input
                  id="officeHours"
                  value={editedProfile.officeHours}
                  onChange={(e) => handleInputChange("officeHours", e.target.value)}
                  disabled={!isEditing}
                  placeholder="e.g. Mon-Fri 2-4 PM"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="courses">Courses Teaching</Label>
              <Textarea
                id="courses"
                value={editedProfile.courses}
                onChange={(e) => handleInputChange("courses", e.target.value)}
                disabled={!isEditing}
                placeholder="List the courses you are currently teaching"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Research & Publications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Research & Publications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="researchInterests">Research Interests</Label>
              <Textarea
                id="researchInterests"
                value={editedProfile.researchInterests}
                onChange={(e) => handleInputChange("researchInterests", e.target.value)}
                disabled={!isEditing}
                placeholder="Describe your research interests and current focus areas"
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="publications">Publications</Label>
              <Textarea
                id="publications"
                value={editedProfile.publications}
                onChange={(e) => handleInputChange("publications", e.target.value)}
                disabled={!isEditing}
                placeholder="List your significant publications, research papers, books, etc."
                rows={4}
              />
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

        {/* Academic & Social Links */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Academic & Social Links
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
              <Label htmlFor="researchGate">ResearchGate Profile</Label>
              <Input
                id="researchGate"
                value={editedProfile.researchGate}
                onChange={(e) => handleInputChange("researchGate", e.target.value)}
                disabled={!isEditing}
                placeholder="https://researchgate.net/profile/username"
              />
            </div>

            <div>
              <Label htmlFor="googleScholar">Google Scholar Profile</Label>
              <Input
                id="googleScholar"
                value={editedProfile.googleScholar}
                onChange={(e) => handleInputChange("googleScholar", e.target.value)}
                disabled={!isEditing}
                placeholder="https://scholar.google.com/citations?user=..."
              />
            </div>

            <div>
              <Label htmlFor="orcid">ORCID iD</Label>
              <Input
                id="orcid"
                value={editedProfile.orcid}
                onChange={(e) => handleInputChange("orcid", e.target.value)}
                disabled={!isEditing}
                placeholder="https://orcid.org/0000-0000-0000-0000"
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
