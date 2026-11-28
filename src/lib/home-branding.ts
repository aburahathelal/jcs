import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export type HomeBranding = {
  logoImage: string;
  markImage: string;
  iconImages: Record<string, string>;
};

const dataDirectory = path.join(process.cwd(), ".data");
const dataFile = path.join(dataDirectory, "home-branding.json");

export async function readHomeBranding(): Promise<HomeBranding> {
  try {
    const contents = await readFile(dataFile, "utf8");
    const value: unknown = JSON.parse(contents);
    if (
      !value ||
      typeof value !== "object" ||
      typeof (value as HomeBranding).logoImage !== "string" ||
      typeof ((value as HomeBranding).markImage ?? "") !== "string" ||
      !((value as HomeBranding).iconImages && typeof (value as HomeBranding).iconImages === "object")
    ) {
      throw new Error("Saved home branding data has an invalid format.");
    }
    return { ...(value as HomeBranding), markImage: (value as HomeBranding).markImage ?? "" };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { logoImage: "", markImage: "", iconImages: {} };
    throw error;
  }
}

export async function writeHomeBranding(branding: HomeBranding): Promise<void> {
  await mkdir(dataDirectory, { recursive: true });
  const temporaryFile = path.join(dataDirectory, `home-branding.${randomUUID()}.tmp`);
  try {
    await writeFile(temporaryFile, JSON.stringify(branding), { encoding: "utf8", flag: "wx" });
    await rename(temporaryFile, dataFile);
  } catch (error) {
    const { unlink } = await import("node:fs/promises");
    await unlink(temporaryFile).catch(() => undefined);
    throw error;
  }
}
