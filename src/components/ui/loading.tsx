import * as React from "react"
import { cn } from "@/lib/utils"

interface LoadingSpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "default" | "lg"
  variant?: "default" | "primary" | "muted"
}

function LoadingSpinner({ 
  className, 
  size = "default", 
  variant = "default",
  ...props 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-4 w-4 border-2",
    default: "h-6 w-6 border-2", 
    lg: "h-8 w-8 border-[3px]"
  }
  
  const variantClasses = {
    default: "border-foreground/20 border-t-foreground",
    primary: "border-primary/20 border-t-primary",
    muted: "border-muted-foreground/20 border-t-muted-foreground"
  }
  
  return (
    <div
      className={cn(
        "animate-spin rounded-full border-solid",
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      {...props}
    />
  )
}

interface LoadingDotsProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "default" | "lg"
}

function LoadingDots({ className, size = "default", ...props }: LoadingDotsProps) {
  const sizeClasses = {
    sm: "h-1 w-1",
    default: "h-1.5 w-1.5",
    lg: "h-2 w-2"
  }
  
  return (
    <div className={cn("flex space-x-1", className)} {...props}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={cn(
            "bg-current rounded-full animate-pulse",
            sizeClasses[size]
          )}
          style={{
            animationDelay: `${i * 0.2}s`,
            animationDuration: "1s"
          }}
        />
      ))}
    </div>
  )
}

interface LoadingPageProps {
  title?: string
  description?: string
}

function LoadingPage({ title = "Loading...", description }: LoadingPageProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <LoadingSpinner size="lg" variant="primary" />
      <div className="text-center space-y-2">
        <h3 className="text-lg font-medium">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
    </div>
  )
}

export { LoadingSpinner, LoadingDots, LoadingPage }
