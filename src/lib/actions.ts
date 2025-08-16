
'use server';

import { promises as fs } from 'fs';
import path from 'path';
import type { Survey, SurveyResponse, Answer, SurveyUpdateData } from './types';
import { nanoid } from 'nanoid';

// Path to the data directory
const dataPath = path.join(process.cwd(), 'data');

// Helper function to ensure the data directory exists
async function ensureDataDir() {
    try {
        await fs.access(dataPath);
    } catch (e) {
        await fs.mkdir(dataPath, { recursive: true });
    }
}

// Helper function to get the path for the surveys file
const getSurveysFilePath = () => path.join(dataPath, 'surveys.json');
// Helper function to get the path for the responses file
const getResponsesFilePath = () => path.join(dataPath, 'responses.json');


// --- Survey Functions ---

export async function getSurveys(): Promise<Survey[]> {
    await ensureDataDir();
    const filePath = getSurveysFilePath();
    try {
        const fileContent = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(fileContent) as Survey[];
    } catch (error: any) {
        // If the file doesn't exist, return an empty array
        if (error.code === 'ENOENT') {
            return [];
        }
        throw error;
    }
}

export async function getSurvey(surveyId: string): Promise<Survey | null> {
    const surveys = await getSurveys();
    const survey = surveys.find(s => s.id === surveyId);
    return survey || null;
}

export async function getSurveyByShortId(shortId: string): Promise<Survey | null> {
    const surveys = await getSurveys();
    const survey = surveys.find(s => s.shortId === shortId);
    return survey || null;
}

export async function createSurvey(title: string): Promise<string> {
    const surveys = await getSurveys();
    const newSurvey: Survey = {
        id: nanoid(),
        shortId: nanoid(8),
        title,
        description: 'A new survey ready to be edited.',
        questions: [],
        uniqueResponse: true,
        createdAt: new Date().toISOString(),
        theme: 'modern',
    };
    surveys.push(newSurvey);
    await fs.writeFile(getSurveysFilePath(), JSON.stringify(surveys, null, 2));
    return newSurvey.id;
}


export async function updateSurvey(surveyId: string, surveyData: SurveyUpdateData): Promise<void> {
    if (!surveyId) {
        throw new Error("Invalid surveyId provided for update.");
    }
    const surveys = await getSurveys();
    const surveyIndex = surveys.findIndex(s => s.id === surveyId);

    if (surveyIndex === -1) {
        throw new Error(`Survey with id ${surveyId} not found.`);
    }

    // Preserve original creation date and ids
    const originalSurvey = surveys[surveyIndex];
    surveys[surveyIndex] = {
        ...originalSurvey,
        ...surveyData,
    };

    await fs.writeFile(getSurveysFilePath(), JSON.stringify(surveys, null, 2));
}

export async function deleteSurvey(surveyId: string): Promise<void> {
    let surveys = await getSurveys();
    surveys = surveys.filter(s => s.id !== surveyId);
    await fs.writeFile(getSurveysFilePath(), JSON.stringify(surveys, null, 2));

    let responses = await getAllResponses();
    responses = responses.filter(r => r.surveyId !== surveyId);
    await fs.writeFile(getResponsesFilePath(), JSON.stringify(responses, null, 2));
}


// --- Response Functions ---

async function getAllResponses(): Promise<SurveyResponse[]> {
    await ensureDataDir();
    const filePath = getResponsesFilePath();
    try {
        const fileContent = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(fileContent) as SurveyResponse[];
    } catch (error: any) {
        if (error.code === 'ENOENT') {
            return [];
        }
        throw error;
    }
}

export async function addResponse(surveyId: string, respondentId: string, answers: Answer[]): Promise<string> {
    const responses = await getAllResponses();
    const newResponse: SurveyResponse = {
        id: nanoid(),
        surveyId,
        respondentId,
        answers: JSON.parse(JSON.stringify(answers)), // Ensure answers are clean
        submittedAt: new Date().toISOString(),
    };
    responses.push(newResponse);
    await fs.writeFile(getResponsesFilePath(), JSON.stringify(responses, null, 2));
    return newResponse.id;
}

export async function getResponses(surveyId: string): Promise<SurveyResponse[]> {
    const allResponses = await getAllResponses();
    return allResponses.filter(r => r.surveyId === surveyId);
}

export async function hasUserSubmitted(surveyId: string, respondentId: string): Promise<boolean> {
  const responses = await getResponses(surveyId);
  return responses.some(r => r.respondentId === respondentId);
}

// --- Health Check ---
export async function testServerAction(formData: FormData) {
    const text = formData.get('text') as string;
     await ensureDataDir();
    const filePath = path.join(dataPath, '_health_check.log');

    if (text) {
        console.log("Server Action received:", text);
        try {
            const content = `[${new Date().toISOString()}] Test message: ${text}\n`;
            await fs.appendFile(filePath, content);
            return { success: true, message: `Server received: '${text}' and successfully wrote to the log file.` };
        } catch(e: any) {
            console.error("Filesystem health check error:", e);
            return { success: false, message: `Server received text, but failed to write to the log file: ${e.message}`};
        }
    }
    return { success: false, message: "No text received" };
}
