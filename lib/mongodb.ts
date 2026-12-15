
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DB_NAME;

if (!uri) {
    throw new Error("Missing MONGODB_URI.");
}

if (!databaseName) {
    throw new Error("Missing MONGODB_DB_NAME.");
}

const globalForMongo = globalThis as typeof globalThis & {
    mongoClient?: MongoClient;
};

const client =
    globalForMongo.mongoClient ??
    new MongoClient(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
    });

if (process.env.NODE_ENV !== "production") {
    globalForMongo.mongoClient = client;
}

export const db = client.db(databaseName);
export { client };