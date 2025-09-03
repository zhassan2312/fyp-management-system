"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  Award, 
  TrendingUp, 
  Calendar,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  Download,
  BarChart3
} from "lucide-react";
import { format } from "date-fns";

interface Activity {
  id: string;
  title: string;
  type: string;
  grade: number | null;
  feedback: string | null;
  createdAt: Date;
  updatedAt: Date;
  isGradable: boolean;
}

interface GradeData {
  titleDefenseGrade: number | null;
  midDefenseGrade: number | null;
  finalDefenseGrade: number | null;
  practicalGrade: number | null;
}

interface ProjectGrades extends GradeData {
  updatedAt: string;
}

interface GradeViewerProps {
  projectId: string;
  projectTitle: string;
  activities: Activity[];
  projectGrades: ProjectGrades;
}

export function GradeViewer({ projectId, projectTitle, activities, projectGrades }: GradeViewerProps) {
  const [isLoading, setIsLoading] = useState(false);

  // Grade configurations with weights
  const gradeTypes = [
    { 
      key: "titleDefenseGrade" as keyof GradeData, 
      label: "Title Defense", 
      weight: 15,
      description: "Initial project defense and proposal presentation",
      icon: <FileText className="h-4 w-4" />
    },
    { 
      key: "midDefenseGrade" as keyof GradeData, 
      label: "Mid Defense", 
      weight: 25,
      description: "Mid-term progress evaluation and demonstration",
      icon: <BarChart3 className="h-4 w-4" />
    },
    { 
      key: "finalDefenseGrade" as keyof GradeData, 
      label: "Final Defense", 
      weight: 35,
      description: "Final project presentation and viva",
      icon: <Award className="h-4 w-4" />
    },
    { 
      key: "practicalGrade" as keyof GradeData, 
      label: "Practical Work", 
      weight: 25,
      description: "Implementation, documentation, and technical execution",
      icon: <TrendingUp className="h-4 w-4" />
    },
  ];

  // Calculate weighted overall grade
  const calculateOverallGrade = (): number | null => {
    const gradedAssessments = gradeTypes.filter(type => 
      projectGrades[type.key] !== null && projectGrades[type.key] !== undefined
    );

    if (gradedAssessments.length === 0) return null;

    // Calculate weighted average
    let totalWeightedScore = 0;
    let totalWeight = 0;

    gradedAssessments.forEach(type => {
      const grade = projectGrades[type.key]!;
      totalWeightedScore += (grade * type.weight) / 100;
      totalWeight += type.weight;
    });

    return Math.round((totalWeightedScore / totalWeight) * 100);
  };

  const overallGrade = calculateOverallGrade();

  // Get grade color based on score
  const getGradeColor = (grade: number | null): string => {
    if (grade === null) return "bg-gray-100 text-gray-600";
    if (grade >= 90) return "bg-green-100 text-green-800 border-green-200";
    if (grade >= 80) return "bg-blue-100 text-blue-800 border-blue-200";
    if (grade >= 70) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    if (grade >= 60) return "bg-orange-100 text-orange-800 border-orange-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  // Get grade status
  const getGradeStatus = (grade: number | null): { icon: React.ReactElement; text: string } => {
    if (grade === null) {
      return { icon: <Clock className="h-4 w-4" />, text: "Pending" };
    }
    if (grade >= 60) {
      return { icon: <CheckCircle className="h-4 w-4" />, text: "Passed" };
    }
    return { icon: <AlertCircle className="h-4 w-4" />, text: "Needs Improvement" };
  };

  // Get performance label
  const getPerformanceLabel = (grade: number | null): string => {
    if (grade === null) return "Not Graded";
    if (grade >= 90) return "Excellent";
    if (grade >= 80) return "Very Good";
    if (grade >= 70) return "Good";
    if (grade >= 60) return "Satisfactory";
    return "Needs Improvement";
  };

  // Filter graded activities
  const gradedActivities = activities.filter(activity => 
    activity.isGradable && activity.grade !== null
  );

  const pendingActivities = activities.filter(activity => 
    activity.isGradable && activity.grade === null
  );

  return (
    <div className="space-y-6">
      {/* Overall Grade Summary */}
      {overallGrade !== null && (
        <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center space-x-2 text-blue-900">
              <Award className="h-5 w-5" />
              <span>Overall Project Grade</span>
            </CardTitle>
            <CardDescription className="text-blue-700">
              Weighted average of all project assessments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-3xl font-bold text-blue-900">{overallGrade}/100</div>
                <div className="text-sm font-medium text-blue-700">
                  {getPerformanceLabel(overallGrade)}
                </div>
              </div>
              <div className="text-right">
                <Badge className={getGradeColor(overallGrade)}>
                  {getGradeStatus(overallGrade).text}
                </Badge>
                <div className="mt-2">
                  <Progress value={overallGrade} className="w-32 h-2" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Project Defense Grades */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Award className="h-5 w-5" />
            <span>Project Defense Grades</span>
          </CardTitle>
          <CardDescription>
            Your performance in project defenses and assessments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {gradeTypes.map((type) => {
              const grade = projectGrades[type.key];
              const status = getGradeStatus(grade);
              
              return (
                <div key={type.key} className="p-4 border rounded-lg hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      {type.icon}
                      <div>
                        <h4 className="font-medium text-sm">{type.label}</h4>
                        <p className="text-xs text-gray-500">Weight: {type.weight}%</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">
                        {grade ? `${grade}/100` : "—"}
                      </div>
                      <div className="flex items-center space-x-1 text-xs">
                        {status.icon}
                        <span className={grade ? "text-gray-600" : "text-amber-600"}>
                          {status.text}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mb-2">{type.description}</p>
                  {grade && (
                    <Progress value={grade} className="h-1" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Grade Calculation Breakdown */}
          {overallGrade !== null && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-sm mb-3 flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Grade Calculation</span>
              </h4>
              <div className="space-y-2 text-xs">
                {gradeTypes.map((type) => {
                  const grade = projectGrades[type.key];
                  if (grade === null) return null;
                  
                  const contribution = (grade * type.weight) / 100;
                  return (
                    <div key={type.key} className="flex justify-between">
                      <span>{type.label} ({type.weight}%):</span>
                      <span className="font-medium">
                        {grade} × {type.weight}% = {contribution.toFixed(1)} points
                      </span>
                    </div>
                  );
                })}
                <Separator className="my-2" />
                <div className="flex justify-between font-medium">
                  <span>Overall Grade:</span>
                  <span>{overallGrade}/100</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Grades */}
      {gradedActivities.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>Activity Grades</span>
            </CardTitle>
            <CardDescription>
              Grades from individual assignments and activities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {gradedActivities.map((activity) => (
                <div key={activity.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-medium">{activity.title}</h4>
                      <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                        <Calendar className="h-3 w-3" />
                        <span>Graded: {format(new Date(activity.updatedAt), "MMM dd, yyyy")}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">
                        {activity.grade}/100
                      </div>
                      <Badge className={getGradeColor(activity.grade)}>
                        {getPerformanceLabel(activity.grade)}
                      </Badge>
                    </div>
                  </div>
                  {activity.feedback && (
                    <div className="mt-3 p-3 bg-blue-50 rounded border-l-4 border-blue-200">
                      <p className="text-sm text-gray-700">
                        <strong>Feedback:</strong> {activity.feedback}
                      </p>
                    </div>
                  )}
                  <Progress value={activity.grade || 0} className="mt-3 h-1" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pending Activities */}
      {pendingActivities.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Pending Grading</span>
            </CardTitle>
            <CardDescription>
              Activities waiting for teacher evaluation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingActivities.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-3 border rounded-lg bg-amber-50">
                  <div>
                    <h4 className="font-medium text-sm">{activity.title}</h4>
                    <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                      <Calendar className="h-3 w-3" />
                      <span>Submitted: {format(new Date(activity.createdAt), "MMM dd, yyyy")}</span>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-amber-600 border-amber-200">
                    <Clock className="h-3 w-3 mr-1" />
                    Pending
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Grade History Summary */}
      {(gradedActivities.length > 0 || Object.values(projectGrades).some(g => g !== null)) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Grade Summary</span>
            </CardTitle>
            <CardDescription>
              Overview of your academic performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {Object.values(projectGrades).filter(g => g !== null).length}
                </div>
                <div className="text-sm text-gray-600">Defense Grades</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {gradedActivities.length}
                </div>
                <div className="text-sm text-gray-600">Activity Grades</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {overallGrade || "—"}
                </div>
                <div className="text-sm text-gray-600">Overall Grade</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Grades Message */}
      {gradedActivities.length === 0 && Object.values(projectGrades).every(g => g === null) && (
        <Card>
          <CardContent className="text-center py-12">
            <Award className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Grades Yet</h3>
            <p className="text-gray-500 mb-4">
              Your grades will appear here once your teacher has evaluated your work.
            </p>
            <p className="text-sm text-gray-400">
              Keep working on your project activities and prepare for your defenses!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
