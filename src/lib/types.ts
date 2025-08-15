import type { Timestamp } from 'firebase/firestore';

export type QuestionType =
  | 'short-text'
  | 'long-text'
  | 'multiple-choice'
  | 'dropdown'
  | 'email'
  | 'file-upload'
  | 'star-rating'
  | 'satisfaction-rating'
  | 'yes-no';

export interface QuestionOption {
  id: string;
  label: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  required: boolean;
  options?: QuestionOption[];
}

export interface Survey {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
  uniqueResponse?: boolean;
  createdAt: string; // Changed from Timestamp to string
}

export interface YesNoValue {
    answer: 'Sí' | 'No' | '';
    comment?: string;
}

export interface Answer {
  questionId: string;
  value: any;
}

export interface SurveyResponse {
  id: string;
  surveyId: string;
  respondentId: string;
  submittedAt: Date; // Keep as Date for client-side logic, it's converted in the firestore function
  answers: Answer[];
}

export interface SatisfactionValue {
  rating: string;
  explanation?: string;
}
