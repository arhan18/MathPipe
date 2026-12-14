import { MemoryStorage, SupabaseStorage, R2Storage, isR2Configured, type ObjectStorage } from "@mathpipe/storage";
import { getR2Binding } from "@/lib/r2-binding";

let memory: ObjectStorage | null = null;

export function getObjectStorage(): ObjectStorage {
  if (isR2Configured()) return new R2Storage();
  if (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL) {
    try {
      return new SupabaseStorage();
    } catch {
      // fall through to memory
    }
  }
  memory ??= new MemoryStorage();
  return memory;
}

export async function getStorageAsync(): Promise<ObjectStorage> {
  const r2 = await getR2Binding();
  if (r2) {
    return {
      put: async (key, body, options) => {
        await r2.put(key, body, options?.contentType ? { httpMetadata: { contentType: options.contentType } } : undefined);
        return { key, size: body.length };
      },
      get: async (key) => {
        const obj = await r2.get(key);
        if (!obj) throw Object.assign(new Error("not found: " + key), { code: "NOT_FOUND" });
        return new Uint8Array(await obj.arrayBuffer());
      },
      delete: async (key) => {
        await r2.delete(key);
      },
      exists: async (key) => {
        return (await r2.head(key)) !== null;
      },
      presignedDownloadUrl: () => {
        throw new Error("Use buildSignedFileUrl with native R2 binding");
      },
    };
  }
  return getObjectStorage();
}
