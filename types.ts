
export type KillChainStage = 'Reconnaissance' | 'Privilege Abuse' | 'Data Discovery' | 'Collection' | 'Exfiltration' | 'Cover-up';
export type Severity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Deception';

export interface RiskFactor {
  name: string;
  weight: number;
  description: string;
}

export interface UserSession {
  id: string;
  username: string;
  role: string;
  clearance: 'L-1' | 'L-2' | 'L-3' | 'L-4' | 'L-5';
  email: string;
  avatar?: string;
  token: string;
}

export interface ThreatEvent {
  id: string;
  timestamp: string;
  source: string;
  destination: string;
  type: string;
  severity: Severity;
  description: string;
  status: 'Open' | 'Mitigated' | 'Investigating' | 'False Positive';
  killChainStage?: KillChainStage;
  confidence: number; 
  evidence?: string[];
  riskFactors?: RiskFactor[];
  riskTrajectory?: { time: string; score: number }[];
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'alert' | 'success';
  timestamp: Date;
  read: boolean;
}

export interface UserRiskProfile {
  username: string;
  role: string;
  clearance: 'Public' | 'Internal' | 'Confidential' | 'Top Secret';
  riskScore: number;
  activeIncidents: number;
  topThreats: string[];
  lastActive: string;
  factors: RiskFactor[];
}

// Added missing SecurityMetric interface for the Dashboard component
export interface SecurityMetric {
  name: string;
  value: number;
  change: number;
  trend: 'up' | 'down';
}
