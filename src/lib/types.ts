export type QuestionType = 
  | 'short-text' 
  | 'long-text' 
  | 'multiple-choice' 
  | 'dropdown' 
  | 'email' 
  | 'file-upload'
  | 'star-rating'
  | 'smiley-rating';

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
}

export interface Answer {
  questionId: string;
  value: string | string[] | number;
}

export interface SurveyResponse {
  id: string;
  respondentId: string;
  submittedAt: Date;
  answers: Answer[];
}
