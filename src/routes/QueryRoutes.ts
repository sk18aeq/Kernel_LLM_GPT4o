import express from "express";
import { QueryParser } from "../services/QueryParser";
import { QueryHandler } from "../services/QueryHandler";
import { CompanyIndexBuilder } from "../services/CompanyIndex";
import { DataLoader } from "../services/DataLoader";
import { LLMService } from "../services/LLMService";

export function createQueryRouter() {
  const router = express.Router();

  // load CSV to arrays
  const people = DataLoader.loadPeople();
  const jobs = DataLoader.loadJobs();
  const accounts = DataLoader.loadAccounts();
  
  // build the index by the account_url
  const companyIndex = new CompanyIndexBuilder(people, jobs, accounts);

  // get LLM servce
  const llmService = new LLMService(process.env.OPENAI_API_KEY || "");
  
  // get handler to parse the response into more refined
  const handler = new QueryHandler(companyIndex, llmService);

  // post query
  router.post("/", async (req, res) => {
    const { question } = req.body;
    if (!question)
      return res.status(400).json({ error: "Question is required" });
    // read only query params in the form of 
    // {type: "count_by_country", company_hint: matchedParam[1],country: matchedParam[2]}
    const parsed = QueryParser.parse(question);

    try {
      const response = await handler.execute(parsed, question);
      res.json(response);
    } catch (err: any) {
      res.status(422).json({ error: err.message });
    }
  });

  return router;
}
