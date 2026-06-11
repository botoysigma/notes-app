"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Tooltip } from "./Tooltip";

type Variant = "ghost" | "soft" | "solid";
type Size = "sm" | "md" | "lg";

interface IconButtonProps extends HTMLMotionProps<"button"> {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  active?: boolean;
  tooltip?: string;
  shortcut?: string;
  tooltipSide?: "top" | "bottom" | "left" | "right";
}

const sizes: Record<Size, string> = {
  sm: "h-7 w-7 rounded-lg [&_svg]:size-4",
  md: "h-9 w-9 rounded-xl [&_svg]:size-[18px]",
  lg: "h-11 w-11 rounded-2xl [&_svg]:size-5",
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    {
      children,
      className,
      variant = "ghost",
      size = "md",
      active = false,
      tooltip,
      shortcut,
      tooltipSide = "top",
      ...props
    },
    ref,
  ) {
    const variants: Record<Variant, string> = {
      ghost: cn(
        "text-ink-muted hover:bg-ink/[0.06] hover:text-ink",
        active && "bg-accent-soft text-accent hover:bg-accent-soft",
      ),
      soft: cn(
        "bg-ink/[0.05] text-ink-muted hover:bg-ink/[0.09] hover:text-ink",
        active && "bg-accent-soft text-accent",
      ),
      solid: "bg-accent text-white shadow-soft hover:brightness-105",
    };

    const btn = (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.9 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className={cn(
          "inline-flex flex-none items-center justify-center transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:opacity-40",
          sizes[size],
          variants[variant],
          className,
        )}
        {...props}
      >
        {children}
      </motion.button>
    );

    if (!tooltip) return btn;
    return (
      <Tooltip label={tooltip} shortcut={shortcut} side={tooltipSide}>
        {btn}
      </Tooltip>
    );
  },
);
