import express from "express";
import configureExpressApp from "./Services/ExpressApp";
import connectDatabase from "./Services/Database";
import { PORT } from "./config";

export const createServerApp = async () => {
    const app = express();
    await configureExpressApp(app);
    return app;
};

const startServer = async () => {
    try {
        await connectDatabase();
        const app = await createServerApp();

        app.listen(PORT, () => {
            console.log(`[Server] Ecommerce API running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("[Server] Startup failed:", error);
        process.exit(1);
    }
};

if (require.main === module) {
    startServer();
}
