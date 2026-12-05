import { useEffect, useState } from "react";
import { ArrowLeft, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { routes } from "@/config/routes.config";

type LegalDocumentId =
  | "privacy-policy"
  | "terms-and-conditions"
  | "disclaimer";

type DocumentBlock =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

type LegalDocument = {
  title: string;
  organization: string;
  lastUpdated: string;
  blocks: DocumentBlock[];
};

const documents: Record<
  LegalDocumentId,
  { source: string; pdf: string; filename: string }
> = {
  "privacy-policy": {
    source: "/documents/privacy-policy.md",
    pdf: "/documents/privacy-policy.pdf",
    filename: "Summit-Lab-Privacy-Policy.pdf",
  },
  "terms-and-conditions": {
    source: "/documents/terms-and-conditions.md",
    pdf: "/documents/terms-and-conditions.pdf",
    filename: "Summit-Lab-Terms-and-Conditions.pdf",
  },
  disclaimer: {
    source: "/documents/disclaimer.md",
    pdf: "/documents/disclaimer.pdf",
    filename: "Summit-Lab-Disclaimer.pdf",
  },
};

function parseDocument(source: string): LegalDocument {
  const lines = source.split(/\r?\n/);
  const titleIndex = lines.findIndex((line) => /^#\s+/.test(line));
  const title = titleIndex >= 0 ? lines[titleIndex].replace(/^#\s+/, "").trim() : "";
  const metadataLines = lines
    .map((line, index) => ({ line: line.trim(), index }))
    .filter(({ line, index }) => index > titleIndex && line);
  const organizationLine = metadataLines[0]?.line ?? "";
  const dateLine = metadataLines[1]?.line ?? "";
  const organization = organizationLine.match(/^\*\*(.+)\*\*$/)?.[1] ?? "";
  const lastUpdated = dateLine.match(/^\*\*Last Updated:\s*(.+)\*\*$/)?.[1] ?? "";

  if (!title || !organization || !lastUpdated) {
    throw new Error("The document is missing its title, organization, or last-updated date.");
  }

  const bodyLines = lines.slice(metadataLines[1].index + 1);
  const blocks: DocumentBlock[] = [];
  let paragraph: string[] = [];
  let listItems: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", text: paragraph.join(" ") });
      paragraph = [];
    }
  };
  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ type: "list", items: listItems });
      listItems = [];
    }
  };

  for (const line of bodyLines) {
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = trimmed.match(/^(#{2,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      blocks.push({
        type: "heading",
        level: heading[1].length as 2 | 3,
        text: heading[2],
      });
      continue;
    }

    const listItem = trimmed.match(/^-\s+(.+)$/);
    if (listItem) {
      flushParagraph();
      listItems.push(listItem[1]);
      continue;
    }

    flushList();
    paragraph.push(trimmed);
  }

  flushParagraph();
  flushList();

  return { title, organization, lastUpdated, blocks };
}

function renderInlineText(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    const bold = part.match(/^\*\*(.+)\*\*$/);
    return bold ? <strong key={index}>{bold[1]}</strong> : part;
  });
}

function DocumentContent({ blocks }: { blocks: DocumentBlock[] }) {
  return (
    <div className="space-y-5 text-[0.98rem] leading-7 text-[#3B403C] sm:text-base">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return block.level === 2 ? (
            <h2
              key={index}
              className="pt-4 text-xl font-bold leading-snug text-[#183B2B] sm:text-2xl"
            >
              {renderInlineText(block.text)}
            </h2>
          ) : (
            <h3
              key={index}
              className="pt-2 text-lg font-semibold leading-snug text-[#183B2B]"
            >
              {renderInlineText(block.text)}
            </h3>
          );
        }

        if (block.type === "list") {
          return (
            <ul key={index} className="list-disc space-y-2 pl-6 marker:text-[#168447]">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="pl-1">
                  {renderInlineText(item)}
                </li>
              ))}
            </ul>
          );
        }

        return <p key={index}>{renderInlineText(block.text)}</p>;
      })}
    </div>
  );
}

export function LegalDocumentPage({
  documentId,
}: {
  documentId: LegalDocumentId;
}) {
  const [document, setDocument] = useState<LegalDocument | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const documentInfo = documents[documentId];

  useEffect(() => {
    const controller = new AbortController();
    setDocument(null);
    setLoadError(null);

    fetch(documentInfo.source, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Unable to load the document (${response.status}).`);
        }
        return response.text();
      })
      .then((source) => parseDocument(source))
      .then((loadedDocument) => setDocument(loadedDocument))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Failed to load legal document:", error);
        setLoadError(
          error instanceof Error
            ? error.message
            : "An unexpected error occurred while loading this document."
        );
      });

    return () => controller.abort();
  }, [documentInfo.source]);

  return (
    <main className="legal-document-page flex-1 bg-[#F7FAF6] px-4 py-10 sm:px-6 sm:py-14 print:bg-white print:px-0 print:py-0">
      <div className="mx-auto max-w-4xl">
        <div className="legal-document-actions flex flex-wrap items-center justify-between gap-4 print:hidden">
          <Link
            to={routes.home}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-[#183B2B] transition-colors hover:bg-[#E9F1E8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447]"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to website
          </Link>
          <a
            href={documentInfo.pdf}
            download={documentInfo.filename}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#168447] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#126C39] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447]"
          >
            <Download aria-hidden="true" className="size-4" />
            Download PDF
          </a>
        </div>

        <article className="mt-6 rounded-2xl bg-white px-5 py-8 shadow-sm ring-1 ring-[#183B2B]/10 sm:px-10 sm:py-11 print:mt-0 print:rounded-none print:px-0 print:py-0 print:shadow-none print:ring-0">
          {loadError ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm leading-6 text-red-800"
            >
              <h1 className="font-semibold">Document unavailable</h1>
              <p className="mt-1">{loadError}</p>
            </div>
          ) : document ? (
            <>
              <header className="mb-8 border-b border-[#E5EAE6] pb-6 sm:mb-10 sm:pb-8">
                <h1 className="page-title mt-3 text-[#183B2B]">
                  {document.title}
                </h1>
                <p className="mt-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#168447] print:tracking-normal">
                  {document.organization}
                </p>
                <p className="mt-4 text-sm text-[#626B65]">
                  Last updated: <time>{document.lastUpdated}</time>
                </p>
              </header>
              <DocumentContent blocks={document.blocks} />
            </>
          ) : (
            <p role="status" className="py-12 text-center text-[#626B65]">
              Loading document…
            </p>
          )}
        </article>
      </div>
    </main>
  );
}
