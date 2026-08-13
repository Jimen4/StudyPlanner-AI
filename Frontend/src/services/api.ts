import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api'; // ASP.NET Core API URL

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to add JWT Auth Token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('studyplanner_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Interfaces
export interface User {
  id: number;
  name: string;
  email: string;
  dailyTargetHours: number;
  themePreference: string;
  token?: string;
}

export interface Subject {
  id: number;
  userId?: number;
  name: string;
  code: string;
  color: string;
  teacher: string;
  creditHours: number;
}

export interface TaskItem {
  id: number;
  userId?: number;
  subjectId?: number | null;
  title: string;
  description: string;
  dueDate: string;
  priority: 'Alta' | 'Media' | 'Baja';
  isCompleted: boolean;
  estimatedHours: number;
  subject?: Subject;
}

export interface Exam {
  id: number;
  userId?: number;
  subjectId: number;
  title: string;
  examDate: string;
  location: string;
  weightPercentage: number;
  subject?: Subject;
}

export interface StudySchedule {
  id: number;
  userId?: number;
  subjectId?: number | null;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  activityType: string;
  subject?: Subject;
}

export interface NotificationItem {
  id: number;
  userId?: number;
  title: string;
  message: string;
  dateScheduled: string;
  type: 'Task' | 'Exam' | 'Schedule' | 'AI';
  isRead: boolean;
}

export interface StudyPlan {
  id: number;
  userId?: number;
  title: string;
  generatedAt: string;
  strategy: string;
  status: string;
  detailsJson: string;
}

export interface AiRecommendationResponse {
  recommendations: string[];
  overloadDetected: boolean;
  totalWeeklyStudyHours: number;
  workloadStatus: string;
  suggestedBreaks: string[];
}
