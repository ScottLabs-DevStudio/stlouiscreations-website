import type { ReactNode } from "react";
import FadeUpSection from "@/components/ui/FadeUpSection";
import { cn } from "@/lib/utils";

interface CtaPanelProps {
  heading: string;
  children: ReactNode;
  actions: ReactNode;
  className?: string;
}

/** Option A closing call to action: tinted card with a heading, copy, and buttons. */
export default function CtaPanel({ heading, children, actions, className }: CtaPanelProps) {
  return (
    <FadeUpSection
      className={cn(
        "rounded-card border border-border bg-tint px-6 py-12 text-center shadow-card md:px-12",
        className
      )}
    >
      <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-[2.5rem] md:leading-tight">
        {heading}
      </h2>
      <div className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted">
        {children}
      </div>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">{actions}</div>
    </FadeUpSection>
  );
}
