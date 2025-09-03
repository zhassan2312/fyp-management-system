import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

// Email types
export type EmailType = 
  | 'WELCOME_VERIFICATION'
  | 'PASSWORD_RESET'
  | 'GRADE_ASSIGNED'
  | 'COMMENT_ADDED'
  | 'PROJECT_UPDATE'
  | 'INVITATION_SENT'
  | 'DEADLINE_REMINDER'
  | 'ADMIN_NEW_REGISTRATION'
  | 'ADMIN_SYSTEM_ALERT'
  | 'GENERAL_NOTIFICATION';

// Email template interface
export interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

// Email preferences type
export type EmailPreferences = {
  grades: boolean;
  comments: boolean;
  projectUpdates: boolean;
  deadlines: boolean;
  invitations: boolean;
  announcements: boolean;
  systemAlerts: boolean;
  adminNotifications?: boolean; // Only for admins
};

// Default email preferences
export const defaultEmailPreferences: EmailPreferences = {
  grades: true,
  comments: true,
  projectUpdates: true,
  deadlines: true,
  invitations: true,
  announcements: true,
  systemAlerts: true,
};

// Queue interface for email processing
interface QueuedEmail {
  id: string;
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  type: EmailType;
  data: Record<string, any>;
  scheduledFor?: Date;
  attempts: number;
  maxAttempts: number;
  status: "PENDING" | "SENT" | "FAILED";
  createdAt: Date;
  sentAt?: Date;
  error?: string;
}

// Simple in-memory queue (in production, use Redis or database)
const emailQueue: QueuedEmail[] = [];

// Base email template function with enhanced styling
const createBaseTemplate = (content: string, title: string, preheader?: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
  <title>${title}</title>
  ${preheader ? `<meta name="description" content="${preheader}">` : ''}
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
    
    * { box-sizing: border-box; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 0;
      padding: 0;
      background-color: #f8fafc;
      color: #1e293b;
      line-height: 1.6;
    }
    
    .email-container {
      max-width: 600px;
      margin: 20px auto;
      background-color: #ffffff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 25px rgba(0, 0, 0, 0.08);
      border: 1px solid #e2e8f0;
    }
    
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 40px 30px;
      text-align: center;
      position: relative;
    }
    
    .header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
    }
    
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
      position: relative;
      z-index: 1;
    }
    
    .header p {
      margin: 8px 0 0;
      font-size: 16px;
      opacity: 0.9;
      position: relative;
      z-index: 1;
    }
    
    .content {
      padding: 40px 30px;
    }
    
    .content h2 {
      color: #1e293b;
      font-size: 24px;
      font-weight: 600;
      margin: 0 0 20px;
    }
    
    .content h3 {
      color: #475569;
      font-size: 18px;
      font-weight: 500;
      margin: 24px 0 12px;
    }
    
    .content p {
      color: #475569;
      font-size: 16px;
      margin: 0 0 16px;
    }
    
    .content ul {
      color: #475569;
      font-size: 16px;
      margin: 0 0 16px;
      padding-left: 20px;
    }
    
    .button {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      text-decoration: none;
      padding: 14px 28px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 16px;
      margin: 24px 0;
      transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }
    
    .button:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.5);
    }
    
    .button-secondary {
      background: linear-gradient(135deg, #64748b 0%, #475569 100%);
      box-shadow: 0 4px 15px rgba(100, 116, 139, 0.4);
    }
    
    .info-box {
      background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
      border-left: 4px solid #667eea;
      padding: 20px;
      margin: 24px 0;
      border-radius: 6px;
    }
    
    .warning-box {
      background: linear-gradient(135deg, #fef3cd 0%, #fde68a 100%);
      border-left: 4px solid #f59e0b;
      padding: 20px;
      margin: 24px 0;
      border-radius: 6px;
    }
    
    .success-box {
      background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
      border-left: 4px solid #22c55e;
      padding: 20px;
      margin: 24px 0;
      border-radius: 6px;
    }
    
    .grade-badge {
      display: inline-block;
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 18px;
      margin: 4px;
      text-align: center;
    }
    
    .grade-a { background: #dcfce7; color: #166534; }
    .grade-b { background: #dbeafe; color: #1d4ed8; }
    .grade-c { background: #fef3cd; color: #92400e; }
    .grade-d { background: #fed7d7; color: #991b1b; }
    
    .footer {
      background-color: #f8fafc;
      padding: 30px;
      text-align: center;
      border-top: 1px solid #e2e8f0;
    }
    
    .footer p {
      margin: 8px 0;
      font-size: 14px;
      color: #64748b;
    }
    
    .footer a {
      color: #667eea;
      text-decoration: none;
    }
    
    .social-links {
      margin: 20px 0;
    }
    
    .social-links a {
      display: inline-block;
      margin: 0 10px;
      padding: 8px;
      background: #e2e8f0;
      border-radius: 50%;
      width: 36px;
      height: 36px;
      text-align: center;
      line-height: 20px;
      color: #64748b;
      text-decoration: none;
    }
    
    @media only screen and (max-width: 600px) {
      .email-container {
        margin: 0;
        border-radius: 0;
      }
      
      .header, .content, .footer {
        padding: 30px 20px;
      }
      
      .header h1 {
        font-size: 24px;
      }
      
      .content h2 {
        font-size: 20px;
      }
      
      .button {
        display: block;
        text-align: center;
        margin: 24px 0;
      }
    }
  </style>
</head>
<body>
  ${preheader ? `<div style="display: none; max-height: 0; overflow: hidden;">${preheader}</div>` : ''}
  <div class="email-container">
    <div class="header">
      <h1>🎯 FYP Management System</h1>
      <p>Your Academic Project Management Platform</p>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <div class="social-links">
        <a href="#" title="Website">🌐</a>
        <a href="#" title="Support">📧</a>
        <a href="#" title="Documentation">📚</a>
      </div>
      <p><strong>FYP Management System</strong></p>
      <p>© 2025 FYP Management System. All rights reserved.</p>
      <p>
        <a href="#" style="color: #667eea;">Privacy Policy</a> • 
        <a href="#" style="color: #667eea;">Terms of Service</a> • 
        <a href="#" style="color: #667eea;">Unsubscribe</a>
      </p>
    </div>
  </div>
</body>
</html>`;

// Email templates with beautiful HTML designs
const emailTemplates: Record<EmailType, (data: any) => EmailTemplate> = {
  WELCOME_VERIFICATION: (data) => ({
    subject: "🎯 Welcome to FYP Management System - Verify Your Email",
    html: createBaseTemplate(`
      <h2>Welcome ${data.firstName}! 👋</h2>
      <p>Thank you for registering with the <strong>FYP Management System</strong>. We're excited to have you on board!</p>
      
      <div class="info-box">
        <p><strong>📋 Your Account Details:</strong></p>
        <p>📧 <strong>Email:</strong> ${data.email}</p>
        <p>👤 <strong>Role:</strong> ${data.role.charAt(0) + data.role.slice(1).toLowerCase()}</p>
        ${data.regNumber ? `<p>🆔 <strong>Registration Number:</strong> ${data.regNumber}</p>` : ''}
      </div>
      
      <p>To complete your registration and secure your account, please verify your email address by clicking the button below:</p>
      
      <div style="text-align: center;">
        <a href="${data.verificationUrl}" class="button">✅ Verify Email Address</a>
      </div>
      
      <div class="warning-box">
        <p><strong>⚠️ Important:</strong> This verification link will expire in 24 hours for security reasons.</p>
      </div>
      
      <p>After verification, you'll be able to:</p>
      <ul>
        <li>🔐 Access your personalized dashboard</li>
        <li>📋 Manage your projects and activities</li>
        <li>📊 Track your academic progress</li>
        <li>💬 Collaborate with team members</li>
        <li>📧 Receive important notifications</li>
      </ul>
      
      <p>If you didn't create this account, please ignore this email.</p>
      
      <p>Best regards,<br>
      <strong>The FYP Management Team</strong></p>
    `, "Welcome to FYP Management System", "Complete your registration by verifying your email address"),
    text: `Welcome ${data.firstName}! Please verify your email by visiting: ${data.verificationUrl}`
  }),

  PASSWORD_RESET: (data) => ({
    subject: "🔐 Password Reset Request - FYP Management System",
    html: createBaseTemplate(`
      <h2>Password Reset Request 🔐</h2>
      <p>Hello ${data.firstName},</p>
      <p>We received a request to reset your password for the FYP Management System. If you made this request, click the button below to reset your password:</p>
      
      <div style="text-align: center;">
        <a href="${data.resetUrl}" class="button">🔑 Reset Password</a>
      </div>
      
      <div class="warning-box">
        <p><strong>⚠️ Security Notice:</strong> This reset link will expire in 1 hour for security reasons.</p>
      </div>
      
      <div class="info-box">
        <p><strong>🛡️ Security Tip:</strong> If you didn't request a password reset, please ignore this email. Your password will remain unchanged.</p>
      </div>
      
      <p>For additional security:</p>
      <ul>
        <li>🔒 Use a strong, unique password</li>
        <li>🔄 Consider enabling two-factor authentication</li>
        <li>📱 Use a password manager</li>
      </ul>
      
      <p>Best regards,<br>
      <strong>The FYP Management Team</strong></p>
    `, "Password Reset Request", "Reset your FYP Management System password"),
    text: `Password reset requested for ${data.email}. Reset link: ${data.resetUrl}`
  }),

  GRADE_ASSIGNED: (data) => ({
    subject: `📊 Grade Assigned: ${data.activityTitle}`,
    html: createBaseTemplate(`
      <h2>New Grade Assigned 📊</h2>
      <p>Hello ${data.studentName},</p>
      <p>Your teacher has assigned a grade for your work on <strong>${data.activityTitle}</strong>.</p>
      
      <div class="success-box">
        <h3>📋 Grade Details</h3>
        <p><strong>Activity:</strong> ${data.activityTitle}</p>
        <p><strong>Project:</strong> ${data.projectTitle}</p>
        <p><strong>Grade:</strong> <span class="grade-badge grade-${data.grade.toLowerCase()}">${data.grade}</span></p>
        <p><strong>Points:</strong> ${data.points}/${data.maxPoints}</p>
        <p><strong>Graded by:</strong> ${data.teacherName}</p>
      </div>
      
      ${data.feedback ? `
        <div class="info-box">
          <h3>💬 Teacher Feedback</h3>
          <p>${data.feedback}</p>
        </div>
      ` : ''}
      
      <div style="text-align: center;">
        <a href="${data.activityUrl}" class="button">📖 View Full Details</a>
      </div>
      
      <p>Keep up the great work! 🎯</p>
      
      <p>Best regards,<br>
      <strong>The FYP Management Team</strong></p>
    `, "Grade Assigned", `You received a grade of ${data.grade} for ${data.activityTitle}`),
    text: `Grade assigned: ${data.grade} for ${data.activityTitle}. View details: ${data.activityUrl}`
  }),

  COMMENT_ADDED: (data) => ({
    subject: `💬 New Comment: ${data.activityTitle}`,
    html: createBaseTemplate(`
      <h2>New Comment Added 💬</h2>
      <p>Hello ${data.recipientName},</p>
      <p><strong>${data.commenterName}</strong> left a comment on <strong>${data.activityTitle}</strong>.</p>
      
      <div class="info-box">
        <h3>📝 Comment Details</h3>
        <p><strong>Activity:</strong> ${data.activityTitle}</p>
        <p><strong>Project:</strong> ${data.projectTitle}</p>
        <p><strong>From:</strong> ${data.commenterName} (${data.commenterRole})</p>
        <p><strong>Posted:</strong> ${new Date(data.createdAt).toLocaleDateString()}</p>
      </div>
      
      <div class="success-box">
        <h3>💭 Comment</h3>
        <p style="font-style: italic;">"${data.comment}"</p>
      </div>
      
      <div style="text-align: center;">
        <a href="${data.activityUrl}" class="button">🔗 View & Reply</a>
      </div>
      
      <p>Stay engaged with your project discussions! 🎯</p>
      
      <p>Best regards,<br>
      <strong>The FYP Management Team</strong></p>
    `, "New Comment Added", `${data.commenterName} commented on ${data.activityTitle}`),
    text: `New comment from ${data.commenterName} on ${data.activityTitle}: "${data.comment}". View: ${data.activityUrl}`
  }),

  PROJECT_UPDATE: (data) => ({
    subject: `📋 Project Update: ${data.projectTitle}`,
    html: createBaseTemplate(`
      <h2>Project Update 📋</h2>
      <p>Hello ${data.memberName},</p>
      <p>There's been an update to your project <strong>${data.projectTitle}</strong>.</p>
      
      <div class="info-box">
        <h3>📊 Update Details</h3>
        <p><strong>Project:</strong> ${data.projectTitle}</p>
        <p><strong>Updated by:</strong> ${data.updatedBy}</p>
        <p><strong>Update Type:</strong> ${data.updateType}</p>
        <p><strong>Date:</strong> ${new Date(data.updatedAt).toLocaleDateString()}</p>
      </div>
      
      ${data.description ? `
        <div class="success-box">
          <h3>📝 Description</h3>
          <p>${data.description}</p>
        </div>
      ` : ''}
      
      <div style="text-align: center;">
        <a href="${data.projectUrl}" class="button">🔍 View Project</a>
      </div>
      
      <p>Keep track of your project progress! 🎯</p>
      
      <p>Best regards,<br>
      <strong>The FYP Management Team</strong></p>
    `, "Project Update", `${data.projectTitle} has been updated`),
    text: `Project update: ${data.projectTitle} was updated by ${data.updatedBy}. View: ${data.projectUrl}`
  }),

  INVITATION_SENT: (data) => ({
    subject: `🎯 You're Invited to Join: ${data.projectTitle}`,
    html: createBaseTemplate(`
      <h2>Project Invitation 🎯</h2>
      <p>Hello ${data.inviteeName},</p>
      <p>You've been invited to join the project <strong>${data.projectTitle}</strong> by <strong>${data.inviterName}</strong>.</p>
      
      <div class="info-box">
        <h3>📋 Project Details</h3>
        <p><strong>Project:</strong> ${data.projectTitle}</p>
        <p><strong>Invited by:</strong> ${data.inviterName} (${data.inviterRole})</p>
        <p><strong>Your Role:</strong> ${data.role}</p>
        ${data.description ? `<p><strong>Description:</strong> ${data.description}</p>` : ''}
      </div>
      
      <div class="success-box">
        <p><strong>🚀 Ready to collaborate?</strong> Accept this invitation to start working on this exciting project!</p>
      </div>
      
      <div style="text-align: center;">
        <a href="${data.acceptUrl}" class="button">✅ Accept Invitation</a>
        <a href="${data.declineUrl}" class="button button-secondary">❌ Decline</a>
      </div>
      
      <div class="warning-box">
        <p><strong>⏰ Note:</strong> This invitation will expire in 7 days.</p>
      </div>
      
      <p>We look forward to your contribution! 🎯</p>
      
      <p>Best regards,<br>
      <strong>The FYP Management Team</strong></p>
    `, "Project Invitation", `You're invited to join ${data.projectTitle}`),
    text: `You're invited to join ${data.projectTitle} by ${data.inviterName}. Accept: ${data.acceptUrl}`
  }),

  DEADLINE_REMINDER: (data) => ({
    subject: `⏰ Deadline Reminder: ${data.activityTitle}`,
    html: createBaseTemplate(`
      <h2>Deadline Reminder ⏰</h2>
      <p>Hello ${data.studentName},</p>
      <p>This is a friendly reminder that the deadline for <strong>${data.activityTitle}</strong> is approaching.</p>
      
      <div class="warning-box">
        <h3>📅 Deadline Information</h3>
        <p><strong>Activity:</strong> ${data.activityTitle}</p>
        <p><strong>Project:</strong> ${data.projectTitle}</p>
        <p><strong>Due Date:</strong> ${new Date(data.dueDate).toLocaleDateString()} at ${new Date(data.dueDate).toLocaleTimeString()}</p>
        <p><strong>Time Remaining:</strong> ${data.timeRemaining}</p>
      </div>
      
      ${data.description ? `
        <div class="info-box">
          <h3>📝 Activity Description</h3>
          <p>${data.description}</p>
        </div>
      ` : ''}
      
      <div style="text-align: center;">
        <a href="${data.activityUrl}" class="button">🚀 Complete Activity</a>
      </div>
      
      <p>Don't wait until the last minute - start working on it now! 💪</p>
      
      <p>Best regards,<br>
      <strong>The FYP Management Team</strong></p>
    `, "Deadline Reminder", `${data.activityTitle} deadline is approaching`),
    text: `Deadline reminder: ${data.activityTitle} is due ${new Date(data.dueDate).toLocaleDateString()}. Complete: ${data.activityUrl}`
  }),

  ADMIN_NEW_REGISTRATION: (data) => ({
    subject: `👤 New User Registration - ${data.role}`,
    html: createBaseTemplate(`
      <h2>New User Registration 👤</h2>
      <p>Hello Admin,</p>
      <p>A new user has registered for the FYP Management System and is awaiting approval.</p>
      
      <div class="info-box">
        <h3>👤 User Details</h3>
        <p><strong>Name:</strong> ${data.firstName} ${data.lastName}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Role:</strong> ${data.role}</p>
        ${data.regNumber ? `<p><strong>Registration Number:</strong> ${data.regNumber}</p>` : ''}
        ${data.department ? `<p><strong>Department:</strong> ${data.department}</p>` : ''}
        <p><strong>Registration Date:</strong> ${new Date(data.registrationDate).toLocaleDateString()}</p>
      </div>
      
      <div class="success-box">
        <p><strong>📋 Next Steps:</strong> Please review and approve this user's account to grant them access to the system.</p>
      </div>
      
      <div style="text-align: center;">
        <a href="${process.env.NEXTAUTH_URL}/dashboard/admin/user-management" class="button">👥 Manage Users</a>
      </div>
      
      <p>Best regards,<br>
      <strong>The FYP Management System</strong></p>
    `, "New User Registration", `New ${data.role} registration pending approval`),
    text: `New ${data.role} registration: ${data.firstName} ${data.lastName} (${data.email})`
  }),

  ADMIN_SYSTEM_ALERT: (data) => ({
    subject: `🚨 System Alert: ${data.alertType}`,
    html: createBaseTemplate(`
      <h2>System Alert 🚨</h2>
      <p>Hello Admin,</p>
      <p>A system alert has been triggered that requires your attention.</p>
      
      <div class="warning-box">
        <h3>⚠️ Alert Details</h3>
        <p><strong>Alert Type:</strong> ${data.alertType}</p>
        <p><strong>Severity:</strong> ${data.severity}</p>
        <p><strong>Time:</strong> ${new Date(data.timestamp).toLocaleString()}</p>
        ${data.affectedUsers ? `<p><strong>Affected Users:</strong> ${data.affectedUsers}</p>` : ''}
      </div>
      
      <div class="info-box">
        <h3>📝 Description</h3>
        <p>${data.description}</p>
      </div>
      
      ${data.actionRequired ? `
        <div class="success-box">
          <h3>🎯 Action Required</h3>
          <p>${data.actionRequired}</p>
        </div>
      ` : ''}
      
      <div style="text-align: center;">
        <a href="${process.env.NEXTAUTH_URL}/dashboard/admin" class="button">🔧 Admin Dashboard</a>
      </div>
      
      <p>Please address this alert promptly.</p>
      
      <p>Best regards,<br>
      <strong>The FYP Management System</strong></p>
    `, "System Alert", `${data.alertType} alert requires attention`),
    text: `System Alert: ${data.alertType} - ${data.description}`
  }),

  GENERAL_NOTIFICATION: (data) => ({
    subject: `📢 ${data.title}`,
    html: createBaseTemplate(`
      <h2>${data.title} 📢</h2>
      <p>Hello ${data.recipientName},</p>
      <p>${data.message}</p>
      
      ${data.details ? `
        <div class="info-box">
          <h3>📋 Additional Details</h3>
          <p>${data.details}</p>
        </div>
      ` : ''}
      
      ${data.actionUrl ? `
        <div style="text-align: center;">
          <a href="${data.actionUrl}" class="button">${data.actionText || 'View Details'}</a>
        </div>
      ` : ''}
      
      <p>Best regards,<br>
      <strong>The FYP Management Team</strong></p>
    `, data.title, data.message),
    text: `${data.title}: ${data.message}${data.actionUrl ? ` View: ${data.actionUrl}` : ''}`
  })
};

// Main send email function
export async function sendEmail({
  to,
  type,
  data,
  scheduledFor,
}: {
  to: string | string[];
  type: EmailType;
  data: Record<string, any>;
  scheduledFor?: Date;
}): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const template = emailTemplates[type](data);
    
    if (scheduledFor && scheduledFor > new Date()) {
      // Add to queue for later processing
      const queuedEmail: QueuedEmail = {
        id: crypto.randomUUID(),
        to,
        subject: template.subject,
        html: template.html,
        text: template.text,
        type,
        data,
        scheduledFor,
        attempts: 0,
        maxAttempts: 3,
        status: "PENDING",
        createdAt: new Date(),
      };
      
      emailQueue.push(queuedEmail);
      return { success: true, id: queuedEmail.id };
    }

    // Send immediately
    const response = await resend.emails.send({
      from: process.env.FROM_EMAIL || 'onboarding@resend.dev',
      to: Array.isArray(to) ? to : [to],
      subject: template.subject,
      html: template.html,
      text: template.text,
    });

    if (response.error) {
      console.error('❌ Email sending failed:', response.error);
      return { success: false, error: response.error.message };
    }

    console.log(`✅ Email sent successfully: ${template.subject} to ${Array.isArray(to) ? to.join(', ') : to}`);
    return { success: true, id: response.data?.id };
    
  } catch (error) {
    console.error('❌ Email sending error:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

// Helper functions for specific email types
export async function sendWelcomeVerificationEmail(
  email: string, 
  firstName: string, 
  verificationToken: string,
  userData?: { role?: string; regNumber?: string }
) {
  const verificationUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`;
  
  return sendEmail({
    to: email,
    type: 'WELCOME_VERIFICATION',
    data: {
      firstName,
      email,
      verificationUrl,
      role: userData?.role || 'STUDENT',
      regNumber: userData?.regNumber,
    },
  });
}

export async function sendPasswordResetEmail(email: string, firstName: string, resetToken: string) {
  const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
  
  return sendEmail({
    to: email,
    type: 'PASSWORD_RESET',
    data: {
      firstName,
      resetUrl,
    },
  });
}

export async function sendGradeNotificationEmail(
  studentEmail: string,
  studentName: string,
  data: {
    activityTitle: string;
    projectTitle: string;
    grade: string;
    points: number;
    maxPoints: number;
    teacherName: string;
    feedback?: string;
    activityUrl: string;
  }
) {
  return sendEmail({
    to: studentEmail,
    type: 'GRADE_ASSIGNED',
    data: {
      studentName,
      ...data,
    },
  });
}

export async function sendCommentNotificationEmail(
  recipientEmail: string,
  data: {
    recipientName: string;
    commenterName: string;
    commenterRole: string;
    activityTitle: string;
    projectTitle: string;
    comment: string;
    activityUrl: string;
    createdAt: Date;
  }
) {
  return sendEmail({
    to: recipientEmail,
    type: 'COMMENT_ADDED',
    data,
  });
}

export async function sendProjectUpdateEmail(
  memberEmails: string[],
  data: {
    memberName: string;
    projectTitle: string;
    updateType: string;
    updatedBy: string;
    description?: string;
    projectUrl: string;
    updatedAt: Date;
  }
) {
  return sendEmail({
    to: memberEmails,
    type: 'PROJECT_UPDATE',
    data,
  });
}

export async function sendInvitationEmail(
  inviteeEmail: string,
  data: {
    inviteeName: string;
    projectTitle: string;
    inviterName: string;
    inviterRole: string;
    role: string;
    description?: string;
    acceptUrl: string;
    declineUrl: string;
  }
) {
  return sendEmail({
    to: inviteeEmail,
    type: 'INVITATION_SENT',
    data,
  });
}

export async function sendDeadlineReminderEmail(
  studentEmail: string,
  data: {
    studentName: string;
    activityTitle: string;
    projectTitle: string;
    dueDate: Date;
    timeRemaining: string;
    description?: string;
    activityUrl: string;
  }
) {
  return sendEmail({
    to: studentEmail,
    type: 'DEADLINE_REMINDER',
    data,
  });
}

export async function sendAdminNewRegistrationEmail(data: {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  regNumber?: string;
  department?: string;
  registrationDate: Date;
}) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.warn('⚠️ ADMIN_EMAIL not configured, skipping admin notification');
    return { success: false, error: 'Admin email not configured' };
  }

  return sendEmail({
    to: adminEmail,
    type: 'ADMIN_NEW_REGISTRATION',
    data,
  });
}

export async function sendAdminSystemAlert(data: {
  alertType: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  timestamp: Date;
  affectedUsers?: number;
  actionRequired?: string;
}) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.warn('⚠️ ADMIN_EMAIL not configured, skipping admin alert');
    return { success: false, error: 'Admin email not configured' };
  }

  return sendEmail({
    to: adminEmail,
    type: 'ADMIN_SYSTEM_ALERT',
    data,
  });
}

// Queue processing function (should be called by a cron job)
export async function processEmailQueue(): Promise<void> {
  const now = new Date();
  const pendingEmails = emailQueue.filter(
    email => email.status === "PENDING" && 
    (!email.scheduledFor || email.scheduledFor <= now)
  );

  for (const email of pendingEmails) {
    if (email.attempts >= email.maxAttempts) {
      email.status = "FAILED";
      continue;
    }

    try {
      const response = await resend.emails.send({
        from: process.env.FROM_EMAIL || 'onboarding@resend.dev',
        to: Array.isArray(email.to) ? email.to : [email.to],
        subject: email.subject,
        html: email.html,
        text: email.text,
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      email.status = "SENT";
      email.sentAt = new Date();
      console.log(`✅ Queued email sent: ${email.subject}`);
      
    } catch (error) {
      email.attempts++;
      email.error = error instanceof Error ? error.message : 'Unknown error';
      
      if (email.attempts >= email.maxAttempts) {
        email.status = "FAILED";
        console.error(`❌ Email failed after ${email.maxAttempts} attempts: ${email.subject}`);
      }
    }
  }
}

// Get email template preview (for testing)
export function getEmailPreview(type: EmailType, data: Record<string, any>): EmailTemplate {
  return emailTemplates[type](data);
}
