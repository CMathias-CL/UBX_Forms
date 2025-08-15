import type { Survey } from './types';
import { mockSurveys } from './mock-data';

const STORAGE_KEY = 'surveys';

export function getSurveys(): Survey[] {
  if (typeof window === 'undefined') {
    // Devuelve un array vacío en el servidor para evitar discrepancias de datos durante la hidratación.
    // Los datos reales se cargarán en el cliente desde localStorage.
    return [];
  }
  
  const storedSurveys = localStorage.getItem(STORAGE_KEY);
  if (storedSurveys) {
    return JSON.parse(storedSurveys);
  } else {
    // Inicializa con datos de prueba si no hay nada en el almacenamiento, solo en el cliente.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockSurveys));
    return mockSurveys;
  }
}

export function saveSurveys(surveys: Survey[]): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(surveys));
  }
}
