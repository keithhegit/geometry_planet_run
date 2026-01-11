import { cp, mkdir, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const projectRoot = process.cwd();
const distDir = path.join(projectRoot, "dist");

const shouldExcludeTopLevelEntry = (entryName) =>
  entryName === "dist" ||
  entryName === "node_modules" ||
  entryName === ".git" ||
  entryName === "package.json" ||
  entryName === "package-lock.json" ||
  entryName === "build.mjs" ||
  entryName === ".gitignore" ||
  entryName === ".DS_Store";

const ensureEmptyDir = async (dirPath) => {
  await rm(dirPath, { recursive: true, force: true });
  await mkdir(dirPath, { recursive: true });
};

const copyTopLevelEntries = async () => {
  const entries = await readdir(projectRoot);
  for (const entry of entries) {
    if (shouldExcludeTopLevelEntry(entry)) continue;

    const from = path.join(projectRoot, entry);
    const to = path.join(distDir, entry);
    const entryStat = await stat(from);

    if (entryStat.isDirectory()) {
      await cp(from, to, { recursive: true, force: true });
      continue;
    }

    if (entryStat.isFile()) {
      await cp(from, to, { force: true });
    }
  }
};

await ensureEmptyDir(distDir);
await copyTopLevelEntries();
