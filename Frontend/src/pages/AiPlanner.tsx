import React, { useState, useEffect } from 'react';
import { 
  IonPage, 
  IonContent, 
  IonButton, 
  IonIcon, 
  IonBadge, 
  IonToast, 
  IonRange,
  IonSpinner
} from '@ionic/react';
import { 
  sparkles, 
  warningOutline, 
  shieldCheckmarkOutline, 
  barChartOutline, 
  flashOutline, 
  cafeOutline,
  checkmarkDoneOutline,
  refreshOutline
} from 'ionicons/icons';
import { TopHeader, BottomTabBar } from '../components/Navigation';
import { api, AiRecommendationResponse, StudyPlan } from '../services/api';

export const AiPlanner: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [aiRecs, setAiRecs] = useState<AiRecommendationResponse | null>(null);
  const [latestPlan, setLatestPlan] = useState<StudyPlan | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  // Form options for AI generation
  const [dailyHours, setDailyHours] = useState(4);
  const [focusExams, setFocusExams] = useState(true);
  const [includeRestBreaks, setIncludeRestBreaks] = useState(true);
  const [strategy, setStrategy] = useState('Prioridad por Fecha y Peso');

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const res = await api.get('/ai/recommendations');
      setAiRecs(res.data);
    } catch {
      setAiRecs({
        recommendations: [
          '⚠️ **Alerta de Sobrecarga**: Tienes 14.5 hrs de carga académica estimada vs 12 hrs proyectadas.',
          '🔥 Tienes **2 tareas de alta prioridad**. Abórdalas en tus horas pico de energía mental.',
          '🚨 Examen Próximo: **Bases de Datos** en menos de 7 días. Dedica al menos 2h diarias.',
          '💡 **Método Pomodoro**: Trabaja 25 min y descansa 5 min. Tras 4 ciclos, descansa 30 min.'
        ],
        overloadDetected: true,
        totalWeeklyStudyHours: 14.5,
        workloadStatus: 'Alta Carga (Sobrecarga Detectada)',
        suggestedBreaks: [
          'Pausa activa a las 5:00 PM (30 min con caminata ligera e hidratación)',
          'Micro-descanso de 5-10 min tras cada bloque de estudio contiguo'
        ]
      });
    }
  };

  const handleGeneratePlan = async () => {
    setLoading(true);
    try {
      const res = await api.post('/ai/generate-plan', {
        availableHoursPerDay: dailyHours,
        focusOnUpcomingExams: focusExams,
        includeRestBreaks: includeRestBreaks,
        strategy: strategy
      });
      setLatestPlan(res.data);
      setToastMsg('¡Nuevo Plan de Estudio Generado exitosamente!');
    } catch {
      // Offline fallback plan JSON structure
      const mockPlan: StudyPlan = {
        id: Date.now(),
        title: `Plan IA Optimizado - ${new Date().toLocaleDateString('es-ES')}`,
        generatedAt: new Date().toISOString(),
        strategy: strategy,
        status: 'Activo',
        detailsJson: JSON.stringify({
          TargetDailyHours: dailyHours,
          TotalActivitiesPlanned: 5,
          StrategyUsed: strategy,
          GeneratedBlocks: [
            { Day: 'Lunes', StartTime: '14:00', EndTime: '16:00', Activity: 'Preparación Examen: Bases de Datos', Subject: 'Bases de Datos', Color: '#10b981', Type: 'Examen', Tip: 'Toma 10 min de descanso cada 45 min.' },
            { Day: 'Lunes', StartTime: '16:30', EndTime: '18:30', Activity: 'Tarea: Proyecto REST API C#', Subject: 'Programación C#', Color: '#8b5cf6', Type: 'Tarea', Tip: 'Prioridad Alta' },
            { Day: 'Martes', StartTime: '15:00', EndTime: '17:00', Activity: 'Tarea: Taller de Lógica', Subject: 'Matemáticas', Color: '#3b82f6', Type: 'Tarea', Tip: 'Revisa apuntes del Cap 4' },
            { Day: 'Miércoles', StartTime: '14:00', EndTime: '16:00', Activity: 'Repaso Intensivo: Examen C#', Subject: 'Programación C#', Color: '#8b5cf6', Type: 'Examen', Tip: 'Active Recall' },
            { Day: 'Jueves', StartTime: '15:00', EndTime: '16:30', Activity: 'Lectura Algoritmos', Subject: 'Programación C#', Color: '#8b5cf6', Type: 'Tarea', Tip: 'Toma café o té durante el descanso' }
          ],
          Advice: "Se han distribuido tus materias con mayor ponderación al inicio de la semana para asegurar máxima retención."
        })
      };
      setLatestPlan(mockPlan);
      setToastMsg('Plan generado en modo simulación');
    } finally {
      setLoading(false);
    }
  };

  const parsedPlanDetails = latestPlan?.detailsJson ? JSON.parse(latestPlan.detailsJson) : null;

  return (
    <IonPage>
      <TopHeader title="Planificador Inteligente IA" />

      <IonContent className="ion-padding">
        <div style={{ maxWidth: '850px', margin: '0 auto' }} className="animate-fade-in">
          
          {/* Header Banner */}
          <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem', background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.15), rgba(37, 99, 235, 0.15))' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <IonIcon icon={sparkles} style={{ fontSize: '32px', color: '#7c3aed' }} />
              <div>
                <h2 style={{ margin: 0, fontWeight: 800, fontSize: '1.4rem' }}>Asistente IA de Productividad</h2>
                <p style={{ margin: 0, opacity: 0.8, fontSize: '0.9rem' }}>Genera horarios personalizados y evita la sobrecarga académica</p>
              </div>
            </div>
          </div>

          {/* AI Workload Diagnosis Card */}
          {aiRecs && (
            <div className="glass-card" style={{ padding: '1.4rem', marginBottom: '1.5rem', borderLeft: aiRecs.overloadDetected ? '6px solid #f59e0b' : '6px solid #10b981' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <IonIcon icon={aiRecs.overloadDetected ? warningOutline : shieldCheckmarkOutline} style={{ fontSize: '24px', color: aiRecs.overloadDetected ? '#f59e0b' : '#10b981' }} />
                  <h3 style={{ margin: 0, fontWeight: 800, fontSize: '1.1rem' }}>Diagnóstico de Carga Académica</h3>
                </div>
                <IonBadge color={aiRecs.overloadDetected ? 'warning' : 'success'} style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                  {aiRecs.workloadStatus}
                </IonBadge>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--input-bg)', padding: '10px 14px', borderRadius: '10px' }}>
                  <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Demanda Semanal Estimada</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2563eb' }}>{aiRecs.totalWeeklyStudyHours} horas</div>
                </div>

                <div style={{ background: 'var(--input-bg)', padding: '10px 14px', borderRadius: '10px' }}>
                  <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Riesgo de Burnout</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: aiRecs.overloadDetected ? '#ef4444' : '#10b981' }}>
                    {aiRecs.overloadDetected ? 'Alto' : 'Bajo'}
                  </div>
                </div>
              </div>

              {/* Recommendations List */}
              <h4 style={{ margin: '12px 0 8px 0', fontSize: '0.95rem', fontWeight: 700 }}>💡 Recomendaciones de Organización:</h4>
              <ul style={{ paddingLeft: '1.2rem', margin: 0, opacity: 0.9, fontSize: '0.9rem', lineHeight: 1.6 }}>
                {aiRecs.recommendations.map((rec, idx) => (
                  <li key={idx} dangerouslySetInnerHTML={{ __html: rec.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                ))}
              </ul>

              {/* Suggested Breaks */}
              {aiRecs.suggestedBreaks.length > 0 && (
                <div style={{ marginTop: '1rem', paddingTop: '10px', borderTop: '1px dashed var(--card-border)' }}>
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '0.9rem', fontWeight: 700, color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <IonIcon icon={cafeOutline} /> Descansos Sugeridos para Prevenir Estrés:
                  </h4>
                  <ul style={{ paddingLeft: '1.2rem', margin: 0, opacity: 0.85, fontSize: '0.88rem' }}>
                    {aiRecs.suggestedBreaks.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* AI Generator Controls */}
          <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontWeight: 800, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <IonIcon icon={flashOutline} style={{ color: '#7c3aed' }} /> Configurar y Generar Plan de Estudio
            </h3>

            <div style={{ marginBottom: '1.2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
                <span>Disponibilidad Diaria para Estudio:</span>
                <span style={{ color: '#7c3aed', fontWeight: 800 }}>{dailyHours} horas/día</span>
              </div>
              <IonRange min={1} max={10} pin={true} value={dailyHours} onIonChange={e => setDailyHours(e.detail.value as number)} color="secondary" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.2rem' }}>
              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Estrategia de Optimización</label>
                <select className="custom-input" value={strategy} onChange={e => setStrategy(e.target.value)}>
                  <option value="Prioridad por Fecha y Peso">Fecha de Entrega & Ponderación</option>
                  <option value="Técnica Pomodoro">Método Pomodoro (25/5 min)</option>
                  <option value="Repetición Espaciada">Repetición Espaciada (1, 3, 7 días)</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                  <input type="checkbox" checked={focusExams} onChange={e => setFocusExams(e.target.checked)} style={{ accentColor: '#7c3aed' }} />
                  Priorizar Exámenes Próximos
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                  <input type="checkbox" checked={includeRestBreaks} onChange={e => setIncludeRestBreaks(e.target.checked)} style={{ accentColor: '#7c3aed' }} />
                  Insertar Pausas de Descanso
                </label>
              </div>
            </div>

            <IonButton 
              expand="block" 
              shape="round" 
              disabled={loading}
              onClick={handleGeneratePlan}
              style={{ '--background': 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)', fontWeight: 800, height: '48px' }}
            >
              {loading ? <IonSpinner name="crescent" /> : <><IonIcon icon={sparkles} slot="start" /> Generar Plan Optimizado con IA</>}
            </IonButton>
          </div>

          {/* Generated Plan Output */}
          {parsedPlanDetails && (
            <div className="glass-card animate-fade-in" style={{ padding: '1.5rem', marginBottom: '1.5rem', borderTop: '5px solid #7c3aed' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, fontWeight: 800, fontSize: '1.2rem' }}>{latestPlan?.title}</h3>
                <IonBadge color="success">Plan Activo</IonBadge>
              </div>

              <p style={{ margin: '0 0 1rem 0', opacity: 0.85, fontSize: '0.92rem', background: 'var(--input-bg)', padding: '10px 14px', borderRadius: '10px' }}>
                💬 <strong>Consejo IA:</strong> {parsedPlanDetails.Advice}
              </p>

              <h4 style={{ margin: '1rem 0 10px 0', fontSize: '1rem', fontWeight: 700 }}>Bloques de Estudio Programados Automáticamente:</h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {parsedPlanDetails.GeneratedBlocks?.map((block: any, idx: number) => (
                  <div key={idx} style={{ padding: '12px 14px', borderRadius: '10px', background: 'var(--input-bg)', borderLeft: `5px solid ${block.Color || '#2563eb'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, opacity: 0.8 }}>{block.Day} | {block.StartTime} - {block.EndTime}</div>
                      <div style={{ fontWeight: 800, fontSize: '1rem', margin: '2px 0' }}>{block.Activity}</div>
                      {block.Tip && <div style={{ fontSize: '0.82rem', color: '#10b981', fontWeight: 600 }}>💡 {block.Tip}</div>}
                    </div>
                    <IonBadge color={block.Type === 'Examen' ? 'danger' : 'primary'}>{block.Type}</IonBadge>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        <IonToast isOpen={!!toastMsg} message={toastMsg} duration={3000} onDidDismiss={() => setToastMsg('')} />
      </IonContent>

      <BottomTabBar />
    </IonPage>
  );
};
