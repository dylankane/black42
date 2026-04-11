import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import fs from "fs";
import path from "path";

const KNOWLEDGE_DIR = path.join(process.cwd(), "src/lib/ai/knowledge");
const TOP_K = 5;
const MODEL = "voyage-3-lite";
const VOYAGE_URL = "https://api.voyageai.com/v1/embeddings";

type EmbeddedChunk = {
  doc: Document;
  embedding: number[];
};

// ---------------------------------------------------------------------------
// Voyage AI REST call — no SDK, no module compatibility issues
// ---------------------------------------------------------------------------

async function embed(inputs: string[]): Promise<number[][]> {
  const res = await fetch(VOYAGE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.VOYAGE_API_KEY}`,
    },
    body: JSON.stringify({ input: inputs, model: MODEL }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`[vectorstore] Voyage API error ${res.status}: ${err}`);
  }

  const json = await res.json() as { data: { index: number; embedding: number[] }[] };
  // Sort by index to guarantee order matches input
  return json.data
    .sort((a, b) => a.index - b.index)
    .map((d) => d.embedding);
}

// ---------------------------------------------------------------------------
// Cosine similarity
// ---------------------------------------------------------------------------

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// ---------------------------------------------------------------------------
// Build store — load markdown, chunk, embed
// ---------------------------------------------------------------------------

async function buildStore(): Promise<EmbeddedChunk[]> {
  const files = fs.readdirSync(KNOWLEDGE_DIR).filter((f) => f.endsWith(".md"));

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 600,
    chunkOverlap: 80,
    separators: ["\n## ", "\n### ", "\n\n", "\n", " "],
  });

  const allDocs: Document[] = [];

  for (const file of files) {
    const content = fs.readFileSync(path.join(KNOWLEDGE_DIR, file), "utf-8");
    const source = file.replace(".md", "");
    const docs = await splitter.createDocuments([content], [{ source }]);
    allDocs.push(...docs);
  }

  const texts = allDocs.map((doc) => doc.pageContent);
  const embeddings = await embed(texts);

  const chunks: EmbeddedChunk[] = allDocs.map((doc, i) => ({
    doc,
    embedding: embeddings[i],
  }));

  console.log(`[vectorstore] ${chunks.length} chunks embedded from ${files.length} files`);
  return chunks;
}

// ---------------------------------------------------------------------------
// Singleton — built once per server process lifetime
// ---------------------------------------------------------------------------

let _store: EmbeddedChunk[] | null = null;

async function getStore(): Promise<EmbeddedChunk[]> {
  if (!_store) _store = await buildStore();
  return _store;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function retrieveContext(query: string): Promise<string> {
  const [store, [queryEmbedding]] = await Promise.all([
    getStore(),
    embed([query]),
  ]);

  const ranked = store
    .map((chunk) => ({ chunk, score: cosineSimilarity(queryEmbedding, chunk.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_K);

  return ranked
    .map(({ chunk }) => `[${chunk.doc.metadata.source}]\n${chunk.doc.pageContent.trim()}`)
    .join("\n\n---\n\n");
}
