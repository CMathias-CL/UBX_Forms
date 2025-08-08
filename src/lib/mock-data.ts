import type { Survey, SurveyResponse } from './types';

export const mockSurvey: Survey = {
  id: '1',
  title: 'Customer Feedback Survey',
  description: 'Help us improve our service by answering a few quick questions.',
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
      id: 'q3',
      type: 'multiple-choice',
      title: 'How would you rate our service?',
      required: true,
      options: [
        { id: 'opt1', label: 'Excellent' },
        { id: 'opt2', label: 'Good' },
        { id: 'opt3', label: 'Average' },
        { id: 'opt4', label: 'Poor' },
      ],
    },
    {
      id: 'q4',
      type: 'dropdown',
      title: 'How did you hear about us?',
      required: false,
      options: [
        { id: 'd-opt1', label: 'Social Media' },
        { id: 'd-opt2', label: 'Friend or colleague' },
        { id: 'd-opt3', label: 'Search Engine' },
        { id: 'd-opt4', label: 'Advertisement' },
        { id: 'd-opt5', label: 'Other' },
      ],
    },
    {
      id: 'q5',
      type: 'long-text',
      title: 'Do you have any suggestions for improvement?',
      description: 'Your feedback is valuable to us.',
      required: false,
    },
    {
      id: 'q6',
      type: 'file-upload',
      title: 'Please upload a screenshot, if applicable.',
      required: false,
    },
  ],
};

export const mockResponses: SurveyResponse[] = [
  {
    id: 'resp1',
    respondentId: 'user123',
    submittedAt: new Date('2023-10-26T10:00:00Z'),
    answers: [
      { questionId: 'q1', value: 'Alice' },
      { questionId: 'q2', value: 'alice@example.com' },
      { questionId: 'q-star', value: 5 },
      { questionId: 'q-satisfaction', value: { rating: 'Totally Satisfied' } },
      { questionId: 'q3', value: 'Excellent' },
      { questionId: 'q4', value: 'Social Media' },
      { questionId: 'q5', value: 'Everything was great!' },
    ],
  },
  {
    id: 'resp2',
    respondentId: 'user456',
    submittedAt: new Date('2023-10-26T11:30:00Z'),
    answers: [
      { questionId: 'q1', value: 'Bob' },
      { questionId: 'q2', value: 'bob@example.com' },
      { questionId: 'q-star', value: 4 },
      { questionId: 'q-satisfaction', value: { rating: 'Very Satisfied' } },
      { questionId: 'q3', value: 'Good' },
      { questionId: 'q4', value: 'Friend or colleague' },
      { questionId: 'q5', value: 'The user interface could be a bit faster.' },
    ],
  },
  {
    id: 'resp3',
    respondentId: 'user789',
    submittedAt: new Date('2023-10-27T09:05:00Z'),
    answers: [
      { questionId: 'q1', value: 'Charlie' },
      { questionId: 'q2', value: 'charlie@example.com' },
      { questionId: 'q-star', value: 3 },
      { questionId: 'q-satisfaction', value: { rating: 'Nada Satisfecho', explanation: 'The product broke after one use.' } },
      { questionId: 'q3', value: 'Average' },
      { questionId: 'q4', value: 'Search Engine' },
      { questionId: 'q5', value: '' },
    ],
  },
];
