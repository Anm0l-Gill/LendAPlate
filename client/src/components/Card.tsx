/* Card component - container for food listings, settings sections, admin panels, etc. */

import * as React from "react"
import { cn } from "@/lib/utils"

/* Main Card container - has rounded corners, borders, shadows, and smooth hover effects */
const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      /* Large rounded corners, subtle border, white background, smooth shadow transitions on hover */
      "rounded-2xl border-2 border-border/50 bg-card text-card-foreground shadow-lg hover:shadow-xl transition-shadow duration-300",
      className
    )}
    {...props}
  />
))
Card.displayName = "Card"

/* Card Header - top section of card, contains titles and descriptions */
const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
))
CardHeader.displayName = "CardHeader"

/* Card Title - main heading inside a card (e.g., "Fresh Bread Loaves") */
const CardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      /* Large, bold text for card titles */
      "text-xl font-bold leading-none tracking-tight text-foreground",
      className
    )}
    {...props}
  />
))
CardTitle.displayName = "CardTitle"

/* Card Description - subtitle or supporting text in card header */
const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
))
CardDescription.displayName = "CardDescription"

/* Card Content - main body area of the card, contains details like quantity, pickup time */
const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"

/* Card Footer - bottom section of card, usually contains action buttons like "Claim Item" */
const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex items-center p-6 pt-0", className)} {...props} />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
