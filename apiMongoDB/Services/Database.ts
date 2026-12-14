import mongoose from "mongoose";
import { AUTO_SEED, MONGO_URI, USE_MEMORY_DB } from "../config";
import { seedInitialDataIfEmpty } from "./SeedData";

let memoryServerInstance: { stop: () => Promise<unknown>; getUri: () => string } | null = null;
let usingMemoryDb = false;

export const isUsingMemoryDb = (): boolean => usingMemoryDb;

export interface ConnectDbOptions {
    uriOverride?: string;
    forceMemory?: boolean;
    skipAutoSeed?: boolean;
}

export default async function connectDatabase(options: ConnectDbOptions = {}): Promise<string> {
    try {
        let targetUri = options.uriOverride || MONGO_URI;
        const shouldUseMemory = options.forceMemory || (!options.uriOverride && USE_MEMORY_DB);

        if (shouldUseMemory) {
            const { MongoMemoryServer } = await import("mongodb-memory-server");
            const instance = await MongoMemoryServer.create();
            memoryServerInstance = instance;
            targetUri = instance.getUri();
            usingMemoryDb = true;
            console.log("[DB] Using zero-config in-memory MongoDB server.");
        } else {
            usingMemoryDb = false;
            console.log("[DB] Connecting to configured MONGO_URI...");
        }

        await mongoose.connect(targetUri);

        if (!options.skipAutoSeed && (AUTO_SEED || usingMemoryDb)) {
            const result = await seedInitialDataIfEmpty(false);
            if (result.seeded) {
                console.log(
                    `[DB] Auto-seeded ${result.categoriesCount} categories, ${result.productsCount} products & demo account (demo@ecommerce.dev / Demo@123).`
                );
            }
        }

        return targetUri;
    } catch (err) {
        console.error("[DB] Failed to connect to MongoDB:", err);
        throw err;
    }
}

export const closeDatabase = async (): Promise<void> => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
    if (memoryServerInstance) {
        await memoryServerInstance.stop();
        memoryServerInstance = null;
    }
};
