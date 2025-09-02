"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Award, Edit, Save } from "lucide-react";
import { updateProjectGrade } from "@/lib/actions/project";
import { toast } from "sonner";

interface GradeData {
  titleDefenseGrade?: number;
  midDefenseGrade?: number;
  finalDefenseGrade?: number;
  practicalGrade?: number;
}

interface GradingManagementProps {
  projectId: string;
  currentGrades: GradeData;
  userRole: "TEACHER" | "ADMIN";
}

export function GradingManagement({ projectId, currentGrades, userRole }: GradingManagementProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedGradeType, setSelectedGradeType] = useState<string>("");
  const [gradeValue, setGradeValue] = useState<number | undefined>();
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const gradeTypes = [
    { value: "titleDefenseGrade", label: "Title Defense", current: currentGrades.titleDefenseGrade },
    { value: "midDefenseGrade", label: "Mid Defense", current: currentGrades.midDefenseGrade },
    { value: "finalDefenseGrade", label: "Final Defense", current: currentGrades.finalDefenseGrade },
    { value: "practicalGrade", label: "Practical Work", current: currentGrades.practicalGrade },
  ];

  const handleGradeSubmit = async () => {
    if (!selectedGradeType || gradeValue === undefined) {
      toast.error("Please select a grade type and enter a value");
      return;
    }

    if (gradeValue < 0 || gradeValue > 100) {
      toast.error("Grade must be between 0 and 100");
      return;
    }

    setIsSubmitting(true);
    try {
      await updateProjectGrade(projectId, {
        [selectedGradeType]: gradeValue,
      });
      toast.success("Grade updated successfully");
      setIsEditing(false);
      setSelectedGradeType("");
      setGradeValue(undefined);
      setFeedback("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update grade");
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateOverallGrade = () => {
    const grades = [
      currentGrades.titleDefenseGrade,
      currentGrades.midDefenseGrade,
      currentGrades.finalDefenseGrade,
      currentGrades.practicalGrade,
    ].filter((grade): grade is number => grade !== undefined && grade !== null);

    if (grades.length === 0) return null;
    return Math.round(grades.reduce((sum, grade) => sum + grade, 0) / grades.length);
  };

  const overallGrade = calculateOverallGrade();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center space-x-2">
            <Award className="h-5 w-5" />
            <span>Project Grading</span>
          </h3>
          <p className="text-sm text-muted-foreground">
            Manage project assessment and grading
          </p>
        </div>
        {userRole === "TEACHER" && (
          <Dialog open={isEditing} onOpenChange={setIsEditing}>
            <DialogTrigger asChild>
              <Button>
                <Edit className="mr-2 h-4 w-4" />
                Update Grades
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Update Project Grade</DialogTitle>
                <DialogDescription>
                  Select the assessment type and enter the grade.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="gradeType">Assessment Type</Label>
                  <Select value={selectedGradeType} onValueChange={setSelectedGradeType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select assessment type" />
                    </SelectTrigger>
                    <SelectContent>
                      {gradeTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label} {type.current !== undefined && `(Current: ${type.current}/100)`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="grade">Grade (0-100)</Label>
                  <Input
                    id="grade"
                    type="number"
                    min="0"
                    max="100"
                    value={gradeValue || ""}
                    onChange={(e) => setGradeValue(e.target.value ? parseInt(e.target.value) : undefined)}
                    placeholder="Enter grade"
                  />
                </div>
                <div>
                  <Label htmlFor="feedback">Feedback (Optional)</Label>
                  <Textarea
                    id="feedback"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Enter feedback for the student..."
                    rows={3}
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleGradeSubmit} disabled={isSubmitting}>
                    <Save className="mr-2 h-4 w-4" />
                    {isSubmitting ? "Saving..." : "Save Grade"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-4">
          {gradeTypes.slice(0, 2).map((type) => (
            <div key={type.value} className="flex justify-between items-center p-4 border rounded-lg">
              <span className="font-medium">{type.label}</span>
              <span className="text-xl font-bold">
                {type.current ? `${type.current}/100` : "Not Graded"}
              </span>
            </div>
          ))}
        </div>
        <div className="space-y-4">
          {gradeTypes.slice(2).map((type) => (
            <div key={type.value} className="flex justify-between items-center p-4 border rounded-lg">
              <span className="font-medium">{type.label}</span>
              <span className="text-xl font-bold">
                {type.current ? `${type.current}/100` : "Not Graded"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Overall Grade */}
      {overallGrade !== null && (
        <Card>
          <CardHeader>
            <CardTitle>Overall Performance</CardTitle>
            <CardDescription>
              Average of all graded assessments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-lg font-medium">Overall Grade</span>
              <div className="text-right">
                <div className="text-3xl font-bold">{overallGrade}/100</div>
                <div className="text-sm text-muted-foreground">
                  {overallGrade >= 90 ? "Excellent" :
                   overallGrade >= 80 ? "Very Good" :
                   overallGrade >= 70 ? "Good" :
                   overallGrade >= 60 ? "Satisfactory" :
                   "Needs Improvement"}
                </div>
              </div>
            </div>
            
            <div className="mt-4 space-y-2">
              {gradeTypes.map((type) => (
                type.current !== undefined && (
                  <div key={type.value} className="flex justify-between text-sm">
                    <span>{type.label}:</span>
                    <span className="font-medium">{type.current}/100</span>
                  </div>
                )
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
