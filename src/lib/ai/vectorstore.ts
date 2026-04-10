import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import fs from "fs";
import path from "path";

const KNOWLEDGE_DIR = path.join(process.cwd(), "src/lib/ai/knowledge");
const TOP_K = 5;

// ---------------------------------------------------------------------------
// Document loading
// ---------------------------------------------------------------------------

async function buildDocuments(): Promise<Document[]> {
  const files = fs
    .readdirSync(KNOWLEDGE_DIR)
    .filter((f) => f.endsWith(".md"));

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 600,
    chunkOverlap: 80,
    separators: ["\n## ", "\n### ", "\n\n", "\n", " "],
  });

  const allDocs: Document[] = [];

  for (const file of files) {
    const content = fs.readFileSync(
      path.join(KNOWLEDGE_DIR, file),
      "utf-8"
    );
    const source = file.replace(".md", "");
    const docs = await splitter.createDocuments([content], [{ source }]);
    allDocs.push(...docs);
  }

  console.log(`[vectorstore] loaded ${allDocs.length} chunks from ${files.length} files`);
  return allDocs;
}

// ---------------------------------------------------------------------------
// Keyword retrieval (BM25-inspired)
// Swap this function for a MemoryVectorStore similarity search once a
// Voyage AI or OpenAI embeddings key is available — nothing else changes.
// ---------------------------------------------------------------------------

function scoreDocument(doc: Document, query: string): number {
  const terms = query
    .toLowerCase()
    .split(/\W+/)
    .filter((t) => t.length > 2);

  const text = doc.pageContent.toLowerCase();
  let score = 0;

  for (const term of terms) {
    const matches = text.match(new RegExp(term, "g"));
    if (matches) {
      // Logarithmic term frequency — diminishing returns on repetition
      score += Math.log(1 + matches.length);
    }
  }

  // faq and black42 chunks carry useful framing context — slight boost
  if (
    doc.metadata.source === "faq" ||
    doc.metadata.source === "black42"
  ) {
    score += 0.4;
  }

  return score;
}

// ---------------------------------------------------------------------------
// Singleton — built once per server process lifetime
// ---------------------------------------------------------------------------

let _documents: Document[] | null = null;

async function getDocuments(): Promise<Document[]> {
  if (!_documents) {
    _documents = await buildDocuments();
  }
  return _documents;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Retrieve the most relevant knowledge chunks for a given query.
 * Returns a formatted string ready to inject into the system prompt.
 */
export async function retrieveContext(query: string): Promise<string> {
  const docs = await getDocuments();

  const ranked = docs
    .map((doc) => ({ doc, score: scoreDocument(doc, query) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_K);

  return ranked
    .map(({ doc }) => `[${doc.metadata.source}]\n${doc.pageContent.trim()}`)
    .join("\n\n---\n\n");
}
