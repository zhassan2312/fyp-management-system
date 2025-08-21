export interface ResearchPaper {
  title: string;
  journal: string;
  year: number;
  doi?: string;
  url?: string;
}

export interface Teacher {
  name: string;
  email: string;
  password: string;
  supervisedProjectIds: string[];
  department: string;
  specialization: string;
  degree: string;
  experience: number;
  bio: string;
  researchPapers: ResearchPaper[];
  officeLocation: string;
  officeHours: string;
  phone: string;
  maxStudents: number;
  profilePicture?: string | null;
  role: 'teacher';
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export function createTeacher(data: Partial<Teacher> & { name: string; email: string; password: string }): Teacher {
  const {
    name,
    email,
    password,
    supervisedProjectIds = [],
    department = '',
    specialization = '',
    degree = '',
    experience = 0,
    bio = '',
    researchPapers = [],
    officeLocation = '',
    officeHours = '',
    phone = '',
    maxStudents = 5,
    profilePicture = null,
    isActive = true
  } = data;

  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new Error('Teacher name is required and must be a non-empty string.');
  }
  if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new Error('Valid teacher email is required.');
  }
  if (!password || typeof password !== 'string') {
    throw new Error('Teacher password is required.');
  }
  if (!Array.isArray(supervisedProjectIds)) {
    throw new Error('supervisedProjectIds must be an array.');
  }
  if (supervisedProjectIds.length > maxStudents) {
    throw new Error(`A teacher can supervise up to ${maxStudents} projects only.`);
  }
  if (!Array.isArray(researchPapers)) {
    throw new Error('researchPapers must be an array.');
  }
  if (experience < 0) {
    throw new Error('Experience cannot be negative.');
  }

  return {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    supervisedProjectIds,
    department: department.trim(),
    specialization: specialization.trim(),
    degree: degree.trim(),
    experience: Number(experience),
    bio: bio.trim(),
    researchPapers,
    officeLocation: officeLocation.trim(),
    officeHours: officeHours.trim(),
    phone: phone.trim(),
    maxStudents: Number(maxStudents),
    profilePicture,
    role: 'teacher',
    isActive,
    isEmailVerified: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}
