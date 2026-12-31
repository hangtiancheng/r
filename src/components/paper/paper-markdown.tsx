import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function PaperMarkdown({ source }: { source: string }) {
  if (!source.trim()) return null;
  return (
    <div className="mt-0.5 text-sm leading-5.5 text-(--paper-muted) in-[.resume-pdf]:leading-[19px] [&_:is(h1,h2,h3,h4,h5,h6)]:font-bold [&_:is(ol,ul)]:pl-[1.4em] [&_:is(p,ol,ul,li+li)]:my-0.5 in-[.resume-pdf]:[&_:is(p,ol,ul,li+li)]:my-px [&_:is(td,th)]:border [&_:is(td,th)]:px-1 [&_a]:text-primary [&_a:hover]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-2 [&_code]:text-[12.5px] [&_ol]:list-decimal [&_pre]:whitespace-pre-wrap [&_table]:w-full [&_table]:table-fixed [&_ul]:list-disc">
      <Markdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) =>
            href && /^(https?:\/\/|mailto:|tel:)/i.test(href) ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <>{children}</>
            ),
          img: ({ alt }) => <>{alt}</>,
        }}
      >
        {source}
      </Markdown>
    </div>
  );
}
