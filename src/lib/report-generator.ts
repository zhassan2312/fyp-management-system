import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableCell, TableRow, WidthType, BorderStyle } from "docx";
import puppeteer from "puppeteer";
import { db } from "@/server/db";

export interface ProjectReportData {
  project: {
    id: string;
    title: string;
    description: string;
    status: string;
    sdgNumber?: number;
    kpis?: string;
    deliverables?: string;
    titleDefenseGrade?: number;
    midDefenseGrade?: number;
    finalDefenseGrade?: number;
    practicalGrade?: number;
    createdAt: Date;
    updatedAt: Date;
  };
  creator: {
    firstName: string;
    lastName: string;
    email: string;
    profile?: {
      regNumber?: string;
      department?: string;
      faculty?: string;
      semester?: number;
      batch?: string;
    };
  };
  supervisor?: {
    firstName: string;
    lastName: string;
    email: string;
    profile?: {
      designation?: string;
      department?: string;
      qualification?: string;
    };
  };
  coSupervisor?: {
    firstName: string;
    lastName: string;
    email: string;
    profile?: {
      designation?: string;
      department?: string;
      qualification?: string;
    };
  };
  members: Array<{
    firstName: string;
    lastName: string;
    email: string;
    profile?: {
      regNumber?: string;
      department?: string;
      semester?: number;
    };
  }>;
  activities: Array<{
    id: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    type: string;
    dueDate?: Date;
    grade?: number;
    feedback?: string;
    createdAt: Date;
    _count: {
      comments: number;
    };
  }>;
  statistics: {
    totalActivities: number;
    completedActivities: number;
    pendingActivities: number;
    inProgressActivities: number;
    averageGrade?: number;
    progressPercentage: number;
  };
}

export class ProjectReportGenerator {
  
  static async getProjectReportData(projectId: string): Promise<ProjectReportData | null> {
    const project = await db.project.findUnique({
      where: { id: projectId },
      include: {
        creator: {
          include: { profile: true }
        },
        supervisor: {
          include: { profile: true }
        },
        coSupervisor: {
          include: { profile: true }
        },
        members: {
          include: { profile: true }
        },
        activities: {
          include: {
            _count: {
              select: { comments: true }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!project) return null;

    // Calculate statistics
    const totalActivities = project.activities.length;
    const completedActivities = project.activities.filter(a => a.status === 'COMPLETED').length;
    const pendingActivities = project.activities.filter(a => a.status === 'PENDING').length;
    const inProgressActivities = project.activities.filter(a => a.status === 'IN_PROGRESS').length;
    
    const gradedActivities = project.activities.filter(a => a.grade !== null);
    const averageGrade = gradedActivities.length > 0 
      ? gradedActivities.reduce((sum, a) => sum + (a.grade || 0), 0) / gradedActivities.length 
      : undefined;
    
    const progressPercentage = totalActivities > 0 ? (completedActivities / totalActivities) * 100 : 0;

    return {
      project: {
        id: project.id,
        title: project.title,
        description: project.description,
        status: project.status,
        sdgNumber: project.sdgNumber || undefined,
        kpis: project.kpis || undefined,
        deliverables: project.deliverables || undefined,
        titleDefenseGrade: project.titleDefenseGrade || undefined,
        midDefenseGrade: project.midDefenseGrade || undefined,
        finalDefenseGrade: project.finalDefenseGrade || undefined,
        practicalGrade: project.practicalGrade || undefined,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      },
      creator: {
        firstName: project.creator.profile?.firstName || '',
        lastName: project.creator.profile?.lastName || '',
        email: project.creator.email,
        profile: project.creator.profile ? {
          regNumber: project.creator.profile.regNumber || undefined,
          department: project.creator.profile.department || undefined,
          faculty: project.creator.profile.faculty || undefined,
          semester: project.creator.profile.semester || undefined,
          batch: project.creator.profile.batch || undefined,
        } : undefined,
      },
      supervisor: project.supervisor ? {
        firstName: project.supervisor.profile?.firstName || '',
        lastName: project.supervisor.profile?.lastName || '',
        email: project.supervisor.email,
        profile: project.supervisor.profile ? {
          designation: project.supervisor.profile.designation || undefined,
          department: project.supervisor.profile.department || undefined,
          qualification: project.supervisor.profile.qualification || undefined,
        } : undefined,
      } : undefined,
      coSupervisor: project.coSupervisor ? {
        firstName: project.coSupervisor.profile?.firstName || '',
        lastName: project.coSupervisor.profile?.lastName || '',
        email: project.coSupervisor.email,
        profile: project.coSupervisor.profile ? {
          designation: project.coSupervisor.profile.designation || undefined,
          department: project.coSupervisor.profile.department || undefined,
          qualification: project.coSupervisor.profile.qualification || undefined,
        } : undefined,
      } : undefined,
      members: project.members.map(member => ({
        firstName: member.profile?.firstName || '',
        lastName: member.profile?.lastName || '',
        email: member.email,
        profile: member.profile ? {
          regNumber: member.profile.regNumber || undefined,
          department: member.profile.department || undefined,
          semester: member.profile.semester || undefined,
        } : undefined,
      })),
      activities: project.activities.map(activity => ({
        id: activity.id,
        title: activity.title,
        description: activity.description,
        status: activity.status,
        priority: 'MEDIUM', // Default since this field doesn't exist in schema
        type: activity.type,
        dueDate: activity.deadline || undefined,
        grade: activity.grade || undefined,
        feedback: activity.feedback || undefined,
        createdAt: activity.createdAt,
        _count: activity._count,
      })),
      statistics: {
        totalActivities,
        completedActivities,
        pendingActivities,
        inProgressActivities,
        averageGrade,
        progressPercentage
      }
    };
  }

  static async generateWordDocument(projectId: string): Promise<Buffer> {
    const reportData = await this.getProjectReportData(projectId);
    if (!reportData) throw new Error("Project not found");

    const { project, creator, supervisor, coSupervisor, members, activities, statistics } = reportData;

    const doc = new Document({
      styles: {
        default: {
          heading1: {
            run: {
              size: 28,
              bold: true,
              color: "000000",
            },
            paragraph: {
              spacing: { after: 240 },
            },
          },
          heading2: {
            run: {
              size: 24,
              bold: true,
              color: "000000",
            },
            paragraph: {
              spacing: { before: 240, after: 120 },
            },
          },
        },
      },
      sections: [
        {
          children: [
            // Title Page
            new Paragraph({
              children: [
                new TextRun({
                  text: "FINAL YEAR PROJECT REPORT",
                  bold: true,
                  size: 32,
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 480 },
            }),
            
            new Paragraph({
              children: [
                new TextRun({
                  text: project.title,
                  bold: true,
                  size: 28,
                  color: "1f4e79",
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 360 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: `Submitted by: ${creator.firstName} ${creator.lastName}`,
                  size: 20,
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 120 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: `Registration Number: ${creator.profile?.regNumber || 'N/A'}`,
                  size: 16,
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 120 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: `Department: ${creator.profile?.department || 'N/A'}`,
                  size: 16,
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 120 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: `Faculty: ${creator.profile?.faculty || 'N/A'}`,
                  size: 16,
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 360 },
            }),

            ...(supervisor ? [
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Supervisor: ${supervisor.profile?.designation || 'Dr.'} ${supervisor.firstName} ${supervisor.lastName}`,
                    size: 16,
                  }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { after: 120 },
              }),
            ] : []),

            ...(coSupervisor ? [
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Co-Supervisor: ${coSupervisor.profile?.designation || 'Dr.'} ${coSupervisor.firstName} ${coSupervisor.lastName}`,
                    size: 16,
                  }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { after: 120 },
              }),
            ] : []),

            new Paragraph({
              children: [
                new TextRun({
                  text: `Date: ${new Date().toLocaleDateString()}`,
                  size: 16,
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 720 },
            }),

            // Page Break
            new Paragraph({
              children: [new TextRun({ text: "", break: 1 })],
              pageBreakBefore: true,
            }),

            // Project Overview
            new Paragraph({
              children: [
                new TextRun({
                  text: "PROJECT OVERVIEW",
                  bold: true,
                  size: 24,
                }),
              ],
              heading: HeadingLevel.HEADING_1,
              spacing: { after: 240 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: "Project Title: ",
                  bold: true,
                }),
                new TextRun({
                  text: project.title,
                }),
              ],
              spacing: { after: 120 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: "Project Status: ",
                  bold: true,
                }),
                new TextRun({
                  text: project.status.replace(/_/g, ' '),
                }),
              ],
              spacing: { after: 120 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: "SDG Number: ",
                  bold: true,
                }),
                new TextRun({
                  text: project.sdgNumber?.toString() || 'Not specified',
                }),
              ],
              spacing: { after: 120 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: "Project Description:",
                  bold: true,
                }),
              ],
              spacing: { after: 120 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: project.description,
                }),
              ],
              spacing: { after: 240 },
            }),

            // Team Information
            new Paragraph({
              children: [
                new TextRun({
                  text: "TEAM INFORMATION",
                  bold: true,
                  size: 20,
                }),
              ],
              heading: HeadingLevel.HEADING_2,
              spacing: { after: 240 },
            }),

            // Team table
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: "Name", bold: true })] })],
                      width: { size: 30, type: WidthType.PERCENTAGE },
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: "Role", bold: true })] })],
                      width: { size: 20, type: WidthType.PERCENTAGE },
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: "Registration", bold: true })] })],
                      width: { size: 25, type: WidthType.PERCENTAGE },
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: "Department", bold: true })] })],
                      width: { size: 25, type: WidthType.PERCENTAGE },
                    }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: `${creator.firstName} ${creator.lastName}` })] })],
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: "Project Leader" })] })],
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: creator.profile?.regNumber || 'N/A' })] })],
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: creator.profile?.department || 'N/A' })] })],
                    }),
                  ],
                }),
                ...members.filter(member => member.email !== creator.email).map(member => 
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: `${member.firstName} ${member.lastName}` })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Team Member" })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: member.profile?.regNumber || 'N/A' })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: member.profile?.department || 'N/A' })] })],
                      }),
                    ],
                  })
                ),
              ],
            }),

            new Paragraph({ text: "", spacing: { after: 240 } }),

            // Supervision Information
            ...(supervisor ? [
              new Paragraph({
                children: [
                  new TextRun({
                    text: "SUPERVISION",
                    bold: true,
                    size: 20,
                  }),
                ],
                heading: HeadingLevel.HEADING_2,
                spacing: { after: 240 },
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: "Supervisor: ",
                    bold: true,
                  }),
                  new TextRun({
                    text: `${supervisor.profile?.designation || 'Dr.'} ${supervisor.firstName} ${supervisor.lastName}`,
                  }),
                ],
                spacing: { after: 120 },
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: "Department: ",
                    bold: true,
                  }),
                  new TextRun({
                    text: supervisor.profile?.department || 'N/A',
                  }),
                ],
                spacing: { after: 120 },
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: "Qualification: ",
                    bold: true,
                  }),
                  new TextRun({
                    text: supervisor.profile?.qualification || 'N/A',
                  }),
                ],
                spacing: { after: 120 },
              }),
            ] : []),

            ...(coSupervisor ? [
              new Paragraph({
                children: [
                  new TextRun({
                    text: "Co-Supervisor: ",
                    bold: true,
                  }),
                  new TextRun({
                    text: `${coSupervisor.profile?.designation || 'Dr.'} ${coSupervisor.firstName} ${coSupervisor.lastName}`,
                  }),
                ],
                spacing: { after: 120 },
              }),
            ] : []),

            new Paragraph({ text: "", spacing: { after: 240 } }),

            // Project Statistics
            new Paragraph({
              children: [
                new TextRun({
                  text: "PROJECT STATISTICS",
                  bold: true,
                  size: 20,
                }),
              ],
              heading: HeadingLevel.HEADING_2,
              spacing: { after: 240 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: `Total Activities: ${statistics.totalActivities}`,
                }),
              ],
              spacing: { after: 120 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: `Completed Activities: ${statistics.completedActivities}`,
                }),
              ],
              spacing: { after: 120 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: `In Progress Activities: ${statistics.inProgressActivities}`,
                }),
              ],
              spacing: { after: 120 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: `Pending Activities: ${statistics.pendingActivities}`,
                }),
              ],
              spacing: { after: 120 },
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: `Project Progress: ${statistics.progressPercentage.toFixed(1)}%`,
                }),
              ],
              spacing: { after: 120 },
            }),

            ...(statistics.averageGrade ? [
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Average Activity Grade: ${statistics.averageGrade.toFixed(2)}`,
                  }),
                ],
                spacing: { after: 120 },
              }),
            ] : []),

            new Paragraph({ text: "", spacing: { after: 240 } }),

            // Grading Information
            new Paragraph({
              children: [
                new TextRun({
                  text: "GRADING INFORMATION",
                  bold: true,
                  size: 20,
                }),
              ],
              heading: HeadingLevel.HEADING_2,
              spacing: { after: 240 },
            }),

            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: "Assessment Type", bold: true })] })],
                      width: { size: 70, type: WidthType.PERCENTAGE },
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: "Grade", bold: true })] })],
                      width: { size: 30, type: WidthType.PERCENTAGE },
                    }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: "Title Defense" })] })],
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: project.titleDefenseGrade?.toString() || 'Not Graded' })] })],
                    }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: "Mid Defense" })] })],
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: project.midDefenseGrade?.toString() || 'Not Graded' })] })],
                    }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: "Final Defense" })] })],
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: project.finalDefenseGrade?.toString() || 'Not Graded' })] })],
                    }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: "Practical Work" })] })],
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: project.practicalGrade?.toString() || 'Not Graded' })] })],
                    }),
                  ],
                }),
              ],
            }),

            new Paragraph({ text: "", spacing: { after: 240 } }),

            // Activities Report
            new Paragraph({
              children: [
                new TextRun({
                  text: "PROJECT ACTIVITIES",
                  bold: true,
                  size: 20,
                }),
              ],
              heading: HeadingLevel.HEADING_2,
              spacing: { after: 240 },
            }),

            ...activities.map((activity, index) => [
              new Paragraph({
                children: [
                  new TextRun({
                    text: `${index + 1}. ${activity.title}`,
                    bold: true,
                    size: 16,
                  }),
                ],
                spacing: { after: 120 },
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: "Description: ",
                    bold: true,
                  }),
                  new TextRun({
                    text: activity.description,
                  }),
                ],
                spacing: { after: 120 },
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: "Status: ",
                    bold: true,
                  }),
                  new TextRun({
                    text: activity.status.replace(/_/g, ' '),
                  }),
                  new TextRun({
                    text: " | Type: ",
                    bold: true,
                  }),
                  new TextRun({
                    text: activity.type.replace(/_/g, ' '),
                  }),
                  new TextRun({
                    text: " | Priority: ",
                    bold: true,
                  }),
                  new TextRun({
                    text: activity.priority,
                  }),
                ],
                spacing: { after: 120 },
              }),

              ...(activity.dueDate ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "Due Date: ",
                      bold: true,
                    }),
                    new TextRun({
                      text: activity.dueDate.toLocaleDateString(),
                    }),
                  ],
                  spacing: { after: 120 },
                }),
              ] : []),

              ...(activity.grade ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "Grade: ",
                      bold: true,
                    }),
                    new TextRun({
                      text: activity.grade.toString(),
                    }),
                  ],
                  spacing: { after: 120 },
                }),
              ] : []),

              ...(activity.feedback ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "Feedback: ",
                      bold: true,
                    }),
                    new TextRun({
                      text: activity.feedback,
                    }),
                  ],
                  spacing: { after: 120 },
                }),
              ] : []),

              new Paragraph({
                children: [
                  new TextRun({
                    text: `Comments: ${activity._count.comments} | Created: ${activity.createdAt.toLocaleDateString()}`,
                    italics: true,
                    size: 18,
                  }),
                ],
                spacing: { after: 240 },
              }),
            ]).flat(),

            // KPIs and Deliverables
            ...(project.kpis ? [
              new Paragraph({
                children: [
                  new TextRun({
                    text: "KEY PERFORMANCE INDICATORS",
                    bold: true,
                    size: 20,
                  }),
                ],
                heading: HeadingLevel.HEADING_2,
                spacing: { after: 240 },
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: project.kpis,
                  }),
                ],
                spacing: { after: 240 },
              }),
            ] : []),

            ...(project.deliverables ? [
              new Paragraph({
                children: [
                  new TextRun({
                    text: "PROJECT DELIVERABLES",
                    bold: true,
                    size: 20,
                  }),
                ],
                heading: HeadingLevel.HEADING_2,
                spacing: { after: 240 },
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: project.deliverables,
                  }),
                ],
                spacing: { after: 240 },
              }),
            ] : []),

            // Footer
            new Paragraph({
              children: [
                new TextRun({
                  text: `Report generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`,
                  italics: true,
                  size: 16,
                  color: "666666",
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { before: 480 },
            }),
          ],
        },
      ],
    });

    return await Packer.toBuffer(doc);
  }

  static async generateProjectSummary(projectId: string): Promise<string> {
    const reportData = await this.getProjectReportData(projectId);
    if (!reportData) throw new Error("Project not found");

    const { project, creator, supervisor, activities, statistics } = reportData;

    return `
PROJECT SUMMARY REPORT
=====================

Project: ${project.title}
Status: ${project.status.replace(/_/g, ' ')}
Student: ${creator.firstName} ${creator.lastName} (${creator.profile?.regNumber || 'N/A'})
Supervisor: ${supervisor ? `${supervisor.firstName} ${supervisor.lastName}` : 'Not assigned'}

Statistics:
- Total Activities: ${statistics.totalActivities}
- Completed: ${statistics.completedActivities} (${statistics.progressPercentage.toFixed(1)}%)
- In Progress: ${statistics.inProgressActivities}
- Pending: ${statistics.pendingActivities}
${statistics.averageGrade ? `- Average Grade: ${statistics.averageGrade.toFixed(2)}` : ''}

Grades:
- Title Defense: ${project.titleDefenseGrade || 'Not graded'}
- Mid Defense: ${project.midDefenseGrade || 'Not graded'}
- Final Defense: ${project.finalDefenseGrade || 'Not graded'}
- Practical: ${project.practicalGrade || 'Not graded'}

Generated: ${new Date().toLocaleString()}
    `;
  }

  /**
   * Generate PDF report from HTML content
   */
  static async generatePDFReport(projectId: string): Promise<Buffer> {
    const reportData = await this.getProjectReportData(projectId);
    
    if (!reportData) {
      throw new Error("Project not found");
    }

    const htmlContent = this.generateHTMLReport(reportData);
    
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    try {
      const page = await browser.newPage();
      await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
      
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '1in',
          right: '1in',
          bottom: '1in',
          left: '1in'
        },
        displayHeaderFooter: true,
        headerTemplate: `
          <div style="font-size: 10px; margin: 0 auto; width: 100%; text-align: center;">
            <span>${reportData.project.title} - Project Report</span>
          </div>
        `,
        footerTemplate: `
          <div style="font-size: 10px; margin: 0 auto; width: 100%; text-align: center;">
            <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span> | Generated on ${new Date().toLocaleDateString()}</span>
          </div>
        `
      });
      
      return Buffer.from(pdfBuffer);
    } finally {
      await browser.close();
    }
  }

  /**
   * Generate HTML content for PDF conversion
   */
  private static generateHTMLReport(data: ProjectReportData): string {
    const { project, activities, members, statistics } = data;

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${project.title} - Project Report</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            text-align: center;
            border-bottom: 3px solid #2563eb;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .header h1 {
            color: #1d4ed8;
            margin: 0;
            font-size: 2.5em;
        }
        .header p {
            color: #6b7280;
            margin: 10px 0;
            font-size: 1.1em;
        }
        .section {
            margin-bottom: 30px;
            page-break-inside: avoid;
        }
        .section h2 {
            color: #1e40af;
            border-bottom: 2px solid #e5e7eb;
            padding-bottom: 8px;
            margin-bottom: 15px;
        }
        .section h3 {
            color: #374151;
            margin-top: 20px;
            margin-bottom: 10px;
        }
        .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 20px;
        }
        .info-card {
            background: #f8fafc;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #3b82f6;
        }
        .info-card h4 {
            margin: 0 0 8px 0;
            color: #1e40af;
        }
        .info-card p {
            margin: 4px 0;
            color: #4b5563;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
            background: white;
        }
        th, td {
            border: 1px solid #d1d5db;
            padding: 12px;
            text-align: left;
        }
        th {
            background: #f3f4f6;
            font-weight: 600;
            color: #374151;
        }
        tr:nth-child(even) {
            background: #f9fafb;
        }
        .status {
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 0.875em;
            font-weight: 500;
        }
        .status.active { background: #dcfce7; color: #166534; }
        .status.completed { background: #dbeafe; color: #1e40af; }
        .status.inactive { background: #fee2e2; color: #dc2626; }
        .status.in-progress { background: #fef3c7; color: #92400e; }
        .status.pending { background: #e5e7eb; color: #374151; }
        .statistics {
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
            color: white;
            padding: 20px;
            border-radius: 12px;
            margin: 20px 0;
        }
        .statistics h3 {
            color: white;
            margin-top: 0;
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 15px;
            margin-top: 15px;
        }
        .stat-item {
            text-align: center;
            background: rgba(255, 255, 255, 0.1);
            padding: 15px;
            border-radius: 8px;
        }
        .stat-number {
            font-size: 2em;
            font-weight: bold;
            display: block;
        }
        .stat-label {
            font-size: 0.875em;
            opacity: 0.9;
        }
        .page-break {
            page-break-before: always;
        }
        @media print {
            body { margin: 0; }
            .page-break { page-break-before: always; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>${project.title}</h1>
        <p>Final Year Project Report</p>
        <p>Generated on ${new Date().toLocaleDateString()}</p>
    </div>

    <div class="section">
        <h2>Project Overview</h2>
        <div class="info-grid">
            <div class="info-card">
                <h4>Project Details</h4>
                <p><strong>Status:</strong> <span class="status ${project.status.toLowerCase().replace('_', '-')}">${project.status.replace('_', ' ').toUpperCase()}</span></p>
                <p><strong>SDG #:</strong> ${project.sdgNumber || 'Not specified'}</p>
                <p><strong>Created:</strong> ${project.createdAt}</p>
            </div>
            <div class="info-card">
                <h4>Team Information</h4>
                <p><strong>Project Members:</strong> ${members.length}</p>
                <p><strong>Supervisor:</strong> ${data.supervisor ? 'Assigned' : 'Not assigned'}</p>
                <p><strong>Co-Supervisor:</strong> ${data.coSupervisor ? 'Assigned' : 'Not assigned'}</p>
            </div>
        </div>
        <div class="info-card">
            <h4>Description</h4>
            <p>${project.description || 'No description provided'}</p>
        </div>
    </div>

    <div class="section">
        <h2>Team Members</h2>
        
        <h3>Project Members</h3>
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Registration Number</th>
                    <th>Department</th>
                </tr>
            </thead>
            <tbody>
                ${members.map((member: any) => `
                    <tr>
                        <td>${member.firstName} ${member.lastName}</td>
                        <td>${member.email}</td>
                        <td>${member.profile?.regNumber || 'N/A'}</td>
                        <td>${member.profile?.department || 'N/A'}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        ${data.supervisor ? `
        <h3>Supervisor</h3>
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Designation</th>
                    <th>Department</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>${data.supervisor.firstName} ${data.supervisor.lastName}</td>
                    <td>${data.supervisor.email}</td>
                    <td>${data.supervisor.profile?.designation || 'N/A'}</td>
                    <td>${data.supervisor.profile?.department || 'N/A'}</td>
                </tr>
            </tbody>
        </table>
        ` : ''}

        ${data.coSupervisor ? `
        <h3>Co-Supervisor</h3>
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Designation</th>
                    <th>Department</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>${data.coSupervisor.firstName} ${data.coSupervisor.lastName}</td>
                    <td>${data.coSupervisor.email}</td>
                    <td>${data.coSupervisor.profile?.designation || 'N/A'}</td>
                    <td>${data.coSupervisor.profile?.department || 'N/A'}</td>
                </tr>
            </tbody>
        </table>
        ` : ''}
    </div>

    <div class="section page-break">
        <h2>Activities Timeline</h2>
        <table>
            <thead>
                <tr>
                    <th>Activity</th>
                    <th>Type</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Grade</th>
                </tr>
            </thead>
            <tbody>
                ${activities.map((activity: any) => `
                    <tr>
                        <td>
                            <strong>${activity.title}</strong>
                            ${activity.description ? `<br><small>${activity.description}</small>` : ''}
                        </td>
                        <td>${activity.type}</td>
                        <td>${activity.dueDate ? new Date(activity.dueDate).toLocaleDateString() : 'No due date'}</td>
                        <td><span class="status ${activity.status.toLowerCase().replace('_', '-')}">${activity.status.replace('_', ' ')}</span></td>
                        <td>${activity.grade || 'Not graded'}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </div>

    <div class="section">
        <h2>Project Statistics</h2>
        <div class="statistics">
            <h3>Performance Overview</h3>
            <div class="stats-grid">
                <div class="stat-item">
                    <span class="stat-number">${statistics.totalActivities}</span>
                    <span class="stat-label">Total Activities</span>
                </div>
                <div class="stat-item">
                    <span class="stat-number">${statistics.completedActivities}</span>
                    <span class="stat-label">Completed</span>
                </div>
                <div class="stat-item">
                    <span class="stat-number">${statistics.progressPercentage.toFixed(1)}%</span>
                    <span class="stat-label">Progress</span>
                </div>
                ${statistics.averageGrade ? `
                <div class="stat-item">
                    <span class="stat-number">${statistics.averageGrade.toFixed(2)}</span>
                    <span class="stat-label">Average Grade</span>
                </div>
                ` : ''}
            </div>
        </div>
    </div>

    <div class="section">
        <h2>Defense Grades</h2>
        <table>
            <thead>
                <tr>
                    <th>Defense Type</th>
                    <th>Grade</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Title Defense</td>
                    <td>${project.titleDefenseGrade || 'Not graded'}</td>
                    <td>${project.titleDefenseGrade ? 'Completed' : 'Pending'}</td>
                </tr>
                <tr>
                    <td>Mid Defense</td>
                    <td>${project.midDefenseGrade || 'Not graded'}</td>
                    <td>${project.midDefenseGrade ? 'Completed' : 'Pending'}</td>
                </tr>
                <tr>
                    <td>Final Defense</td>
                    <td>${project.finalDefenseGrade || 'Not graded'}</td>
                    <td>${project.finalDefenseGrade ? 'Completed' : 'Pending'}</td>
                </tr>
                <tr>
                    <td>Practical</td>
                    <td>${project.practicalGrade || 'Not graded'}</td>
                    <td>${project.practicalGrade ? 'Completed' : 'Pending'}</td>
                </tr>
            </tbody>
        </table>
    </div>

    <div class="section">
        <h2>Report Summary</h2>
        <div class="info-card">
            <p>This comprehensive project report was generated automatically and includes all available project data as of ${new Date().toLocaleDateString()}. The report covers project overview, team composition, activity progress, grading information, and supervision records.</p>
            <p><strong>Generated by:</strong> FYP Management System</p>
            <p><strong>Report Date:</strong> ${new Date().toLocaleString()}</p>
        </div>
    </div>
</body>
</html>
    `;
  }
}
