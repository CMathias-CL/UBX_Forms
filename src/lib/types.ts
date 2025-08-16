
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
  shortId?: string;
  title: string;
  description?: string;
  questions: Question[];
  uniqueResponse?: boolean;
  createdAt: string; 
  theme?: string;
  backgroundImage?: string;
}

// This is the shape of the data that the client will send to the server for updates.
// It's a subset of the Survey type, only including the fields that can be edited.
export type SurveyUpdateData = {
    title: string;
    description: string;
    uniqueResponse: boolean;
    questions: Question[];
    theme?: string;
    backgroundImage?: string;
};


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
  submittedAt: string;
  answers: Answer[];
}

export interface SatisfactionValue {
  rating: string;
  explanation?: string;
}
