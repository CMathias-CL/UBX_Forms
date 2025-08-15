
import type { Survey } from './types';
import { mockSurveys } from './mock-data';

const STORAGE_KEY = 'surveys';

export function getSurveys(): Survey[] {
  if (typeof window === 'undefined') {
    return [];
  }
  
  const storedSurveys = localStorage.getItem(STORAGE_KEY);
  if (storedSurveys) {
    try {
        const parsed = JSON.parse(storedSurveys);
        return Array.isArray(parsed) ? parsed : mockSurveys;
    } catch (e) {
        return mockSurveys;
    }
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockSurveys));
    return mockSurveys;
  }
}

export function saveSurveys(surveys: Survey[] | null | undefined): void {
  if (typeof window !== 'undefined') {
    if (surveys && Array.isArray(surveys)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(surveys));
    }
  }
}
