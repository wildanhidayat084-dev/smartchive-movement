import * as React from "react"
import { cn } from "./utils"

export interface LabelProps extends React.HTMLAttributes<HTMLLabelElement> {
  htmlFor?: string
}

function Label({ className, ...props }: LabelProps) {
  return (
    <label
      className={cn("text-sm font-medium text-slate-700", className)}
      {...props}
    />
  )
}

export { Label }