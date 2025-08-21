import BaseModel from './BaseModel';

// Activity constants
export const ACTIVITY_TYPES = [
  'work_update', 
  'milestone', 
  'submission', 
  'meeting', 
  'review', 
  'file_upload'
] as const;

export const ACTIVITY_STATUSES = [
  'pending', 
  'in-progress', 
  'completed', 
  'under-review'
] as const;

export const ACTIVITY_PRIORITIES = [
  'low', 
  'medium', 
  'high', 
  'urgent'
] as const;

export const SUPERVISOR_REACTION_STATUSES = [
  'approved', 
  'needs_changes', 
  'rejected'
] as const;

export interface ActivityComment {
  id: string;
  userId: string;
  userRole: string;
  userName: string;
  userEmail: string;
  userAvatar?: string | null;
  text: string;
  type: string;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityAttachment {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  fileMimeType: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface SupervisorReaction {
  status: string | null;
  comment: string | null;
  date: string | null;
  userId: string | null;
}

export interface ActivityData {
  id?: string;
  projectId: string;
  userId: string;
  userRole: string;
  userName: string;
  userEmail: string;
  userAvatar?: string | null;
  title: string;
  description: string;
  type: string;
  status: string;
  priority: string;
  metadata?: Record<string, any>;
  attachments: ActivityAttachment[];
  comments: ActivityComment[];
  supervisorReactions: {
    supervisor: SupervisorReaction;
    coSupervisor: SupervisorReaction;
  };
  tags: string[];
  isVisible: boolean;
  dueDate?: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

class ActivityModel extends BaseModel<ActivityData> {
  constructor() {
    super('activities');
  }

  generateId(): string {
    return Date.now().toString();
  }

  async createActivity(activityData: Omit<ActivityData, 'id' | 'comments' | 'attachments' | 'supervisorReactions' | 'createdAt' | 'updatedAt'> & {
    comments?: ActivityComment[];
    attachments?: ActivityAttachment[];
    supervisorReactions?: {
      supervisor?: Partial<SupervisorReaction>;
      coSupervisor?: Partial<SupervisorReaction>;
    };
  }): Promise<ActivityData> {
    const activity: Omit<ActivityData, 'id'> = {
      ...activityData,
      comments: activityData.comments || [],
      attachments: activityData.attachments || [],
      supervisorReactions: {
        supervisor: {
          status: activityData.supervisorReactions?.supervisor?.status ?? null,
          comment: activityData.supervisorReactions?.supervisor?.comment ?? null,
          date: activityData.supervisorReactions?.supervisor?.date ?? null,
          userId: activityData.supervisorReactions?.supervisor?.userId ?? null
        },
        coSupervisor: {
          status: activityData.supervisorReactions?.coSupervisor?.status ?? null,
          comment: activityData.supervisorReactions?.coSupervisor?.comment ?? null,
          date: activityData.supervisorReactions?.coSupervisor?.date ?? null,
          userId: activityData.supervisorReactions?.coSupervisor?.userId ?? null
        }
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    return await this.create(activity);
  }

  async getByProjectId(projectId: string, options: { limit?: number; includeComments?: boolean } = {}): Promise<ActivityData[]> {
    const { limit = 50, includeComments = true } = options;
    const activities = await this.findByMultipleFields([
      { field: 'projectId', value: projectId },
      { field: 'isVisible', value: true }
    ], limit);
    if (includeComments) {
      activities.forEach(a => {
        a.comments = (a.comments || []).sort((c1, c2) => new Date(c1.createdAt).getTime() - new Date(c2.createdAt).getTime());
      });
    }
    return activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async addComment(activityId: string, commentData: Omit<ActivityComment, 'id' | 'createdAt' | 'updatedAt'>): Promise<ActivityComment> {
    const activity = await this.findById(activityId);
    if (!activity) throw new Error('Activity not found');
    const comment: ActivityComment = {
      id: this.generateId(),
      ...commentData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const updatedComments = [...(activity.comments || []), comment];
    await this.updateById(activityId, {
      comments: updatedComments,
      updatedAt: new Date().toISOString()
    });
    return comment;
  }

  async addSupervisorReaction(activityId: string, supervisorData: { supervisorType: 'supervisor' | 'coSupervisor'; status: string; comment: string; userId: string }): Promise<ActivityData | null> {
    const activity = await this.findById(activityId);
    if (!activity) throw new Error('Activity not found');
    const updateData: Partial<ActivityData> = {
      updatedAt: new Date().toISOString()
    };
    if (supervisorData.supervisorType === 'supervisor') {
      updateData.supervisorReactions = {
        ...activity.supervisorReactions,
        supervisor: {
          status: supervisorData.status,
          comment: supervisorData.comment,
          date: new Date().toISOString(),
          userId: supervisorData.userId
        },
        coSupervisor: activity.supervisorReactions.coSupervisor
      };
    } else {
      updateData.supervisorReactions = {
        ...activity.supervisorReactions,
        supervisor: activity.supervisorReactions.supervisor,
        coSupervisor: {
          status: supervisorData.status,
          comment: supervisorData.comment,
          date: new Date().toISOString(),
          userId: supervisorData.userId
        }
      };
    }
    await this.updateById(activityId, updateData);
    return await this.findById(activityId);
  }

  async updateStatus(activityId: string, status: string): Promise<ActivityData | null> {
    const updateData: Partial<ActivityData> = {
      status,
      updatedAt: new Date().toISOString()
    };
    if (status === 'completed') {
      updateData.completedAt = new Date().toISOString();
    }
    await this.updateById(activityId, updateData);
    return await this.findById(activityId);
  }

  async updateComment(activityId: string, commentId: string, updatedText: string): Promise<ActivityComment | null> {
    const activity = await this.findById(activityId);
    if (!activity) throw new Error('Activity not found');
    const comments = activity.comments || [];
    const commentIndex = comments.findIndex(c => c.id === commentId);
    if (commentIndex === -1) throw new Error('Comment not found');
    if (comments[commentIndex]) {
      comments[commentIndex].text = updatedText;
      comments[commentIndex].updatedAt = new Date().toISOString();
      await this.updateById(activityId, {
        comments,
        updatedAt: new Date().toISOString()
      });
      return comments[commentIndex];
    }
    return null;
  }

  async addAttachment(activityId: string, attachmentData: Omit<ActivityAttachment, 'id' | 'uploadedAt'>): Promise<ActivityAttachment> {
    const activity = await this.findById(activityId);
    if (!activity) throw new Error('Activity not found');
    const attachment: ActivityAttachment = {
      id: this.generateId(),
      ...attachmentData,
      uploadedAt: new Date().toISOString()
    };
    const updatedAttachments = [...(activity.attachments || []), attachment];
    await this.updateById(activityId, {
      attachments: updatedAttachments,
      updatedAt: new Date().toISOString()
    });
    return attachment;
  }

  async removeAttachment(activityId: string, attachmentId: string): Promise<boolean> {
    const activity = await this.findById(activityId);
    if (!activity) throw new Error('Activity not found');
    const updatedAttachments = (activity.attachments || []).filter(a => a.id !== attachmentId);
    await this.updateById(activityId, {
      attachments: updatedAttachments,
      updatedAt: new Date().toISOString()
    });
    return true;
  }

  async deleteComment(activityId: string, commentId: string): Promise<boolean> {
    const activity = await this.findById(activityId);
    if (!activity) throw new Error('Activity not found');
    const comments = activity.comments || [];
    const updatedComments = comments.filter(c => c.id !== commentId);
    await this.updateById(activityId, {
      comments: updatedComments,
      updatedAt: new Date().toISOString()
    });
    return true;
  }

  async getActivityStats(projectId: string): Promise<{ totalActivities: number; totalComments: number; fileUploads: number; statusUpdates: number; supervisionRequests: number; lastActivity: string | null }> {
    const activities = await this.getByProjectId(projectId, { includeComments: true });
    return {
      totalActivities: activities.length,
      totalComments: activities.reduce((sum, activity) => sum + (activity.comments?.length || 0), 0),
      fileUploads: activities.filter(a => a.type === 'file_uploaded').length,
      statusUpdates: activities.filter(a => a.type === 'status_updated').length,
      supervisionRequests: activities.filter(a => a.type === 'supervision_requested').length,
      lastActivity: activities.length > 0 && activities[0] ? activities[0].createdAt : null
    };
  }

  async hideActivity(activityId: string): Promise<boolean> {
    await this.updateById(activityId, {
      isVisible: false,
      updatedAt: new Date().toISOString()
    });
    return true;
  }
}

export default new ActivityModel();
