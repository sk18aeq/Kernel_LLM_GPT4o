import dotenv from "dotenv";
import express from "express";
import { createQueryRouter } from "./routes/QueryRoutes";

dotenv.config();

const app = express();
app.use(express.json());

app.use("/query", createQueryRouter());

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
