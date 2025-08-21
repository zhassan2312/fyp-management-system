export type InvitationType = 'student_join' | 'supervisor_request' | 'co_supervisor_request';
export type InvitationStatus = 'pending' | 'accepted' | 'declined';

export interface Invitation {
  id?: string;
  type: InvitationType;
  fromUserId: string;
  toUserId: string;
  projectId?: string | null;
  status: InvitationStatus;
  sentAt: string;
  respondedAt?: string | null;
}

export const INVITATION_TYPES: InvitationType[] = ['student_join', 'supervisor_request', 'co_supervisor_request'];
export const INVITATION_STATUSES: InvitationStatus[] = ['pending', 'accepted', 'declined'];

export function createInvitation({
  type,
  fromUserId,
  toUserId,
  projectId = null,
  status = 'pending',
  sentAt = new Date().toISOString(),
  respondedAt = null
}: Partial<Invitation> & { type: InvitationType; fromUserId: string; toUserId: string }): Invitation {
  if (!type || !INVITATION_TYPES.includes(type)) {
    throw new Error('Invitation type must be one of: ' + INVITATION_TYPES.join(', '));
  }
  if (!fromUserId || typeof fromUserId !== 'string') {
    throw new Error('fromUserId is required and must be a string.');
  }
  if (!toUserId || typeof toUserId !== 'string') {
    throw new Error('toUserId is required and must be a string.');
  }
  if (projectId !== null && projectId !== undefined && typeof projectId !== 'string') {
    throw new Error('projectId must be a string or null.');
  }
  if (type === 'student_join' && (!projectId || typeof projectId !== 'string')) {
    throw new Error('projectId is required for student_join invitations.');
  }
  if (!INVITATION_STATUSES.includes(status)) {
    throw new Error('status must be pending, accepted, or declined.');
  }
  return {
    type,
    fromUserId,
    toUserId,
    projectId,
    status,
    sentAt,
    respondedAt
  };
}
