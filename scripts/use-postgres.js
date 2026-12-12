const fs = require("fs");
const path = require("path");

const prismaDir = path.join(__dirname, "..", "prisma");
const pgSchema = path.join(prismaDir, "schema.postgres.prisma");
const targetSchema = path.join(prismaDir, "schema.prisma");

fs.copyFileSync(pgSchema, targetSchema);
console.log("Switched prisma/schema.prisma to PostgreSQL provider for production.");
