import OpenAI from "openai";

export interface LLMQueryResult {
  interpretedQuery?: {
    type: "count_by_country" | "hiring_departments" | "dept_headcount";
    company_hint: string;
    country?: string;
    department?: string;
  };
  directAnswer?: string;
  reasoning?: string;
}

/**
 * LLMService
 * Handles interpretation of natural language queries via GPT-4o-mini.
 */
export class LLMService {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  /**
   * Attempts to interpret a free-form question into a structured query.
   */
  public async interpret(question: string): Promise<LLMQueryResult> {
    const prompt = `
You are a natural language query interpreter for a company insights API.

You will receive a user question about company data. 
Extract a structured representation from it, if possible.

Supported query types:
1. "count_by_country" -> question pattern: "How many employees does Company X have in [Country]?"
2. "hiring_departments" -> question pattern: "What departments is Company Z hiring in?"
3. "dept_headcount" -> question pattern: "How many people in the [Department] department does Company X currently have?"

Return a JSON object like:
{
  "interpretedQuery": {
    "type": "...",
    "company_hint": "...",
    "country": "...",
    "department": "..."
  },
  "reasoning": "short explanation"
}

Now interpret the question:
"${question}"
`;

    try {
      // Call OpenAI
      const completion = await this.client.chat.completions.create({
        model: "gpt-4o-mini",
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You are a helpful API query interpreter that responds ONLY in JSON.",
          },
          { role: "user", content: prompt },
        ],
      });
      const text = completion.choices[0]?.message?.content || "{}";
      // Safely parse model output
      try {
        return JSON.parse(text);
      } catch {
        return { directAnswer: text};
      }
    } catch (err) {
      console.error("LLM interpretation failed:", err);
      return { directAnswer: "LLM interpretation error" };
    }
  }
}
