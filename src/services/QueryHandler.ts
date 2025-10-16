import { CompanyIndexBuilder } from "./CompanyIndex";
import { ParsedQuery } from "./QueryParser";
import { LLMService } from "./LLMService";

export class QueryHandler {
  private cache: Map<string, any> = new Map();
  private companyIndex: CompanyIndexBuilder;
  private llmService?: LLMService;

  constructor(companyIndex: CompanyIndexBuilder, llmService?: LLMService) {
    this.companyIndex = companyIndex;
    this.llmService = llmService;
  }

  // use cache to retuern the data faster 
  private cached<T>(key: string, compute: () => T): T {
    if (this.cache.has(key)) return this.cache.get(key);
    const val = compute();
    this.cache.set(key, val);
    return val;
  }

  // get data for the given URL 
  public async execute(parsed: ParsedQuery | null, question?: string) {
    // LLM fallback if query couldn't be parsed
    if (!parsed && this.llmService && question) {
      const llmResult = await this.llmService.interpret(question);
      if (llmResult.interpretedQuery) {
        parsed = llmResult.interpretedQuery as ParsedQuery;
      } else {
        return llmResult;
      }
    }

    if (!parsed) throw new Error("Could not interpret query.");
    // check if the company exist for the given URL
    const companyUrl = this.companyIndex.findCompany(parsed.company_hint);
    if (!companyUrl)
      throw new Error(`Company not found: ${parsed.company_hint}`);
    
    // read compay data by the account URL
    const companyData = this.companyIndex.companyData.get(companyUrl)!;;
    // collect data by type of query requested
    switch (parsed.type) {
      // emmployee count by the country
      case "count_by_country": {
        const key = `${companyUrl}-country-${parsed.country?.toLowerCase()}`;
        return this.cached(key, () => ({
          query_type: parsed.type,
          company: companyUrl,
          params: { country: parsed.country },
          result: {
            count: companyData.byCountry.get(parsed.country!.toLowerCase()) || 0,
          },
        }));
      }
      // employee count by the department
      case "dept_headcount": {
        const key = `${companyUrl}-dept-${parsed.department?.toLowerCase()}`;
        return this.cached(key, () => ({
          query_type: parsed.type,
          company: companyUrl,
          params: { department: parsed.department },
          result: {
            count: companyData.byDept.get(parsed.department!.toLowerCase()) || 0,
          },
        }));
      }
      
      // number of departments for each company
      case "hiring_departments": {
        const key = `${companyUrl}-hiring`;
        return this.cached(key, () => ({
          query_type: parsed.type,
          company: companyUrl,
          params: {},
          result: { departments: Array.from(companyData.hiringDepts) },
        }));
      }

      default:
        throw new Error("Unsupported query type");
    }
  }
}
