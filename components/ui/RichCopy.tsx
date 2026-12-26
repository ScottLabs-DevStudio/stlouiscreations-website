import { Fragment } from "react";
import TextLink from "@/components/ui/TextLink";
import type { CopySegment } from "@/lib/material-content";

/** Renders a paragraph of plain-text and inline-link segments. */
export default function RichCopy({ segments }: { segments: CopySegment[] }) {
  return (
    <>
      {segments.map((segment, i) =>
        typeof segment === "string" ? (
          <Fragment key={i}>{segment}</Fragment>
        ) : (
          <TextLink key={i} href={segment.href}>
            {segment.label}
          </TextLink>
        )
      )}
    </>
  );
}
