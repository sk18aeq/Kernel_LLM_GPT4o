export interface Person {
  account_url: string;
  index?: string;
  title?: string;
  headline?: string;
  summary?: string;
  country?: string;
  industry?: string;
}

export interface Job {
  account_url: string;
  department?: string;
  title?: string;
}

export interface NonMaintainableJob {
  account_url: string;
  job_post_data: any;
}

interface countByCountry {
  [country: number]: number;
}

export interface Account {
  account_url: string;
  employee_count_by_country?: any;
  name?: string;
}

export interface CompanyIndex {
  byCountry: Map<string, number>;
  byDept: Map<string, number>;
  hiringDepts: Set<string>;
}
