import { readFile, writeFile } from "node:fs/promises";

const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
const publicHeaders = config.headers.find(({ source }) => source === "/((?!api/).*)")?.headers;
if (!Array.isArray(publicHeaders) || !publicHeaders.some(({ key }) => key === "Content-Security-Policy")) {
  throw new Error("Missing canonical browser security headers.");
}
const headers = publicHeaders.map(({ key, value }) => {
  if (!/^[A-Za-z0-9-]+$/.test(key) || typeof value !== "string" || /[\r\n]/.test(value)) {
    throw new Error("Invalid public asset header.");
  }
  return `  ${key}: ${value}`;
});
await writeFile(new URL("../dist/_headers", import.meta.url), `/*\n${headers.join("\n")}\n`, "utf8");
