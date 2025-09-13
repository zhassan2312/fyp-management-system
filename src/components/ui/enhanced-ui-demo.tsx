"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { LoadingSpinner, LoadingPage } from "@/components/ui/loading"
import { Skeleton, SkeletonCard, SkeletonText } from "@/components/ui/skeleton"
import { FadeIn, SlideIn, StaggerChildren, StaggerChild } from "@/components/ui/page-transitions"
import { NotificationContainer, useNotifications } from "@/components/ui/notifications"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Settings, Users, BarChart3, FileText, Plus, Edit, Trash2 } from "lucide-react"

export function EnhancedUIDemo() {
  const [isLoading, setIsLoading] = useState(false)
  const [showSkeleton, setShowSkeleton] = useState(false)
  const notifications = useNotifications()

  const handleAction = (action: string) => {
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      notifications.success(
        `${action} completed!`,
        `Your ${action.toLowerCase()} has been processed successfully.`
      )
    }, 2000)
  }

  const showSkeletonDemo = () => {
    setShowSkeleton(true)
    setTimeout(() => setShowSkeleton(false), 3000)
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      <NotificationContainer 
        notifications={notifications.notifications}
        onRemove={notifications.removeNotification}
      />

      {/* Header Section */}
      <FadeIn>
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Enhanced UI Components Demo
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Showcasing improved shadcn components with animations, better UX, and modern design patterns.
          </p>
        </div>
      </FadeIn>

      {/* Quick Actions */}
      <SlideIn direction="left">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Quick Actions
            </CardTitle>
            <CardDescription>
              Test the enhanced components and animations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => handleAction("Data Export")} disabled={isLoading}>
                {isLoading ? <LoadingSpinner size="sm" className="mr-2" /> : <FileText className="mr-2 h-4 w-4" />}
                Export Data
              </Button>
              
              <Button variant="outline" onClick={showSkeletonDemo}>
                <BarChart3 className="mr-2 h-4 w-4" />
                Show Loading States
              </Button>
              
              <Button variant="secondary" onClick={() => notifications.info("Info", "This is an info message")}>
                <Users className="mr-2 h-4 w-4" />
                Show Notification
              </Button>
              
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    Open Dialog
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Enhanced Dialog</DialogTitle>
                    <DialogDescription>
                      This dialog features smooth animations and improved UX patterns.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="demo-input">Demo Input</Label>
                      <Input id="demo-input" placeholder="Try typing here..." />
                    </div>
                    <div>
                      <Label htmlFor="demo-select">Demo Select</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose an option" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="option1">Option 1</SelectItem>
                          <SelectItem value="option2">Option 2</SelectItem>
                          <SelectItem value="option3">Option 3</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      </SlideIn>

      {/* Status Cards */}
      <StaggerChildren className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StaggerChild>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">24</div>
              <Badge variant="secondary" className="mt-2">+12% from last month</Badge>
            </CardContent>
          </Card>
        </StaggerChild>

        <StaggerChild>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1,234</div>
              <Badge variant="default" className="mt-2">+5% from last week</Badge>
            </CardContent>
          </Card>
        </StaggerChild>

        <StaggerChild>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">92%</div>
              <Badge variant="outline" className="mt-2">+2% improvement</Badge>
            </CardContent>
          </Card>
        </StaggerChild>
      </StaggerChildren>

      {/* Data Table or Skeleton */}
      <FadeIn delay={0.3}>
        <Card>
          <CardHeader>
            <CardTitle>Enhanced Data Table</CardTitle>
            <CardDescription>
              Features improved hover effects and animations
            </CardDescription>
          </CardHeader>
          <CardContent>
            {showSkeleton ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <SkeletonText variant="heading" className="w-48" />
                  <div className="flex gap-2">
                    <Skeleton className="h-9 w-20" />
                    <Skeleton className="h-9 w-24" />
                  </div>
                </div>
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex gap-4">
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <SkeletonText />
                        <SkeletonText className="w-3/4" />
                      </div>
                      <Skeleton className="h-8 w-16" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { name: "John Doe", status: "Active", role: "Student" },
                    { name: "Jane Smith", status: "Pending", role: "Teacher" },
                    { name: "Bob Johnson", status: "Active", role: "Admin" },
                    { name: "Alice Brown", status: "Inactive", role: "Student" },
                  ].map((user, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={user.status === "Active" ? "default" : 
                                  user.status === "Pending" ? "secondary" : "outline"}
                        >
                          {user.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{user.role}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </FadeIn>

      {/* Feature Showcase */}
      <SlideIn direction="right">
        <Card>
          <CardHeader>
            <CardTitle>Enhanced Features</CardTitle>
            <CardDescription>
              Key improvements made to the UI components
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h4 className="font-medium">Animations & Transitions</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Smooth hover effects with scale transforms</li>
                  <li>• Button shimmer effects and loading states</li>
                  <li>• Page transitions with Framer Motion</li>
                  <li>• Staggered animations for lists</li>
                </ul>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium">Improved UX</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Enhanced form validation feedback</li>
                  <li>• Better loading states and skeletons</li>
                  <li>• Improved focus and accessibility</li>
                  <li>• Toast notifications system</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </SlideIn>
    </div>
  )
}
