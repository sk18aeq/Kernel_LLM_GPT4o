import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";
import {
  Person,
  NonMaintainableJob,
  Job,
  Account,
} from "../models/CompanyData";

interface JobPosting {
  title?: string;
  industry?: string;
  [key: string]: any;
}

export class DataLoader {
  // convert CSV data to local type
  private static loadCSV<T>(filename: string): T[] {
    const txt = fs.readFileSync(
      path.join(process.cwd(), "src", "data", filename),
      "utf8"
    );
    return parse(txt, { columns: true, skip_empty_lines: true }) as T[];
  }
  // load employees from CSV
  public static loadPeople(): Person[] {
    return this.loadCSV<Person>("tech_test_people.csv");
  }

  // load jobs from CSV
  public static loadJobs(): Job[] {
    const jobData: Job[] = [];
    const jobsData = this.loadCSV<NonMaintainableJob>("tech_task_jobs.csv");

    for (const job of jobsData) {
      try {
        const parsed: JobPosting = JSON.parse(job.job_post_data);
        jobData.push({
          account_url: job.account_url,
          title: parsed.title || "unknown",
          department: parsed.industry || "unknown", // using industry as department
        });
      } catch (err) {
        // console.error(
        //   `Error parsing job_post_data for ${job.account_url}:`,
        //   err
        // );
      }
    }
    return jobData;
  }

  // load accounts from CSV
  public static loadAccounts(): Account[] {
    return this.loadCSV<Account>("tech_test_accounts.csv");
  }
}
