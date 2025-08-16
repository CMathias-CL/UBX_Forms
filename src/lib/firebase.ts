
"use client";

import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore, collection, doc, addDoc, getDocs, getDoc, updateDoc, deleteDoc, query, where, Timestamp } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import type { Survey, SurveyResponse, Answer } from './types';

const firebaseConfig = {
  projectId: "formflow-d26b7",
  appId: "1:841858662875:web:c6e26401d6bebdf3d6a7fe",
  storageBucket: "formflow-d26b7.firebasestorage.app",
  apiKey: "AIzaSyAMuw2biw2RM6IB13u5DNY2mFlcPcX86Ew",
  authDomain: "formflow-d26b7.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "841858662875"
};

// Robust initialization
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, db, storage };


// --- ALL DATABASE FUNCTIONS ARE CONSOLIDATED HERE ---

// --- Survey Functions ---

export async function createSurvey(title: string): Promise<string> {
  const newSurvey = {
    title,
    description: 'Una nueva encuesta lista para ser editada.',
    questions: [],
    uniqueResponse: true,
    createdAt: Timestamp.now(),
  };
  const docRef = await addDoc(collection(db, 'surveys'), newSurvey);
  return docRef.id;
}

export async function getSurveys(): Promise<Survey[]> {
    const surveysCollection = collection(db, 'surveys');
    const surveySnapshot = await getDocs(surveysCollection);
    const surveyList = surveySnapshot.docs.map(doc => {
      const data = doc.data();
      return { 
        id: doc.id, 
        ...data,
        createdAt: (data.createdAt as Timestamp).toDate().toISOString(),
      } as Survey
    });
    return surveyList;
}

export async function getSurvey(surveyId: string): Promise<Survey | null> {
    const docRef = doc(db, 'surveys', surveyId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        return { 
          id: docSnap.id, 
          ...data,
          createdAt: (data.createdAt as Timestamp).toDate().toISOString(),
        } as Survey;
    } else {
        console.error(`Survey with id ${surveyId} not found.`);
        return null;
    }
}

export async function updateSurvey(surveyId: string, surveyData: Partial<Survey>): Promise<void> {
    if (!surveyId) {
        throw new Error("Invalid surveyId provided for update.");
    }
    const surveyRef = doc(db, 'surveys', surveyId);
    
    // Create a clean, serializable object for Firestore.
    const dataToUpdate: any = {
        title: surveyData.title,
        description: surveyData.description,
        uniqueResponse: surveyData.uniqueResponse,
        questions: JSON.parse(JSON.stringify(surveyData.questions || [])),
    };

    await updateDoc(surveyRef, dataToUpdate);
}

export async function deleteSurvey(surveyId: string): Promise<void> {
    await deleteDoc(doc(db, 'surveys', surveyId));
    const responsesQuery = query(collection(db, 'responses'), where('surveyId', '==', surveyId));
    const responseSnapshot = await getDocs(responsesQuery);
    
    const deletePromises: Promise<void>[] = [];
    responseSnapshot.forEach((doc) => {
        deletePromises.push(deleteDoc(doc.ref));
    });

    await Promise.all(deletePromises);
}

// --- Response Functions ---

export async function addResponse(surveyId: string, respondentId: string, answers: Answer[]): Promise<string> {
    const newResponse = {
        surveyId,
        respondentId,
        answers,
        submittedAt: Timestamp.now(),
    };
    const docRef = await addDoc(collection(db, 'responses'), newResponse);
    return docRef.id;
}

export async function getResponses(surveyId: string): Promise<SurveyResponse[]> {
    const q = query(collection(db, 'responses'), where('surveyId', '==', surveyId));
    const responseSnapshot = await getDocs(q);
    const responseList = responseSnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            id: doc.id,
            ...data,
            submittedAt: (data.submittedAt as Timestamp).toDate().toISOString(),
         } as SurveyResponse
    });
    return responseList;
}

export async function hasUserSubmitted(surveyId: string, respondentId: string): Promise<boolean> {
  const q = query(
    collection(db, 'responses'),
    where('surveyId', '==', surveyId),
    where('respondentId', '==', respondentId)
  );
  const responseSnapshot = await getDocs(q);
  return !responseSnapshot.empty;
}

