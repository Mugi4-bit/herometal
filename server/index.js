import cors from "cors";
import express from "express";
import multer from "multer";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getDeepnestStatus, runDeepnestJob } from "./deepnestEngine.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT || 8787);
const dataDir = join(__dirname, "data");
const uploadDir = join(__dirname, "uploads");
const quotesFile = join(dataDir, "quotes.json");

mkdirSync(dataDir, { recursive: true });
mkdirSync(uploadDir, { recursive: true });
if (!existsSync(quotesFile)) writeFileSync(quotesFile, "[]", "utf8");

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 12 * 1024 * 1024 }
});

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_request, response) => {
  response.json({ ok: true, name: "HeroMetal API", deepnest: getDeepnestStatus() });
});

app.post("/api/nest", (request, response) => {
  try {
    const result = runDeepnestJob(request.body || {});
    response.json(result);
  } catch (error) {
    response.status(422).json({ error: error.message || "Nesting job failed." });
  }
});

app.get("/api/quotes", (_request, response) => {
  response.json(readQuotes());
});

app.post("/api/quotes", (request, response) => {
  const quote = {
    id: request.body.id || `HM-${Date.now().toString().slice(-6)}`,
    createdAt: request.body.createdAt || new Date().toISOString(),
    status: request.body.status || "Шинэ",
    name: clean(request.body.name),
    phone: clean(request.body.phone),
    notes: clean(request.body.notes),
    fileName: clean(request.body.fileName),
    thickness: clean(request.body.thickness),
    quantity: Number(request.body.quantity || 1),
    sheets: Number(request.body.sheets || 0),
    scrap: Number(request.body.scrap || 0),
    usedArea: Number(request.body.usedArea || 0),
    total: Number(request.body.total || 0)
  };

  const quotes = [quote, ...readQuotes()];
  writeFileSync(quotesFile, JSON.stringify(quotes, null, 2), "utf8");
  response.status(201).json(quote);
});

app.post("/api/uploads", upload.single("file"), (request, response) => {
  if (!request.file) {
    response.status(400).json({ error: "Файл илгээгдээгүй байна." });
    return;
  }

  response.status(201).json({
    id: request.file.filename,
    originalName: request.file.originalname,
    size: request.file.size,
    path: request.file.path
  });
});

app.listen(port, () => {
  console.log(`HeroMetal API listening on http://localhost:${port}`);
});

function readQuotes() {
  try {
    return JSON.parse(readFileSync(quotesFile, "utf8"));
  } catch {
    return [];
  }
}

function clean(value) {
  return String(value || "").trim().slice(0, 1000);
}
