import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonButton, IonIcon, IonBadge, IonProgressBar } from '@ionic/react';
import { 
  checkboxOutline, 
  schoolOutline, 
  timeOutline, 
  sparkles, 
  trendingUpOutline,
  checkmarkCircle,
  alertCircleOutline,
  arrowForward
} from 'ionicons/icons';
import { TopHeader, BottomTabBar } from '../components/Navigation';
import { useAuth } from '../context/AuthContext';
import { api, TaskItem, Exam, StudySchedule, AiRecommendationResponse } from '../services/api';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [schedules, setSchedules] = useState<StudySchedule[]>([]);
  const [aiData, setAiData] = useState<AiRecommendationResponse | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tRes, eRes, sRes, aiRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/exams'),
        api.get('/schedules'),
        api.get('/ai/recommendations')
      ]);
      setTasks(tRes.data);
      setExams(eRes.data);
      setSchedules(sRes.data);
      setAiData(aiRes.data);
    } catch {
      // Mock defaults if offline / preview mode
      setTasks([
        { id: 1, title: 'Proyecto REST API C#', description: 'Entity Framework & SQLite', dueDate: '2026-08-14T23:59:00', priority: 'Alta', isCompleted: false, estimatedHours: 3.5 },
        { id: 2, title: 'Taller Lógica Proposicional', description: 'Ejercicios Cap 4', dueDate: '2026-08-16T18:00:00', priority: 'Media', isCompleted: false, estimatedHours: 2.0 },
        { id: 3, title: 'Lectura Cap. 2 Algoritmos', description: 'Complejidad Computacional', dueDate: '2026-08-12T12:00:00', priority: 'Baja', isCompleted: true, estimatedHours: 1.5 }
      ]);
      setExams([
        { id: 1, subjectId: 1, title: 'Parcial I: Bases de Datos', examDate: '2026-08-18T10:00:00', location: 'Aula 204', weightPercentage: 30 },
        { id: 2, subjectId: 2, title: 'Examen Final C# .NET', examDate: '2026-08-25T14:30:00', location: 'Lab de Cómputo B', weightPercentage: 40 }
      ]);
      setSchedules([
        { id: 1, dayOfWeek: 'Lunes', startTime: '09:00', endTime: '11:00', activityType: 'Clase', subject: { id: 1, name: 'Bases de Datos', code: 'BD-301', color: '#10b981', teacher: 'Dra. Martínez', creditHours: 3 } },
        { id: 2, dayOfWeek: 'Lunes', startTime: '15:00', endTime: '17:00', activityType: 'Estudio', subject: { id: 2, name: 'Programación C#', code: 'PROG-202', color: '#8b5cf6', teacher: 'Ing. Rodríguez', creditHours: 5 } },
        { id: 3, dayOfWeek: 'Martes', startTime: '10:00', endTime: '12:00', activityType: 'Repaso', subject: { id: 3, name: 'Matemáticas', code: 'MAT-101', color: '#3b82f6', teacher: 'Dr. García', creditHours: 4 } }
      ]);
      setAiData({
        recommendations: [
          '⚠️ **Alerta de Sobrecarga**: Tienes 14.5 hrs de carga estimada esta semana vs 12 hrs proyectadas.',
          '🔥 **Prioridad Alta**: Aborda la tarea de REST API C# durante la mañana.',
          '💡 **Método Pomodoro**: Estudia 45 min y toma 10 min de descanso activo.'
        ],
        overloadDetected: true,
        totalWeeklyStudyHours: 14.5,
        workloadStatus: 'Moderada / Ligera Sobrecarga',
        suggestedBreaks: ['Pausa activa a las 4:00 PM (15 min)', 'Descanso de hidratación tras 2h continuas']
      });
    }
  };

  const pendingTasks = tasks.filter(t => !t.isCompleted);
  const completedTasksCount = tasks.filter(t => t.isCompleted).length;
  const progressRatio = tasks.length > 0 ? completedTasksCount / tasks.length : 0;
  const totalStudyHours = tasks.reduce((sum, t) => sum + (t.estimatedHours || 2), 0);

  return (
    <IonPage>
      <TopHeader title="StudyPlanner AI" />
      
      <IonContent className="ion-padding">
        <div style={{ maxWidth: '800px', margin: '0 auto' }} className="animate-fade-in">
          
          {/* Welcome Banner */}
          <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem', background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.12), rgba(124, 58, 237, 0.12))' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2 style={{ margin: '0 0 6px 0', fontSize: '1.4rem', fontWeight: 800 }}>
                  ¡Hola, <span className="gradient-text">{user?.name || 'Estudiante'}</span>! 👋
                </h2>
                <p style={{ margin: 0, opacity: 0.8, fontSize: '0.9rem' }}>
                  Aquí tienes el resumen de tu rendimiento y planificación de hoy.
                </p>
              </div>
              <Link to="/ai-planner" style={{ textDecoration: 'none' }}>
                <IonButton shape="round" style={{ '--background': 'linear-gradient(135deg, #2563eb, #7c3aed)', fontWeight: 700 }}>
                  <IonIcon icon={sparkles} slot="start" />
                  Generar Plan IA
                </IonButton>
              </Link>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="glass-card" style={{ padding: '1.2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#2563eb', marginBottom: '8px' }}>
                <IonIcon icon={checkboxOutline} style={{ fontSize: '24px' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--ion-text-color)', opacity: 0.8 }}>Tareas Pendientes</span>
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{pendingTasks.length}</div>
            </div>

            <div className="glass-card" style={{ padding: '1.2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#7c3aed', marginBottom: '8px' }}>
                <IonIcon icon={schoolOutline} style={{ fontSize: '24px' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--ion-text-color)', opacity: 0.8 }}>Exámenes Próximos</span>
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{exams.length}</div>
            </div>

            <div className="glass-card" style={{ padding: '1.2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#10b981', marginBottom: '8px' }}>
                <IonIcon icon={timeOutline} style={{ fontSize: '24px' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--ion-text-color)', opacity: 0.8 }}>Horas de Estudio</span>
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{totalStudyHours}h</div>
            </div>

            <div className="glass-card" style={{ padding: '1.2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#f59e0b', marginBottom: '8px' }}>
                <IonIcon icon={trendingUpOutline} style={{ fontSize: '24px' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--ion-text-color)', opacity: 0.8 }}>Progreso Semanal</span>
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{Math.round(progressRatio * 100)}%</div>
            </div>
          </div>

          {/* Weekly Progress Bar */}
          <div className="glass-card" style={{ padding: '1.2rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Completado de Tareas Semanales</span>
              <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#2563eb' }}>{completedTasksCount} / {tasks.length}</span>
            </div>
            <IonProgressBar value={progressRatio} style={{ '--buffer-background': 'rgba(37,99,235,0.15)', '--progress-background': 'linear-gradient(90deg, #2563eb, #7c3aed)', height: '10px', borderRadius: '5px' }} />
          </div>

          {/* AI Insights Box */}
          {aiData && (
            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem', borderColor: aiData.overloadDetected ? 'rgba(245, 158, 11, 0.5)' : 'var(--card-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
                <IonIcon icon={sparkles} style={{ color: '#7c3aed', fontSize: '22px' }} />
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Recomendaciones Inteligentes de la IA</h3>
                {aiData.overloadDetected && (
                  <IonBadge color="warning" style={{ marginLeft: 'auto', borderRadius: '6px' }}>Sobrecarga Detectada</IonBadge>
                )}
              </div>
              <ul style={{ paddingLeft: '1.2rem', margin: 0, opacity: 0.9, lineHeight: 1.6, fontSize: '0.92rem' }}>
                {aiData.recommendations.map((rec, i) => (
                  <li key={i} style={{ marginBottom: '6px' }} dangerouslySetInnerHTML={{ __html: rec.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                ))}
              </ul>
            </div>
          )}

          {/* Pending Tasks & Upcoming Exams 2-Col Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
            
            {/* Tareas Urgentes */}
            <div className="glass-card" style={{ padding: '1.2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>Tareas Prioritarias</h3>
                <Link to="/tasks" style={{ color: '#2563eb', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>Ver todas</Link>
              </div>

              {pendingTasks.length === 0 ? (
                <p style={{ opacity: 0.6, fontSize: '0.9rem' }}>¡Excelente! No tienes tareas pendientes.</p>
              ) : (
                pendingTasks.slice(0, 3).map(task => (
                  <div key={task.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--card-border)' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{task.title}</div>
                      <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Vence: {new Date(task.dueDate).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</div>
                    </div>
                    <span className={`badge-${(task.priority || 'media').toLowerCase()}`} style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700 }}>
                      {task.priority || 'Media'}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Próximos Exámenes */}
            <div className="glass-card" style={{ padding: '1.2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>Próximos Exámenes</h3>
                <Link to="/exams" style={{ color: '#7c3aed', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>Ver exámenes</Link>
              </div>

              {exams.length === 0 ? (
                <p style={{ opacity: 0.6, fontSize: '0.9rem' }}>No tienes exámenes programados.</p>
              ) : (
                exams.slice(0, 3).map(exam => (
                  <div key={exam.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--card-border)' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{exam.title}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', opacity: 0.7, marginTop: '4px' }}>
                      <span>📅 {new Date(exam.examDate).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</span>
                      <span>⚖️ {exam.weightPercentage}% final</span>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>

        </div>
      </IonContent>

      <BottomTabBar />
    </IonPage>
  );
};
