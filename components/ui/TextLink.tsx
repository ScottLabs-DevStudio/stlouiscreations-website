import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TextLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

/** In-body Cobalt text link. `mailto:` and `tel:` hrefs render a plain anchor. */
export default function TextLink({ href, children, className }: TextLinkProps) {
  const classes = cn(
    "font-semibold text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:text-primary-hover hover:decoration-primary-hover",
    className
  );

  if (/^(mailto|tel):/.test(href)) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
