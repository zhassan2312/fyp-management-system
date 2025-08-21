// Student roles in project
export const STUDENT_ROLES = ['Leader', 'Member'];

export interface Student {
  name: string;
  email: string;
  password: string;
  projectId?: string | null;
  roleInProject: 'Leader' | 'Member';
  enrollmentNumber: string;
  department: string;
  year: number;
  semester: number;
  cgpa: number;
  phone: string;
  dateOfBirth?: string | null;
  address: string;
  guardianName: string;
  guardianPhone: string;
  bio: string;
  skills: string[];
  interests: string[];
  profilePicture?: string | null;
  isActive: boolean;
  role: 'student';
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export function createStudent(data: Partial<Student> & { name: string; email: string; password: string }): Student {
  const {
    name,
    email,
    password,
    projectId = null,
    roleInProject = 'Member',
    enrollmentNumber = '',
    department = '',
    year = 1,
    semester = 1,
    cgpa = 0.0,
    phone = '',
    dateOfBirth = null,
    address = '',
    guardianName = '',
    guardianPhone = '',
    bio = '',
    skills = [],
    interests = [],
    profilePicture = null,
    isActive = true
  } = data;

  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new Error('Student name is required and must be a non-empty string.');
  }
  if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new Error('Valid student email is required.');
  }
  if (!password || typeof password !== 'string') {
    throw new Error('Student password is required.');
  }
  if (roleInProject && !STUDENT_ROLES.includes(roleInProject)) {
    throw new Error('roleInProject must be either "Leader" or "Member".');
  }
  if (!Array.isArray(skills)) {
    throw new Error('skills must be an array.');
  }
  if (!Array.isArray(interests)) {
    throw new Error('interests must be an array.');
  }
  if (year < 1 || year > 8) {
    throw new Error('Year must be between 1 and 8.');
  }
  if (semester < 1 || semester > 2) {
    throw new Error('Semester must be either 1 or 2.');
  }
  if (cgpa < 0 || cgpa > 4.0) {
    throw new Error('CGPA must be between 0.0 and 4.0.');
  }

  return {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    projectId,
    roleInProject,
    enrollmentNumber: enrollmentNumber.trim(),
    department: department.trim(),
    year: Number(year),
    semester: Number(semester),
    cgpa: Number(cgpa),
    phone: phone.trim(),
    dateOfBirth: dateOfBirth ? new Date(dateOfBirth).toISOString() : null,
    address: address.trim(),
    guardianName: guardianName.trim(),
    guardianPhone: guardianPhone.trim(),
    bio: bio.trim(),
    skills,
    interests,
    profilePicture,
    role: 'student',
    isActive,
    isEmailVerified: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}
