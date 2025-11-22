/* Button component - reusable button with different styles and sizes */

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/* Define button style variants using class-variance-authority */
const buttonVariants = cva(
  /* Base styles - applied to all buttons: rounded corners, smooth transitions, focus rings, active scale effect */
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-95",
  {
    variants: {
      /* Different button styles for different purposes */
      variant: {
        /* Primary green button - used for main actions like "Sign In", "Create Listing" */
        default:
          "bg-primary text-primary-foreground shadow-md hover:bg-primary/90 hover:shadow-lg",
        /* Red button - used for delete/destructive actions */
        destructive:
          "bg-destructive text-destructive-foreground shadow-md hover:bg-destructive/90 hover:shadow-lg",
        /* Outline button - used for secondary actions like "Cancel", "Edit" */
        outline:
          "border-2 border-primary/20 bg-background shadow-sm hover:bg-accent hover:border-primary/40 hover:text-accent-foreground hover:shadow-md",
        /* Soft background button - used for less important actions */
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80 hover:shadow-md",
        /* No background - used for subtle actions in nav and header */
        ghost: "hover:bg-accent hover:text-accent-foreground",
        /* Link style - looks like a text link */
        link: "text-primary underline-offset-4 hover:underline",
      },
      /* Different button sizes for different contexts */
      size: {
        default: "h-10 px-5 py-2.5",
        sm: "h-9 rounded-lg px-3 text-xs",
        lg: "h-11 rounded-xl px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    /* Default styling when no variant or size is specified */
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/* Button component props - extends standard HTML button with variant and size options */
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean /* If true, renders as child element instead of button (for links) */
}

/* Main Button component - used throughout the app for all clickable actions */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    /* If asChild is true, use Slot to render as child, otherwise render as button */
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
