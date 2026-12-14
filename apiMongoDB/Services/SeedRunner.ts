import connectDatabase, { closeDatabase } from "./Database";
import { seedInitialDataIfEmpty } from "./SeedData";

const runSeed = async () => {
    try {
        await connectDatabase({ skipAutoSeed: true });
        const force = process.argv.includes("--force");
        const summary = await seedInitialDataIfEmpty(force);
        console.log(
            summary.seeded
                ? `Seeded ${summary.categoriesCount} categories and ${summary.productsCount} products.`
                : `Database already has ${summary.categoriesCount} categories and ${summary.productsCount} products (pass --force to re-seed).`
        );
    } catch (err) {
        console.error("Seed failed:", err);
        process.exitCode = 1;
    } finally {
        await closeDatabase();
    }
};

runSeed();
