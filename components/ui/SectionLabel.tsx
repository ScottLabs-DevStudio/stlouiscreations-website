import { cn } from "@/lib/utils";

interface SectionLabelProps {
  children: React.ReactNode;
  className?: string;
}

export default function SectionLabel({ children, className }: SectionLabelProps) {
  return (
    <span
      className={cn(
        "text-primary text-[13px] font-display uppercase tracking-[0.12em] font-extrabold",
        className
      )}
    >
      {children}
    </span>
  );
}
