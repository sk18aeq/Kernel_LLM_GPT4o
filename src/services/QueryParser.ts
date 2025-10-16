export type QueryType =
  | "count_by_country"
  | "hiring_departments"
  | "dept_headcount";

export interface ParsedQuery {
  type: QueryType;
  company_hint: string;
  country?: string;
  department?: string;
}

export class QueryParser {
  /**
   * Read params from the prompted question
   * @param question
   * @returns object : null
   */
  public static parse(question: string): ParsedQuery | null {
    const country = /how many employees does Company (.+?) have in (.+?)\?/i;
    const hiring = /what departments is Company (.+?) hiring in\?/i;
    const dept =
      /how many people in the (.+?) department does Company (.+?) currently have\?/i;

    let matchedParam: RegExpMatchArray | null;
    // read arguments
    // count employees by the country
    if ((matchedParam = question.match(country)))
      return {
        type: "count_by_country",
        company_hint: matchedParam[1],
        country: matchedParam[2],
      };

    // hiring deprtments
    if ((matchedParam = question.match(hiring)))
      return { type: "hiring_departments", company_hint: matchedParam[1] };

    // department count by company
    if ((matchedParam = question.match(dept)))
      return {
        type: "dept_headcount",
        department: matchedParam[1],
        company_hint: matchedParam[2],
      };
    return null;
  }
}
