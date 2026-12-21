import "dotenv/config";
import mysql from "mysql2/promise";
import { readFile } from "node:fs/promises";
const db = await mysql.createConnection({
  host: process.env.MYSQL_HOST,
  port: Number(process.env.MYSQL_PORT),
  user: process.env.MYSQL_USERNAME,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DBNAME,
  connectTimeout: 10000,
});
try {
  const [tables] = await db.query("SHOW TABLES LIKE 'rental_listings'");
  if (!tables.length)
    await db.query(
      await readFile(
        new URL("../db/migrations/019_rental_listings.sql", import.meta.url),
        "utf8",
      ),
    );
  console.log("Rental listings storage is ready.");
} finally {
  await db.end();
}
