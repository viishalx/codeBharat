export enum OpportunityType {
  JOB = 'JOB',
  SERVICE = 'SERVICE',
  OTHER = 'OTHER'
}

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  type: OpportunityType;
  trustScore: number; // 0-5
  phone: string | null;
  salary?: string;
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  timestamp: number;
  isVerified: boolean;
}

export interface FilterState {
  showJobs: boolean;
  showServices: boolean;
  minTrustScore: number;
}
