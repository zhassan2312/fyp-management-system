import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { ProjectReportGenerator } from "@/lib/report-generator";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  try {
    const params = await context.params;
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") || "word";

    const projectId = params.projectId;

    if (format === "word") {
      // Generate Word document
      const buffer = await ProjectReportGenerator.generateWordDocument(projectId);
      
      const reportData = await ProjectReportGenerator.getProjectReportData(projectId);
      const filename = `${reportData?.project.title.replace(/[^a-zA-Z0-9]/g, '_')}_Report.docx`;

      // Convert Buffer to Uint8Array for NextResponse
      const uint8Array = new Uint8Array(buffer);
      
      return new NextResponse(uint8Array, {
        status: 200,
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Content-Length": buffer.length.toString(),
        },
      });
    } else if (format === "pdf") {
      // Generate PDF document
      const buffer = await ProjectReportGenerator.generatePDFReport(projectId);
      
      const reportData = await ProjectReportGenerator.getProjectReportData(projectId);
      const filename = `${reportData?.project.title.replace(/[^a-zA-Z0-9]/g, '_')}_Report.pdf`;

      // Convert Buffer to Uint8Array for NextResponse
      const uint8Array = new Uint8Array(buffer);
      
      return new NextResponse(uint8Array, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Content-Length": buffer.length.toString(),
        },
      });
    } else if (format === "summary") {
      // Generate text summary
      const summary = await ProjectReportGenerator.generateProjectSummary(projectId);
      
      const reportData = await ProjectReportGenerator.getProjectReportData(projectId);
      const filename = `${reportData?.project.title.replace(/[^a-zA-Z0-9]/g, '_')}_Summary.txt`;

      return new NextResponse(summary, {
        status: 200,
        headers: {
          "Content-Type": "text/plain",
          "Content-Disposition": `attachment; filename="${filename}"`,
        },
      });
    } else {
      return NextResponse.json({ error: "Invalid format. Use 'word', 'pdf', or 'summary'" }, { status: 400 });
    }

  } catch (error) {
    console.error("Report generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate report" },
      { status: 500 }
    );
  }
}
