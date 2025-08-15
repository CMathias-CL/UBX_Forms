import type { Survey } from './types';
import { mockSurveys } from './mock-data';

const STORAGE_KEY = 'surveys';

export function getSurveys(): Survey[] {
  if (typeof window === 'undefined') {
    return mockSurveys;
  }
  
  const storedSurveys = localStorage.getItem(STORAGE_KEY);
  if (storedSurveys) {
    return JSON.parse(storedSurveys);
  } else {
    // Initialize with mock data if nothing is in storage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockSurveys));
    return mockSurveys;
  }
}

export function saveSurveys(surveys: Survey[]): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(surveys));
  }
}
