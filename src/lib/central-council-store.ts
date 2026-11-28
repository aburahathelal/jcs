import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import centralCouncilSeed from "@/lib/central-council-seed.json";
import { canonicalCouncilPosition } from "@/lib/central-council-positions";

export type CentralLeader = {
  id: number;
  position: string;
  name: string;
  committeeName: string;
  phone: string;
  responsibility: string;
  photo: string;
};

const dataFile = path.join(process.cwd(), ".data", "central-council.json");
let writeQueue: Promise<void> = Promise.resolve();
const legacySeedCount = 37;

// Keep personal phone numbers out of the public repository seed. Administrators
// can add verified contact details through the protected council editor.
export const initialCentralLeaders = (centralCouncilSeed as CentralLeader[]).map((leader) => ({
  ...leader,
  phone: "",
}));

function leaderIdentity(leader: CentralLeader) {
  return `${leader.name.normalize("NFKC").trim()}|${leader.phone.replace(/\D/g, "")}`;
}

async function readData(): Promise<CentralLeader[]> {
  try {
    const parsed: unknown = JSON.parse(await readFile(dataFile, "utf8"));
    if (!Array.isArray(parsed)) throw new Error("Central council data file is invalid.");
    const leaders = (parsed as CentralLeader[]).map((leader) => ({
      ...leader,
      position: canonicalCouncilPosition(leader.position),
    }));
    const identities = new Set(leaders.map(leaderIdentity));
    let nextId = leaders.reduce((highest, leader) => Math.max(highest, leader.id), 0) + 1;
    let added = false;
    for (const leader of initialCentralLeaders.slice(legacySeedCount)) {
      const identity = leaderIdentity(leader);
      if (identities.has(identity)) continue;
      leaders.push({ ...leader, id: nextId++ });
      identities.add(identity);
      added = true;
    }
    if (added) await writeData(leaders);
    return leaders;
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return initialCentralLeaders;
    throw error;
  }
}

async function writeData(leaders: CentralLeader[]) {
  await mkdir(path.dirname(dataFile), { recursive: true });
  const temporaryPath = `${dataFile}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(leaders), { encoding: "utf8", mode: 0o600 });
  await rename(temporaryPath, dataFile);
}

export async function readCentralLeaders() {
  await writeQueue;
  return readData();
}

export async function updateCentralLeaders<T>(update: (leaders: CentralLeader[]) => { leaders: CentralLeader[]; result: T }): Promise<T> {
  let resolveResult!: (value: T) => void;
  let rejectResult!: (reason: unknown) => void;
  const result = new Promise<T>((resolve, reject) => { resolveResult = resolve; rejectResult = reject; });
  writeQueue = writeQueue.then(async () => {
    try {
      const current = await readData();
      const next = update(current);
      await writeData(next.leaders);
      resolveResult(next.result);
    } catch (error) {
      rejectResult(error);
    }
  });
  return result;
}
