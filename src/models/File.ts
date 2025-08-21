import BaseModel from './BaseModel';

export interface FileFeedback {
  id: string;
  givenBy: string;
  comment: string;
  rating?: number | null;
  givenAt: string;
  giver?: any;
}

export interface FileSubmission {
  id?: string;
  projectId: string;
  uploadedBy: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  fileType: string;
  description: string;
  feedbacks: FileFeedback[];
  status: 'submitted' | 'reviewed' | 'approved' | 'needs_revision';
  uploadedAt: string;
  updatedAt: string;
  version: number;
  uploader?: any;
}

export const FILE_STATUSES = ['submitted', 'reviewed', 'approved', 'needs_revision'] as const;
export const FEEDBACK_STATUSES = ['pending', 'addressed', 'resolved'] as const;
export const GIVER_ROLES = ['supervisor', 'co_supervisor'] as const;
export const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'image/jpeg',
  'image/png'
] as const;
export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

class FileSubmissionModel extends BaseModel<FileSubmission> {
  constructor() {
    super('fileSubmissions');
  }

  async uploadFile(fileData: Omit<FileSubmission, 'id' | 'uploadedAt' | 'updatedAt' | 'feedbacks' | 'status' | 'version'> & { description?: string }): Promise<FileSubmission> {
    const fileSubmission: Omit<FileSubmission, 'id'> = {
      ...fileData,
      description: fileData.description || '',
      feedbacks: [],
      status: 'submitted',
      uploadedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1
    };
    return await this.create(fileSubmission);
  }

  async getFilesByProjectId(projectId: string): Promise<FileSubmission[]> {
    const files = await this.findByField('projectId', projectId);
    return files.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  }

  async addFeedback(fileId: string, feedbackData: Omit<FileFeedback, 'id' | 'givenAt'>): Promise<FileSubmission | null> {
    const file = await this.findById(fileId);
    if (!file) throw new Error('File not found');
    const feedback: FileFeedback = {
      id: Date.now().toString(),
      givenBy: feedbackData.givenBy,
      comment: feedbackData.comment,
      rating: feedbackData.rating || null,
      givenAt: new Date().toISOString()
    };
    const updatedFeedbacks = [...(file.feedbacks || []), feedback];
    await this.update(fileId, {
      feedbacks: updatedFeedbacks,
      status: 'reviewed',
      updatedAt: new Date().toISOString()
    });
    return await this.findById(fileId);
  }

  async getRecentFilesForTeacher(teacherId: string, limitCount = 10): Promise<FileSubmission[]> {
    // Get all projects where teacher is supervisor or co-supervisor
    const supervisorProjects = await new BaseModel<any>('projects').findByField('supervisorId', teacherId);
    const coSupervisorProjects = await new BaseModel<any>('projects').findByField('coSupervisorId', teacherId);
    const projectIds = new Set<string>();
    supervisorProjects.forEach(p => projectIds.add(p.id!));
    coSupervisorProjects.forEach(p => projectIds.add(p.id!));
    if (projectIds.size === 0) return [];
    // Get files from all supervised projects
    let files: FileSubmission[] = [];
    for (const projectId of projectIds) {
      const projectFiles = await this.getFilesByProjectId(projectId);
      files.push(...projectFiles);
    }
    return files
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
      .slice(0, limitCount);
  }

  async populateFileData(file: FileSubmission): Promise<FileSubmission> {
    const populatedFile = { ...file };
    if (file.uploadedBy) {
      try {
        const uploaderDoc = await new BaseModel<any>('users').findById(file.uploadedBy);
        if (uploaderDoc) {
          populatedFile.uploader = { id: file.uploadedBy, ...uploaderDoc };
        }
      } catch {}
    }
    if (file.feedbacks && file.feedbacks.length > 0) {
      const populatedFeedbacks: FileFeedback[] = [];
      for (const feedback of file.feedbacks) {
        try {
          const feedbackGiver = await new BaseModel<any>('users').findById(feedback.givenBy);
          const populatedFeedback = { ...feedback };
          if (feedbackGiver) {
            populatedFeedback.giver = { id: feedback.givenBy, ...feedbackGiver };
          }
          populatedFeedbacks.push(populatedFeedback);
        } catch {
          populatedFeedbacks.push(feedback);
        }
      }
      populatedFile.feedbacks = populatedFeedbacks;
    }
    return populatedFile;
  }
}

export default new FileSubmissionModel();
