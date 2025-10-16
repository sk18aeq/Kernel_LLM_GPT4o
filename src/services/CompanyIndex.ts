import { Account, CompanyIndex, Job, Person } from "../models/CompanyData";
import { Trie } from "../utils/Trie";

export class CompanyIndexBuilder {
  private people: Person[];
  private jobs: Job[];
  private accounts: Account[];

  public companyData: Map<string, CompanyIndex> = new Map();
  public companyTrie = new Trie();

  constructor(people: Person[], jobs: Job[], accounts: Account[]) {
    this.people = people;
    this.jobs = jobs;
    this.accounts = accounts;
    this.buildIndex();
  }

  // first: index the data based on account_url
  // second: aggregate the employees and departments by the account_url
  private buildIndex() {
    for (const acc of this.accounts) {
      this.companyTrie.insert(acc.name || "", acc.account_url);
      // Parse employee_count_by_country JSON from account CSV
      const byCountry = new Map<string, number>();
      try {
        for (const [country, count] of Object.entries(
          JSON.parse(acc.employee_count_by_country)
        )) {
          byCountry.set(country.toLowerCase(), Number(count));
        }
      } catch {
        // fallback if parsing fails
        byCountry.set("unknown", 0);
      }
      this.companyData.set(acc.account_url, {
        byCountry,
        byDept: new Map(),
        hiringDepts: new Set(),
      });
    }

    // Aggregate employees by the country and department
    for (const employee of this.people) {
      const accountURLIndex = this.companyData.get(employee.account_url);
      if (!accountURLIndex) continue;

      // by department
      const dept = (employee?.title || "unknown").toLowerCase();
      accountURLIndex.byDept.set(
        dept,
        (accountURLIndex.byDept.get(dept) || 0) + 1
      );
    }

    // Aggregate hiring departments
    for (const job of this.jobs) {
      const accountURLIndex = this.companyData.get(job.account_url);
      if (!accountURLIndex) continue;
      if (job) {
        const dept = (job.department ?? "").trim();
        if (dept && !dept.includes('unknown')) accountURLIndex.hiringDepts.add(dept);
      }
    }
  }

  findCompany(nameHint: string): string | null {
    const exact = this.accounts.find(
      (a) => (a.account_url || "").toLowerCase() === nameHint.toLowerCase()
    );
    if (exact) return exact.account_url;

    const prefixMatches = this.companyTrie.searchPrefix(nameHint);
    if (prefixMatches.length === 1) return prefixMatches[0];
    return null;
  }

}
