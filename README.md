# Kernel_LLM_GPT4o
Company Insights API
A lightweight TypeScript + Express API that interprets natural language questions about company data — such as employee counts, departments, and hiring information — and returns structured, factual answers based on CSV data.
This project demonstrates combining LLM-assisted query parsing with structured business data.
________________________________________
** Features**
•	Interpret user questions into structured queries
•	Query company data from CSVs (accounts, people, jobs)
•	Cached responses for repeated queries
•	Modular, scalable TypeScript architecture
•	Minimal use of GPT (gpt-4o-mini) only for fallback query interpretation
________________________________________
**Project Structure**
File	Description
src/index.ts	Entry point – starts the Express API
src/routes/QueryRoutes.ts	Defines the /query endpoint
src/services/QueryParser.ts	Uses GPT to interpret the natural-language question into a structured query
src/services/QueryHandler.ts	Executes logic based on the parsed query and retrieves data
src/services/CompanyIndex.ts	Core data layer — loads and aggregates data from CSV files
src/services/DataLoader.ts	Loads and parses the tech_test_accounts.csv, tech_test_people.csv, and tech_task_jobs.csv files
Src/services/LLMService.ts	Invokes LLM service
src/models/	Type definitions for Account, Job, Person, and query structures
________________________________________
**How to Run**
1.	Install dependencies
npm install
2.	Create a .env file in the root folder
OPENAI_API_KEY=your_openai_api_key_here
PORT=3000
3.	 Add your data files
Place the following CSV files under a data/ directory:
data/
 	─ tech_test_accounts.csv
 	─ tech_test_people.csv
 	─ tech_task_jobs.csv
4.	Run the project
npm run dev
Server runs at http://localhost:3000/query
________________________________________
🧪 Example Usage
Request
curl -X POST http://localhost:3000/query \
-H "Content-Type: application/json" \
-d '{"question": "Which departments is cloudinary.com hiring for?"}'
Response
{
  "query_type": "hiring_departments",
  "company": "cloudinary.com",
  "result": {
    "departments": ["Engineering", "AI-driven Moderation"]
  }
}
Another Example
Question:
How many employees does Vibracoustic have in Germany?
Response:
{
  "query_type": "employee_count_by_country",
  "company": "vibracoustic.com",
  "params": { "country": "germany" },
  "result": { "count": 445 }
}
________________________________________How It Works
1.	QueryParser
o	Attempts to interpret the user’s natural-language question locally using regex and predefined patterns.
o	If no pattern matches, it falls back to the GPT (gpt-4o-mini) service for interpretation.
o	The result is a structured query object like:
{
  "type": "employee_count_by_country",
  "company_hint": "vibracoustic.com",
  "country": "germany"
}
2.	QueryHandler
o	Takes the structured query and executes the correct logic (e.g., counting employees, listing departments, or hiring data).
o	Interacts with the CompanyIndex to fetch the necessary data.
3.	CompanyIndex
o	Acts as the in-memory data access layer.
o	Loads and organizes data from accounts.csv, people.csv, and jobs.csv.
o	Provides efficient lookups for:
	Employee count by country
	Department headcount
	Hiring departments
4.	Response
o	Returns a structured JSON object to the user.
________________________________________

Updated Flow Diagram
flowchart TD
    A[User Question] --> B[/POST /query/]
    B --> C[QueryParser]
    C -->|Pattern matched| D[Structured Query]
    C -->|No match| E[LLMService → GPT-4o-mini]
    E --> D
    D --> F[QueryHandler]
    F --> G[CompanyIndex]
    G --> H[(Accounts.csv, People.csv, Jobs.csv)]
    H --> I[Aggregated Result]
    I --> J[JSON Response to Client]
________________________________________
Reasoning & Architecture
•	LLM-Assisted Parsing Only — GPT (gpt-4o-mini) is used only to interpret ambiguous or novel questions, not to access company data.
•	Pattern-First Query Parsing — Most common queries (e.g., employee count, hiring departments) are handled via regex-based interpretation in QueryParser.
•	Hybrid Department Logic —
•	For current employee departments, used the title field from tech_test_people.csv to infer department groups.
•	For hiring departments, used the industry field from tech_tasks_jobs.csv, since explicit department data was missing.
•	Typed Entities — All CSV structures are strongly typed in TypeScript interfaces.
•	CompanyIndex as Data Layer — Loads and aggregates CSV data into an in-memory structure with quick lookups.
•	Cache Layer — Avoids reprocessing identical queries.
•	Fallback Handling — If QueryParser can’t classify a question, it invokes the LLM service (LLMService → GPT-4o-mini) for interpretation.
________________________________________
 Supported Query Types
Type	Description
employee_count_by_country	Returns total employees by country
dept_headcount	Returns number of employees in a given department
hiring_departments	Lists all departments currently hiring
employee_total	Gives the total number of employees across all countries
________________________________________
 Future Improvements
1.	Persistent Storage
Move from CSVs to a database (PostgreSQL or MongoDB).
2.	Fuzzy Company Search
Use domain normalization or fuzzy matching for company names.
3.	Schema Enforcement
Validate GPT outputs using JSON schema or zod.
4.	Advanced Query Types
Extend the parser to support new types like “growth trends” or “market presence.”
5.	Query Logging
Add an analytics layer to monitor what users ask and cache frequent queries.
________________________________________
 Scaling & Extension (Bonus)
Thousands of Companies
•	Replace in-memory CompanyIndex with a database-backed repository.
•	Use Redis for caching high-frequency queries.
Wider Question Variety
•	Introduce a QueryRegistry mapping query types to handlers.
•	Add confidence scoring for GPT interpretations.
Challenges to Expect
         Used deparments for people title due to lack of 
•	Ambiguous company or department names.
•	Data freshness across distributed systems.
•	Maintaining low latency when scaling.
Data Storage Options
•	PostgreSQL / DuckDB — relational, structured data.
•	Elasticsearch / OpenSearch — flexible text search.
•	Redis — low-latency cache.
Optimizing LLM Interaction
•	Enforce output schema via response_format.
•	Cache structured interpretations to reduce token cost.
________________________________________
 AI Tool Usage
Used ChatGPT (GPT-4o-mini) to reference examples of how to invoke OpenAI’s API for query interpretation.
All architecture, data handling, and code logic were written manually.


