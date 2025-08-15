import type { Survey, SurveyResponse } from './types';

export const mockSurveys: Survey[] = [
  {
    id: 'survey-1',
    title: 'Customer Feedback Survey',
    description: 'Help us improve our service by answering a few quick questions.',
    uniqueResponse: true,
    shortLink: '/s/survey-1',
    questions: [
      {
        id: 'q1',
        type: 'short-text',
        title: 'What is your name?',
        required: true,
      },
      {
        id: 'q2',
        type: 'email',
        title: 'What is your email address?',
        description: 'We will use this to send you a thank you note.',
        required: true,
      },
      {
        id: 'q-star',
        type: 'star-rating',
        title: 'How would you rate your overall experience?',
        required: true,
      },
      {
        id: 'q-satisfaction',
        type: 'satisfaction-rating',
        title: 'How satisfied are you with our service?',
        required: true,
      },
       {
        id: 'q-yes-no',
        type: 'yes-no',
        title: 'Would you recommend our product to a friend?',
        required: true,
      },
      {
        id: 'q5',
        type: 'long-text',
        title: 'Do you have any suggestions for improvement?',
        description: 'Your feedback is valuable to us.',
        required: false,
      },
    ],
  },
  {
    id: 'survey-2',
    title: 'Employee Satisfaction Survey',
    description: 'Your feedback is important for building a better workplace.',
    uniqueResponse: false,
    shortLink: '/s/survey-2',
    questions: [
       {
        id: 'e1',
        type: 'dropdown',
        title: 'Which department do you work in?',
        required: true,
        options: [
          { id: 'd-opt1', label: 'Engineering' },
          { id: 'd-opt2', label: 'Marketing' },
          { id: 'd-opt3', label: 'Sales' },
          { id: 'd-opt4', label: 'Human Resources' },
        ],
      },
      {
        id: 'e2',
        type: 'multiple-choice',
        title: 'How would you rate your work-life balance?',
        required: true,
        options: [
          { id: 'opt1', label: 'Excellent' },
          { id: 'opt2', label: 'Good' },
          { id: 'opt3', label: 'Average' },
          { id: 'opt4', label: 'Poor' },
        ],
      },
      {
        id: 'e3',
        type: 'long-text',
        title: 'What do you enjoy most about working here?',
        required: false,
      }
    ]
  }
];

export const mockResponses: SurveyResponse[] = [
  {
    id: 'resp1',
    surveyId: 'survey-1',
    respondentId: 'user123',
    submittedAt: new Date('2023-10-26T10:00:00Z'),
    answers: [
      { questionId: 'q1', value: 'Alice' },
      { questionId: 'q2', value: 'alice@example.com' },
      { questionId: 'q-star', value: 5 },
      { questionId: 'q-satisfaction', value: { rating: 'Totally Satisfied' } },
      { questionId: 'q-yes-no', value: { answer: 'Yes' } },
      { questionId: 'q5', value: 'Everything was great!' },
    ],
  },
  {
    id: 'resp2',
    surveyId: 'survey-1',
    respondentId: 'user456',
    submittedAt: new Date('2023-10-26T11:30:00Z'),
    answers: [
      { questionId: 'q1', value: 'Bob' },
      { questionId: 'q2', value: 'bob@example.com' },
      { questionId: 'q-star', value: 3 },
      { questionId: 'q-satisfaction', value: { rating: 'Neutral' } },
      { questionId: 'q-yes-no', value: { answer: 'No', comment: 'It\'s a bit too expensive.' } },
      { questionId: 'q5', value: 'The user interface could be a bit faster.' },
    ],
  },
  {
    id: 'resp3',
    surveyId: 'survey-2',
    respondentId: 'emp789',
    submittedAt: new Date('2023-10-27T09:05:00Z'),
    answers: [
      { questionId: 'e1', value: 'Engineering' },
      { questionId: 'e2', value: 'Good' },
      { questionId: 'e3', value: 'The challenging projects and the great team.' },
    ],
  },
];
