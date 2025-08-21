import { adminDb } from '../server/firebaseAdmin';
import BaseModel from './BaseModel';

// Project constants
export const PROJECT_STATUSES = [
  'In Progress',
  'Completed', 
  'On Hold',
  'Cancelled',
  'Under Review'
] as const;

export interface Project {
  id?: string;
  title: string;
  description: string;
  studentIds: string[];
  leaderId: string;
  supervisorId?: string | null;
  coSupervisorId?: string | null;
  status: string;
  progress: number;
  fileIds: string[];
  imageUrl?: string | null;
  invitations: {
    students: any[];
    supervisor: any | null;
    coSupervisor: any | null;
  };
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  students?: any[];
  supervisor?: any;
  coSupervisor?: any;
  leader?: any;
  creator?: any;
}

class ProjectModel extends BaseModel<Project> {
  constructor() {
    super('projects');
  }

  async createProject(projectData: Partial<Project> & { title: string; description: string; createdBy: string }): Promise<Project> {
    const project: Project = {
      title: projectData.title,
      description: projectData.description,
      studentIds: projectData.studentIds || [projectData.createdBy],
      leaderId: projectData.createdBy,
      supervisorId: projectData.supervisorId || null,
      coSupervisorId: projectData.coSupervisorId || null,
      status: projectData.status || 'In Progress',
      progress: projectData.progress || 0,
      fileIds: projectData.fileIds || [],
      imageUrl: projectData.imageUrl || null,
      invitations: {
        students: [],
        supervisor: null,
        coSupervisor: null
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: projectData.createdBy
    };
    return await this.create(project);
  }

  async getProjectById(projectId: string): Promise<Project | null> {
    const project = await this.findById(projectId);
    if (!project) return null;
    return await this.populateProjectData(project);
  }

  async getProjectsByStudentId(studentId: string): Promise<Project[]> {
    const snapshot = await adminDb.collection(this.collectionName)
      .where('studentIds', 'array-contains', studentId)
      .get();
    const projects: Project[] = [];
    for (const doc of snapshot.docs) {
      const project = { id: doc.id, ...doc.data() } as Project;
      projects.push(await this.populateProjectData(project));
    }
    return projects;
  }

  async getProjectsBySupervisorId(supervisorId: string): Promise<Project[]> {
    const [supervisorSnapshot, coSupervisorSnapshot] = await Promise.all([
      adminDb.collection(this.collectionName)
        .where('supervisorId', '==', supervisorId)
        .get(),
      adminDb.collection(this.collectionName)
        .where('coSupervisorId', '==', supervisorId)
        .get()
    ]);
    const projects: Project[] = [];
    const processedIds = new Set<string>();
    for (const doc of supervisorSnapshot.docs) {
      if (!processedIds.has(doc.id)) {
        const project = { id: doc.id, ...doc.data() } as Project;
        projects.push(await this.populateProjectData(project));
        processedIds.add(doc.id);
      }
    }
    for (const doc of coSupervisorSnapshot.docs) {
      if (!processedIds.has(doc.id)) {
        const project = { id: doc.id, ...doc.data() } as Project;
        projects.push(await this.populateProjectData(project));
        processedIds.add(doc.id);
      }
    }
    return projects;
  }

  async getAllProjects(): Promise<Project[]> {
    const snapshot = await adminDb.collection(this.collectionName).get();
    const projects: Project[] = [];
    for (const doc of snapshot.docs) {
      const project = { id: doc.id, ...doc.data() } as Project;
      projects.push(await this.populateProjectData(project));
    }
    return projects;
  }

  async populateProjectData(project: Project): Promise<Project> {
    const addFullNameToUser = (user: any) => {
      if (user && user.name && !user.fullName) {
        user.fullName = user.name;
      }
      return user;
    };
    // Populate students
    if (project.studentIds && project.studentIds.length > 0) {
      const studentPromises = project.studentIds.map(async (studentId) => {
        try {
          const studentDoc = await adminDb.collection('users').doc(studentId).get();
          if (studentDoc.exists) {
            const studentData = { id: studentDoc.id, ...studentDoc.data() };
            return addFullNameToUser(studentData);
          }
          return null;
        } catch {
          return null;
        }
      });
      project.students = (await Promise.all(studentPromises)).filter(Boolean);
    } else {
      project.students = [];
    }
    // Supervisor
    if (project.supervisorId) {
      try {
        const supervisorDoc = await adminDb.collection('users').doc(project.supervisorId).get();
        if (supervisorDoc.exists) {
          project.supervisor = addFullNameToUser({ id: supervisorDoc.id, ...supervisorDoc.data() });
        }
      } catch {}
    }
    // Co-supervisor
    if (project.coSupervisorId) {
      try {
        const coSupervisorDoc = await adminDb.collection('users').doc(project.coSupervisorId).get();
        if (coSupervisorDoc.exists) {
          project.coSupervisor = addFullNameToUser({ id: coSupervisorDoc.id, ...coSupervisorDoc.data() });
        }
      } catch {}
    }
    // Leader
    if (project.leaderId) {
      try {
        const leaderDoc = await adminDb.collection('users').doc(project.leaderId).get();
        if (leaderDoc.exists) {
          project.leader = addFullNameToUser({ id: leaderDoc.id, ...leaderDoc.data() });
        }
      } catch {}
    }
    // Creator
    if (project.createdBy && project.createdBy !== project.leaderId) {
      try {
        const creatorDoc = await adminDb.collection('users').doc(project.createdBy).get();
        if (creatorDoc.exists) {
          project.creator = addFullNameToUser({ id: creatorDoc.id, ...creatorDoc.data() });
        }
      } catch {}
    }
    return project;
  }

  async updateProjectStatus(projectId: string, status: string): Promise<Project | null> {
    await this.update(projectId, { status, updatedAt: new Date().toISOString() });
    return await this.getProjectById(projectId);
  }

  async updateProjectProgress(projectId: string, progress: number): Promise<Project | null> {
    await this.update(projectId, { progress, updatedAt: new Date().toISOString() });
    return await this.getProjectById(projectId);
  }

  async assignSupervisor(projectId: string, supervisorId: string): Promise<Project | null> {
    await this.update(projectId, { supervisorId, updatedAt: new Date().toISOString() });
    return await this.getProjectById(projectId);
  }

  async assignCoSupervisor(projectId: string, coSupervisorId: string): Promise<Project | null> {
    await this.update(projectId, { coSupervisorId, updatedAt: new Date().toISOString() });
    return await this.getProjectById(projectId);
  }

  async addStudentToProject(projectId: string, studentId: string): Promise<Project | null> {
    const project = await this.findById(projectId);
    if (!project) throw new Error('Project not found');
    const studentIds = project.studentIds || [];
    if (!studentIds.includes(studentId)) {
      studentIds.push(studentId);
      await this.update(projectId, { studentIds, updatedAt: new Date().toISOString() });
    }
    return await this.getProjectById(projectId);
  }

  async removeStudentFromProject(projectId: string, studentId: string): Promise<Project | null> {
    const project = await this.findById(projectId);
    if (!project) throw new Error('Project not found');
    const studentIds = (project.studentIds || []).filter(id => id !== studentId);
    await this.update(projectId, { studentIds, updatedAt: new Date().toISOString() });
    return await this.getProjectById(projectId);
  }

  async updateProject(projectId: string, updateData: Partial<Project>): Promise<Project | null> {
    await this.update(projectId, { ...updateData, updatedAt: new Date().toISOString() });
    return await this.getProjectById(projectId);
  }

  async addInvitation(projectId: string, invitationType: 'student' | 'supervisor' | 'coSupervisor', invitationData: any): Promise<Project | null> {
    const project = await this.findById(projectId);
    if (!project) throw new Error('Project not found');
    const invitations = project.invitations || { students: [], supervisor: null, coSupervisor: null };
    if (invitationType === 'student') {
      invitations.students = invitations.students || [];
      invitations.students.push(invitationData);
    } else if (invitationType === 'supervisor') {
      invitations.supervisor = invitationData;
    } else if (invitationType === 'coSupervisor') {
      invitations.coSupervisor = invitationData;
    }
    await this.update(projectId, { invitations, updatedAt: new Date().toISOString() });
    return await this.getProjectById(projectId);
  }

  async removeInvitation(projectId: string, invitationType: 'student' | 'supervisor' | 'coSupervisor', invitationId: string): Promise<Project | null> {
    const project = await this.findById(projectId);
    if (!project) throw new Error('Project not found');
    const invitations = project.invitations || { students: [], supervisor: null, coSupervisor: null };
    if (invitationType === 'student') {
      invitations.students = (invitations.students || []).filter((inv: any) => inv.id !== invitationId);
    } else if (invitationType === 'supervisor') {
      invitations.supervisor = null;
    } else if (invitationType === 'coSupervisor') {
      invitations.coSupervisor = null;
    }
    await this.update(projectId, { invitations, updatedAt: new Date().toISOString() });
    return await this.getProjectById(projectId);
  }

  async deleteProject(projectId: string): Promise<{ success: boolean; message: string }> {
    await this.delete(projectId);
    return { success: true, message: 'Project deleted successfully' };
  }
}

export default new ProjectModel();
