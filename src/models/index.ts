import BaseModel from './BaseModel';
import type { Student } from './Student';
import type { Teacher } from './Teacher';
import type { Admin } from './Admin';
import type { Project } from './Project';
import type { Invitation } from './Invitation';
import type { ActivityData, ActivityComment, ActivityAttachment } from './Activity';
import type { FileSubmission, FileFeedback } from './File';

// Import model instances
import ProjectModel from './Project';
import ActivityModel from './Activity';
import FileSubmissionModel from './File';

// Unified model classes for Firestore collections
export const UserModel = new BaseModel<any>('users');

// Export model instances
export { ProjectModel, ActivityModel, FileSubmissionModel };

// Export interfaces for type safety
export type { 
  Student, 
  Teacher, 
  Admin, 
  Project, 
  Invitation,
  ActivityData,
  ActivityComment,
  ActivityAttachment,
  FileSubmission,
  FileFeedback
};

// Export constants from model files
export { STUDENT_ROLES } from './Student';
export { ADMIN_PERMISSIONS } from './Admin';
export { INVITATION_TYPES } from './Invitation';
export { FILE_STATUSES, ALLOWED_FILE_TYPES, MAX_FILE_SIZE } from './File';
export { ACTIVITY_TYPES, ACTIVITY_STATUSES, ACTIVITY_PRIORITIES, SUPERVISOR_REACTION_STATUSES } from './Activity';
export { PROJECT_STATUSES } from './Project';
