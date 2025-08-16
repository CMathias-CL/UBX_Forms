
'use server';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, doc, addDoc, getDocs, getDoc, updateDoc, deleteDoc, query, where, Timestamp } from 'firebase/firestore';
import type { Survey, SurveyResponse, Answer, Question, SurveyUpdateData } from './types';

// Your web app's Firebase configuration - This is safe to be in server-code.
const firebaseConfig = {
  projectId: "formflow-d26b7",
  appId: "1:841858662875:web:c6e26401d6bebdf3d6a7fe",
  storageBucket: "formflow-d26b7.firebasestorage.app",
  apiKey: "AIzaSyAMuw2biw2RM6IB13u5DNY2mFlcPcX86Ew",
  authDomain: "formflow-d26b7.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "841858662875"
};


// Initialize Firebase
function getFirebaseApp() {
    if (getApps().length > 0) {
        return getApp();
    }
    return initializeApp(firebaseConfig);
}

// --- Survey Functions ---

export async function createSurvey(title: string): Promise<string> {
  const app = getFirebaseApp();
  const db = getFirestore(app);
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
    const app = getFirebaseApp();
    const db = getFirestore(app);
    const surveysCollection = collection(db, 'surveys');
    const surveySnapshot = await getDocs(surveysCollection);
    const surveyList = surveySnapshot.docs.map(doc => {
      const data = doc.data();
      return { 
        id: doc.id, 
        title: data.title,
        description: data.description,
        questions: data.questions,
        uniqueResponse: data.uniqueResponse,
        createdAt: (data.createdAt as Timestamp).toDate().toISOString(),
      } as Survey
    });
    return surveyList;
}

export async function getSurvey(surveyId: string): Promise<Survey | null> {
    const app = getFirebaseApp();
    const db = getFirestore(app);
    const docRef = doc(db, 'surveys', surveyId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        return { 
          id: docSnap.id, 
          title: data.title,
          description: data.description,
          questions: data.questions,
          uniqueResponse: data.uniqueResponse,
          createdAt: (data.createdAt as Timestamp).toDate().toISOString(),
        } as Survey;
    } else {
        console.error(`Survey with id ${surveyId} not found.`);
        return null;
    }
}


export async function updateSurvey(surveyId: string, surveyData: SurveyUpdateData): Promise<void> {
    if (!surveyId) {
        throw new Error("Invalid surveyId provided for update.");
    }
    const app = getFirebaseApp();
    const db = getFirestore(app);
    const surveyRef = doc(db, 'surveys', surveyId);
    
    // The data coming from the client is already a clean object.
    // We can use it directly.
    await updateDoc(surveyRef, surveyData);
}

export async function deleteSurvey(surveyId: string): Promise<void> {
    const app = getFirebaseApp();
    const db = getFirestore(app);
    await deleteDoc(doc(db, 'surveys', surveyId));
    
    // Delete associated responses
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
    const app = getFirebaseApp();
    const db = getFirestore(app);
    const newResponse = {
        surveyId,
        respondentId,
        answers: JSON.parse(JSON.stringify(answers)), // Ensure answers are clean
        submittedAt: Timestamp.now(),
    };
    const docRef = await addDoc(collection(db, 'responses'), newResponse);
    return docRef.id;
}

export async function getResponses(surveyId: string): Promise<SurveyResponse[]> {
    const app = getFirebaseApp();
    const db = getFirestore(app);
    const q = query(collection(db, 'responses'), where('surveyId', '==', surveyId));
    const responseSnapshot = await getDocs(q);
    const responseList = responseSnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            id: doc.id,
            surveyId: data.surveyId,
            respondentId: data.respondentId,
            answers: data.answers,
            submittedAt: (data.submittedAt as Timestamp).toDate().toISOString(),
         } as SurveyResponse
    });
    return responseList;
}

export async function hasUserSubmitted(surveyId: string, respondentId: string): Promise<boolean> {
  const app = getFirebaseApp();
  const db = getFirestore(app);
  const q = query(
    collection(db, 'responses'),
    where('surveyId', '==', surveyId),
    where('respondentId', '==', respondentId)
  );
  const responseSnapshot = await getDocs(q);
  return !responseSnapshot.empty;
}
