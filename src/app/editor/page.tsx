"use client";

import { useState } from "react";
import { PlusCircle, Trash2, GripVertical, Check, Eye, Save } from "lucide-react";
import { mockSurvey } from "@/lib/mock-data";
import type { Question } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Logo from "@/components/logo";
import Link from "next/link";
import { cn } from "@/lib/utils";

const QuestionEditor = ({ question, onUpdate, onDelete }: { question: Question; onUpdate: (q: Question) => void; onDelete: (id: string) => void; }) => {
  const [localQuestion, setLocalQuestion] = useState(question);

  const handleFieldChange = (field: keyof Question, value: any) => {
    const updatedQuestion = { ...localQuestion, [field]: value };
    setLocalQuestion(updatedQuestion);
    onUpdate(updatedQuestion);
  };

  const handleOptionChange = (optionId: string, newLabel: string) => {
    const updatedOptions = localQuestion.options?.map(opt =>
      opt.id === optionId ? { ...opt, label: newLabel } : opt
    );
    handleFieldChange('options', updatedOptions);
  };

  const addOption = () => {
    const newOption = { id: `opt-${Date.now()}`, label: `Option ${ (localQuestion.options?.length || 0) + 1 }` };
    const updatedOptions = [...(localQuestion.options || []), newOption];
    handleFieldChange('options', updatedOptions);
  };
  
  const removeOption = (optionId: string) => {
    const updatedOptions = localQuestion.options?.filter(opt => opt.id !== optionId);
    handleFieldChange('options', updatedOptions);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Question Properties</CardTitle>
        <CardDescription>Edit the details of your question.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="q-title">Question Title</Label>
          <Input id="q-title" value={localQuestion.title} onChange={e => handleFieldChange('title', e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="q-desc">Description (optional)</Label>
          <Textarea id="q-desc" value={localQuestion.description} onChange={e => handleFieldChange('description', e.target.value)} />
        </div>
        <div className="space-y-2">
            <Label htmlFor="q-type">Question Type</Label>
             <Select value={localQuestion.type} onValueChange={v => handleFieldChange('type', v)}>
                <SelectTrigger id="q-type">
                    <SelectValue placeholder="Select question type" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="short-text">Short Text</SelectItem>
                    <SelectItem value="long-text">Long Text</SelectItem>
                    <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                    <SelectItem value="dropdown">Dropdown</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="file-upload">File Upload</SelectItem>
                    <SelectItem value="star-rating">Star Rating</SelectItem>
                    <SelectItem value="satisfaction-rating">Satisfaction Rating</SelectItem>
                </SelectContent>
            </Select>
        </div>
        
        {(localQuestion.type === 'multiple-choice' || localQuestion.type === 'dropdown') && (
            <div className="space-y-4">
                <Label>Options</Label>
                {localQuestion.options?.map(option => (
                    <div key={option.id} className="flex items-center gap-2">
                        <Input value={option.label} onChange={(e) => handleOptionChange(option.id, e.target.value)} />
                        <Button variant="ghost" size="icon" onClick={() => removeOption(option.id)}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                ))}
                <Button variant="outline" size="sm" onClick={addOption}>Add Option</Button>
            </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center space-x-2">
            <Switch id="q-required" checked={localQuestion.required} onCheckedChange={c => handleFieldChange('required', c)} />
            <Label htmlFor="q-required">Required</Label>
          </div>
          <Button variant="destructive" size="sm" onClick={() => onDelete(localQuestion.id)}>Delete Question</Button>
        </div>
      </CardContent>
    </Card>
  );
};


export default function EditorPage() {
  const [survey, setSurvey] = useState(mockSurvey);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(survey.questions[0]?.id || null);

  const selectedQuestion = survey.questions.find(q => q.id === selectedQuestionId);

  const updateQuestion = (updatedQuestion: Question) => {
    setSurvey(prev => ({
      ...prev,
      questions: prev.questions.map(q => q.id === updatedQuestion.id ? updatedQuestion : q)
    }));
  };
  
  const addQuestion = () => {
    const newQuestion: Question = {
      id: `q-${Date.now()}`,
      title: 'New Question',
      type: 'short-text',
      required: false,
    };
    setSurvey(prev => ({ ...prev, questions: [...prev.questions, newQuestion] }));
    setSelectedQuestionId(newQuestion.id);
  };

  const deleteQuestion = (id: string) => {
    setSurvey(prev => ({
        ...prev,
        questions: prev.questions.filter(q => q.id !== id),
    }));
    if (selectedQuestionId === id) {
        setSelectedQuestionId(survey.questions[0]?.id || null);
    }
  };


  return (
    <div className="min-h-screen bg-secondary/50 flex flex-col">
       <header className="bg-background p-4 flex justify-between items-center border-b sticky top-0 z-10">
        <Logo />
        <div className="flex-1 max-w-md px-4">
            <Input defaultValue={survey.title} className="text-center font-headline text-lg"/>
        </div>
        <nav className="flex items-center gap-2">
          <Button variant="outline">
            <Eye className="mr-2 h-4 w-4" />
            Preview
          </Button>
          <Button>
            <Save className="mr-2 h-4 w-4" />
            Save Form
          </Button>
        </nav>
      </header>
      <div className="flex-grow grid md:grid-cols-[1fr_2fr] lg:grid-cols-[1fr_3fr] gap-6 p-6">
        {/* Left Panel: Questions List */}
        <div className="bg-background rounded-lg border p-4 flex flex-col">
          <h2 className="text-lg font-headline font-semibold mb-4">Questions</h2>
          <div className="flex-grow space-y-2 overflow-y-auto">
            {survey.questions.map((q, index) => (
              <Card 
                key={q.id}
                onClick={() => setSelectedQuestionId(q.id)}
                className={cn(
                    "cursor-pointer hover:bg-secondary/80 transition-colors",
                    selectedQuestionId === q.id && "bg-secondary ring-2 ring-primary"
                )}
              >
                <CardContent className="p-3 flex items-center gap-3">
                  <GripVertical className="h-5 w-5 text-muted-foreground" />
                  <span className="flex-grow truncate">{index + 1}. {q.title}</span>
                  {q.required && <span className="text-destructive text-xs font-bold">*</span>}
                </CardContent>
              </Card>
            ))}
          </div>
          <Button onClick={addQuestion} className="mt-4">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Question
          </Button>
        </div>

        {/* Right Panel: Question Editor */}
        <div className="flex items-start justify-center">
            {selectedQuestion ? (
                <QuestionEditor 
                    question={selectedQuestion} 
                    onUpdate={updateQuestion}
                    onDelete={deleteQuestion}
                />
            ) : (
                <div className="text-center text-muted-foreground mt-20">
                    <p>Select a question to edit or add a new one.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}
