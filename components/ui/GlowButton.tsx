"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface GlowButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "outline" | "ghost";
  className?: string;
  external?: boolean;
}

const variants = {
  primary:
    "bg-primary text-white shadow-cta hover:bg-primary-hover",
  outline:
    "border-[1.5px] border-primary bg-background text-primary hover:bg-tint",
  ghost:
    "border-[1.5px] border-border bg-background text-text hover:border-primary hover:text-primary",
};

export default function GlowButton({
  href,
  children,
  variant = "primary",
  className,
  external,
}: GlowButtonProps) {
  const classes = cn(
    "inline-flex min-h-[54px] items-center justify-center gap-2 rounded-button py-3 text-center px-6 font-display text-base font-bold transition-colors duration-200",
    variants[variant],
    className
  );

  const motionProps = {
    whileHover: { y: -1 },
    whileTap: { scale: 0.98 },
    transition: { type: "spring" as const, stiffness: 400, damping: 25 },
  };

  if (external) {
    return (
      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        {...motionProps}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <Link href={href} passHref legacyBehavior>
      <motion.a className={classes} {...motionProps}>
        {children}
      </motion.a>
    </Link>
  );
}
