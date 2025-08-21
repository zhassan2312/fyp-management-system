export const ADMIN_PERMISSIONS = [
  'manage_students',
  'manage_teachers',
  'manage_projects',
  'manual_override',
  'view_analytics',
  'system_health'
];

export interface Admin {
  name: string;
  email: string;
  password: string;
  isActive: boolean;
  permissions: string[];
  profilePicture?: string | null;
  role: 'admin';
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export function createAdmin(data: Partial<Admin> & { name: string; email: string; password: string }): Admin {
  const {
    name,
    email,
    password,
    isActive = true,
    permissions = ADMIN_PERMISSIONS,
    profilePicture = null
  } = data;

  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new Error('Admin name is required and must be a non-empty string.');
  }
  if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new Error('Valid admin email is required.');
  }
  if (!password || typeof password !== 'string') {
    throw new Error('Admin password is required.');
  }

  return {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    isActive,
    role: 'admin',
    permissions,
    profilePicture,
    isEmailVerified: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}
