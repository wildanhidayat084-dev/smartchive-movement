import * as React from "react"
import { cn } from "./utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'success' | 'warning' | 'destructive'
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        variant === 'default' && "bg-blue-100 text-blue-700",
        variant === 'success' && "bg-green-100 text-green-700",
        variant === 'warning' && "bg-yellow-100 text-yellow-700",
        variant === 'destructive' && "bg-red-100 text-red-700",
        className
      )}
      {...props}
    />
  )
}

export { Badge }