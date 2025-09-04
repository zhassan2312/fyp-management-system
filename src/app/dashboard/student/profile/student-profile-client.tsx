"use client";

import ProfilePage from "@/components/comprehensive-profile-page";

// Type definitions matching our comprehensive profile system
interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  avatar?: string | null;
  regNumber?: string | null;
  studentId?: string | null;
  personalEmail?: string | null;
  phone?: string | null;
  dateOfBirth?: Date | null;
  gender?: string | null;
  nationality?: string | null;
  religion?: string | null;
  department?: string | null;
  faculty?: string | null;
  program?: string | null;
  major?: string | null;
  semester?: number | null;
  year?: number | null;
  cgpa?: number | null;
  batch?: string | null;
  section?: string | null;
  advisor?: string | null;
  currentAddress?: string | null;
  permanentAddress?: string | null;
  emergencyContact?: string | null;
  emergencyPhone?: string | null;
  linkedIn?: string | null;
  website?: string | null;
  status?: string | null;
  joiningDate?: Date | null;
}

interface StudentUser {
  id: string;
  email: string;
  role: "STUDENT" | "TEACHER" | "ADMIN";
  profile?: Profile | null;
}

interface StudentProfileClientProps {
  user: StudentUser;
}

export function StudentProfileClient({ user }: StudentProfileClientProps) {
  // Transform the user data to match our comprehensive profile component expectations
  const transformedUser = {
    id: user.id,
    email: user.email,
    role: user.role,
    profile: user.profile ? {
      id: user.profile.id,
      firstName: user.profile.firstName,
      lastName: user.profile.lastName,
      avatar: user.profile.avatar || undefined,
      regNumber: user.profile.regNumber || undefined,
      studentId: user.profile.studentId || undefined,
      personalEmail: user.profile.personalEmail || undefined,
      phone: user.profile.phone || undefined,
      dateOfBirth: user.profile.dateOfBirth?.toISOString().split('T')[0] || undefined,
      gender: user.profile.gender || undefined,
      nationality: user.profile.nationality || undefined,
      religion: user.profile.religion || undefined,
      department: user.profile.department || undefined,
      faculty: user.profile.faculty || undefined,
      program: user.profile.program || undefined,
      major: user.profile.major || undefined,
      semester: user.profile.semester || undefined,
      year: user.profile.year || undefined,
      cgpa: user.profile.cgpa || undefined,
      batch: user.profile.batch || undefined,
      section: user.profile.section || undefined,
      advisor: user.profile.advisor || undefined,
      currentAddress: user.profile.currentAddress || undefined,
      permanentAddress: user.profile.permanentAddress || undefined,
      emergencyContact: user.profile.emergencyContact || undefined,
      emergencyPhone: user.profile.emergencyPhone || undefined,
      linkedIn: user.profile.linkedIn || undefined,
      website: user.profile.website || undefined,
      status: user.profile.status || undefined,
      joiningDate: user.profile.joiningDate?.toISOString().split('T')[0] || undefined,
    } : undefined
  };

  return (
    <div className="container mx-auto py-6">
      <ProfilePage user={transformedUser} />
    </div>
  );
}
