import "server-only";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export type UnitAdminAccount = {
  id: string;
  name: string;
  loginId: string;
  position: string;
  unitType: string;
  unitName: string;
  status: "active" | "suspended";
  passwordSalt: string;
  passwordHash: string;
  lastActive: string;
};

export type MembershipApplication = {
  id: string;
  name: string;
  phone: string;
  email: string;
  institution: string;
  unitType: string;
  unitName: string;
  message: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
  updatedAt: string;
};

type MembershipData = { admins: UnitAdminAccount[]; applications: MembershipApplication[] };
const dataPath = path.join(process.cwd(), ".data", "membership.json");
let writeQueue: Promise<void> = Promise.resolve();

async function readData(): Promise<MembershipData> {
  try {
    const parsed: unknown = JSON.parse(await readFile(dataPath, "utf8"));
    if (!parsed || typeof parsed !== "object") throw new Error("Membership data file is invalid.");
    const data = parsed as Partial<MembershipData>;
    if (!Array.isArray(data.admins) || !Array.isArray(data.applications)) throw new Error("Membership data file is invalid.");
    return { admins: data.admins, applications: data.applications };
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return { admins: [], applications: [] };
    throw error;
  }
}

async function writeData(data: MembershipData) {
  await mkdir(path.dirname(dataPath), { recursive: true });
  const temporaryPath = `${dataPath}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(data), { encoding: "utf8", mode: 0o600 });
  await rename(temporaryPath, dataPath);
}

export async function updateMembershipData<T>(update: (data: MembershipData) => { data: MembershipData; result: T }): Promise<T> {
  let resolveResult!: (value: T) => void;
  let rejectResult!: (reason: unknown) => void;
  const result = new Promise<T>((resolve, reject) => { resolveResult = resolve; rejectResult = reject; });
  writeQueue = writeQueue.then(async () => {
    try {
      const current = await readData();
      const next = update(current);
      await writeData(next.data);
      resolveResult(next.result);
    } catch (error) {
      rejectResult(error);
    }
  });
  return result;
}

export async function readMembershipData() {
  await writeQueue;
  return readData();
}

export function hashUnitAdminPassword(password: string, salt = randomBytes(16).toString("hex")) {
  return { salt, hash: scryptSync(password, salt, 64).toString("hex") };
}

export function verifyUnitAdminPassword(password: string, salt: string, expectedHash: string) {
  const actual = Buffer.from(hashUnitAdminPassword(password, salt).hash, "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function publicUnitAdmin(account: UnitAdminAccount) {
  const { passwordSalt: _salt, passwordHash: _hash, ...safeAccount } = account;
  return safeAccount;
}
