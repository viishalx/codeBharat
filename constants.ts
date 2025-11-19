import { Opportunity, OpportunityType } from './types';

// Default location (Center of a generic Tier 2 town representation)
export const DEFAULT_CENTER = { lat: 28.6139, lng: 77.2090 }; // New Delhi as base, but logic randomizes

export const MOCK_OPPORTUNITIES: Opportunity[] = [
  {
    id: '1',
    title: 'Delivery Boy Needed',
    description: 'Urgent requirement for delivery boy. Bike mandatory. Good incentives.',
    type: OpportunityType.JOB,
    trustScore: 4,
    phone: '9876543210',
    salary: '₹12,000/month',
    location: { lat: 28.6129, lng: 77.2080, address: 'Laxmi Nagar Market' },
    timestamp: Date.now() - 3600000, // 1 hour ago
    isVerified: true,
  },
  {
    id: '2',
    title: 'AC Repair Service',
    description: 'Expert AC repair and servicing. Gas filling available. Visit charges ₹199.',
    type: OpportunityType.SERVICE,
    trustScore: 5,
    phone: '9123456789',
    salary: '₹199 visit',
    location: { lat: 28.6149, lng: 77.2100, address: 'Connaught Place' },
    timestamp: Date.now() - 7200000,
    isVerified: true,
  },
  {
    id: '3',
    title: 'Data Entry Operator',
    description: 'Work from home data entry job. Text on WhatsApp for details.',
    type: OpportunityType.JOB,
    trustScore: 1, // Low trust because generic WFH often spam
    phone: null,
    location: { lat: 28.6100, lng: 77.2050, address: 'Sector 4' },
    timestamp: Date.now() - 18000000,
    isVerified: false,
  }
];
