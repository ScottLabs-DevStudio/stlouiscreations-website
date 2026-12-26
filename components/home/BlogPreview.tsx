import Link from "next/link";
import FadeUpSection from "@/components/ui/FadeUpSection";
import SectionLabel from "@/components/ui/SectionLabel";
import AnimatedHeading from "@/components/ui/AnimatedHeading";
import { getHomeBlogPreviewPosts } from "@/lib/blog-posts";

export default function BlogPreview() {
  const posts = getHomeBlogPreviewPosts();

  return (
    <section className="py-24 md:py-28 bg-surface">
      <div className="max-w-7xl mx-auto px-6">
        <FadeUpSection className="flex flex-col md:flex-row md:items-end md:justify-between mb-16">
          <div>
            <SectionLabel>Studio Notes</SectionLabel>
            <AnimatedHeading
              text="Insights & Ideas"
              as="h2"
              className="font-display text-3xl md:text-[2.5rem] md:leading-tight font-extrabold tracking-tight mt-4"
            />
          </div>
          <Link
            href="/blog"
            className="mt-4 md:mt-0 text-primary text-sm font-display font-bold hover:text-primary-hover"
          >
            View All Posts &rarr;
          </Link>
        </FadeUpSection>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {posts.map((post, i) => (
            <FadeUpSection key={post.slug} delay={i * 0.1}>
              <Link href={`/blog/${post.slug}`} className="group block">
                <div className="rounded-card bg-background border border-border p-8 shadow-card hover:border-primary transition-colors duration-200 h-full">
                  <time className="text-muted text-xs font-display uppercase tracking-wider">
                    {new Intl.DateTimeFormat("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      timeZone: "UTC",
                    }).format(new Date(post.date))}
                  </time>
                  <h3 className="font-display text-lg font-bold mt-3 mb-3 group-hover:text-primary transition-colors leading-tight">
                    {post.title}
                  </h3>
                  <p className="text-muted text-sm leading-relaxed">
                    {post.excerpt}
                  </p>
                  <span className="inline-flex items-center gap-2 text-primary text-sm font-display font-bold mt-6 group-hover:gap-3 transition-all">
                    Read More
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3 h-3">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                    </svg>
                  </span>
                </div>
              </Link>
            </FadeUpSection>
          ))}
        </div>
      </div>
    </section>
  );
}
