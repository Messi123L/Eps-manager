
import React from 'react';

export type Language = 'fr' | 'ar';

export interface HistoryEntry {
  id: string;
  date: string; // ISO Date string
  type: 'NOTE' | 'GRADE' | 'ATTENDANCE' | 'SKILL';
  title: string;
  value?: string | number;
  comment?: string;
}

export type StudentStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'SICK' | 'EXEMPT';

export interface Student {
  id: string;
  name: string;
  gender: 'M' | 'F';
  birthDate?: string;
  status: StudentStatus;
  medicalInfo?: string; // Informations médicales / Dispenses
  attendance: number; // percentage
  performance: number; // 0-20
  lastComment?: string;
  skills?: {
    physical: number;
    technical: number;
    tactical: number;
    mental: number;
  };
  notes?: string[]; // Legacy simple notes
  history: HistoryEntry[]; // New chronological timeline
}

export interface ClassGroup {
  id: string;
  name: string;
  level: string;
  schedule: string;
  students: Student[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface LessonSegment {
  title: string;
  duration: string;
  description: string;
  drills: string[];
}

export interface LessonPlan {
  id?: string; // Added for saved plans
  createdAt?: string; // Added for history
  topic: string;
  level: string;
  objective: string;
  warmup: LessonSegment;
  mainActivity: LessonSegment;
  cooldown: LessonSegment;
  materialsNeeded: string[];
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  CLASSES = 'CLASSES',
  LESSON_PLANNER = 'LESSON_PLANNER',
  IMAGE_EDITOR = 'IMAGE_EDITOR',
  AI_CHAT = 'AI_CHAT',
  PROFILE = 'PROFILE',
}

export interface NavItem {
  id: ViewState;
  label: string;
  icon: React.ReactNode;
}
