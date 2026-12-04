export interface ResearchResponse {
  id: string;
  respondent_role: string;
  institution_type: string;
  adoption_level: number;
  perceived_threats: string[];
  km_training: number;
  km_guidelines: number;
  km_support: number;
  sustainability_access: number;
  sustainability_inclusion: number;
  sustainability_affordability: number;
  benefits: string[];
  concerns: string[];
  qualitative_feedback: string;
  submitted_at: string;
}

export interface ResearchResponseCreate {
  respondent_role: string;
  institution_type: string;
  adoption_level: number;
  perceived_threats: string[];
  km_training: number;
  km_guidelines: number;
  km_support: number;
  sustainability_access: number;
  sustainability_inclusion: number;
  sustainability_affordability: number;
  benefits: string[];
  concerns: string[];
  qualitative_feedback: string;
}

export interface SampleResetResponse {
  message: string;
  count: number;
}

export interface InstitutionSnapshot {
  id: string;
  name: string;
  institutions: string[];
  created_at: string;
}

export interface InstitutionSnapshotCreate {
  name: string;
  institutions: string[];
}

export interface PilotTask {
  id: string;
  stage: string;
  title: string;
  description: string;
  completed: boolean;
  updated_at: string;
}

export interface PilotTaskUpdate {
  completed: boolean;
}