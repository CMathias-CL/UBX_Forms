
// This is a temporary storage for demo purposes
import type { Survey } from './types';

const surveys: Survey[] = [
    {
        id: 'customer-satisfaction',
        title: 'Encuesta de Satisfacción del Cliente',
        description: 'Ayúdanos a mejorar nuestros servicios compartiendo tu opinión.',
        uniqueResponse: true,
        createdAt: new Date().toISOString(),
        questions: [
            {
                id: 'q1',
                type: 'star-rating',
                title: 'En general, ¿qué tan satisfecho estás con nuestros servicios?',
                required: true,
            },
            {
                id: 'q2',
                type: 'multiple-choice',
                title: '¿Qué servicio utilizaste?',
                required: true,
                options: [
                    { id: 'opt1', label: 'Ventas' },
                    { id: 'opt2', label: 'Soporte' },
                    { id: 'opt3', label: 'Producto' },
                ],
            },
            {
                id: 'q3',
                type: 'long-text',
                title: '¿Tienes alguna sugerencia para mejorar?',
                required: false,
            },
        ],
    },
];

// This function is kept for the demo page at /survey, but is not used by the main application logic.
export function getDemoSurveys(): Survey[] {
    return surveys;
}
