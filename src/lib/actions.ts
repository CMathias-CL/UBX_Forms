
'use server';

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, collection, doc, addDoc, getDocs, getDoc, updateDoc, deleteDoc, query, where, Timestamp, Firestore } from 'firebase/firestore';
import type { Survey, SurveyResponse, Answer, SurveyUpdateData } from './types';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// --- Singleton pattern for Firebase initialization ---
let app: FirebaseApp;
let db: Firestore;

if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}
db = getFirestore(app);
// ----------------------------------------------------

export async function testServerAction(formData: FormData) {
    const text = formData.get('text') as string;
    if (text) {
        console.log("Server Action received:", text);
        try {
            // Test a basic Firestore operation
            const testDocRef = doc(db, '_health_check', 'test-doc');
            await updateDoc(testDocRef, { 
                lastMessage: text, 
                timestamp: Timestamp.now() 
            });
            return { success: true, message: `Server received: '${text}' and successfully wrote to Firestore.` };
        } catch(e: any) {
            console.error("Firestore health check error:", e);
            return { success: false, message: `Server received text, but failed to write to Firestore: ${e.message}`};
        }

    }
    return { success: false, message: "No text received" };
}


// --- Survey Functions ---

export async function createSurvey(title: string): Promise<string> {
  const newSurvey = {
    title,
    description: 'A new survey ready to be edited.',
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


export async function updateSurvey(surveyId: string, surveyData: SurveyUpdateData): Promise<void> {
    if (!surveyId) {
        throw new Error("Invalid surveyId provided for update.");
    }
    const surveyRef = doc(db, 'surveys', surveyId);
    
    // The data coming from the client is already a clean object via `surveyDataForUpdate`.
    // We can use it directly.
    await updateDoc(surveyRef, surveyData);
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
        answers: JSON.parse(JSON.stringify(answers)), // Ensure answers are clean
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
