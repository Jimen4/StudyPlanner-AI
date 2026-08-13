import React, { useState, useEffect } from 'react';
import { 
  IonPage, 
  IonContent, 
  IonButton, 
  IonIcon, 
  IonModal, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonButtons, 
  IonToast,
  IonBadge
} from '@ionic/react';
import { addOutline, calendarOutline, timeOutline, createOutline, trashOutline, bookOutline } from 'ionicons/icons';
import { TopHeader, BottomTabBar } from '../components/Navigation';
import { api, StudySchedule, Subject } from '../services/api';
import { Link } from 'react-router-dom';

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export const Schedule: React.FC = () => {
  const [schedules, setSchedules] = useState<StudySchedule[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [activeDay, setActiveDay] = useState('Lunes');
  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<StudySchedule | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  // Form State
  const [dayOfWeek, setDayOfWeek] = useState('Lunes');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [activityType, setActivityType] = useState('Estudio');
  const [subjectId, setSubjectId] = useState<number | undefined>(undefined);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sRes, subRes] = await Promise.all([api.get('/schedules'), api.get('/subjects')]);
      setSchedules(sRes.data);
      setSubjects(subRes.data);
    } catch {
      setSchedules([
        { id: 1, dayOfWeek: 'Lunes', startTime: '09:00', endTime: '11:00', activityType: 'Clase', subject: { id: 1, name: 'Bases de Datos', code: 'BD-301', color: '#10b981', teacher: 'Dra. Martínez', creditHours: 3 } },
        { id: 2, dayOfWeek: 'Lunes', startTime: '14:00', endTime: '16:00', activityType: 'Estudio', subject: { id: 2, name: 'Programación C#', code: 'PROG-202', color: '#8b5cf6', teacher: 'Ing. Rodríguez', creditHours: 5 } },
        { id: 3, dayOfWeek: 'Martes', startTime: '10:00', endTime: '12:00', activityType: 'Repaso', subject: { id: 3, name: 'Matemáticas', code: 'MAT-101', color: '#3b82f6', teacher: 'Dr. García', creditHours: 4 } },
        { id: 4, dayOfWeek: 'Miércoles', startTime: '15:00', endTime: '16:00', activityType: 'Descanso', subject: undefined }
      ]);
      setSubjects([
        { id: 1, name: 'Bases de Datos', code: 'BD-301', color: '#10b981', teacher: 'Dra. Martínez', creditHours: 3 },
        { id: 2, name: 'Programación C#', code: 'PROG-202', color: '#8b5cf6', teacher: 'Ing. Rodríguez', creditHours: 5 },
        { id: 3, name: 'Matemáticas', code: 'MAT-101', color: '#3b82f6', teacher: 'Dr. García', creditHours: 4 }
      ]);
    }
  };

  const handleOpenModal = (sch?: StudySchedule) => {
    if (sch) {
      setEditingSchedule(sch);
      setDayOfWeek(sch.dayOfWeek);
      setStartTime(sch.startTime);
      setEndTime(sch.endTime);
      setActivityType(sch.activityType);
      setSubjectId(sch.subjectId ?? undefined);
    } else {
      setEditingSchedule(null);
      setDayOfWeek(activeDay);
      setStartTime('14:00');
      setEndTime('16:00');
      setActivityType('Estudio');
      setSubjectId(undefined);
    }
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      dayOfWeek,
      startTime,
      endTime,
      activityType,
      subjectId: subjectId ? Number(subjectId) : null
    };

    try {
      if (editingSchedule) {
        await api.put(`/schedules/${editingSchedule.id}`, payload);
        setSchedules(prev => prev.map(s => s.id === editingSchedule.id ? { ...s, ...payload } : s));
        setToastMsg('Horario actualizado');
      } else {
        const res = await api.post('/schedules', payload);
        setSchedules(prev => [...prev, res.data]);
        setToastMsg('Nuevo horario agregado');
      }
    } catch {
      if (editingSchedule) {
        setSchedules(prev => prev.map(s => s.id === editingSchedule.id ? { ...s, ...payload } : s));
      } else {
        setSchedules(prev => [...prev, { id: Date.now(), ...payload }]);
      }
      setToastMsg('Guardado localmente');
    } finally {
      setShowModal(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Eliminar esta sesión de estudio?')) return;
    setSchedules(prev => prev.filter(s => s.id !== id));
    try {
      await api.delete(`/schedules/${id}`);
      setToastMsg('Bloque de horario eliminado');
    } catch {
      setToastMsg('Eliminado localmente');
    }
  };

  const currentDaySchedules = schedules.filter(s => s.dayOfWeek.toLowerCase() === activeDay.toLowerCase());

  return (
    <IonPage>
      <TopHeader title="Horario Semanal" />

      <IonContent className="ion-padding">
        <div style={{ maxWidth: '850px', margin: '0 auto' }} className="animate-fade-in">
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h2 style={{ margin: 0, fontWeight: 800, fontSize: '1.4rem' }}>Calendario de Estudio</h2>
              <p style={{ margin: 0, opacity: 0.7, fontSize: '0.88rem' }}>Organiza tus bloques de clases y estudio por día y hora</p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Link to="/subjects" style={{ textDecoration: 'none' }}>
                <IonButton fill="outline" shape="round">
                  <IonIcon icon={bookOutline} slot="start" />
                  Materias
                </IonButton>
              </Link>
              <IonButton shape="round" onClick={() => handleOpenModal()} style={{ '--background': 'linear-gradient(135deg, #2563eb, #7c3aed)', fontWeight: 700 }}>
                <IonIcon icon={addOutline} slot="start" />
                Agregar Bloque
              </IonButton>
            </div>
          </div>

          {/* Days Tabs Header */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '1.5rem' }}>
            {DAYS.map(day => (
              <button
                key={day}
                onClick={() => setActiveDay(day)}
                style={{
                  padding: '10px 18px',
                  borderRadius: '12px',
                  border: '1px solid var(--card-border)',
                  background: activeDay === day ? 'linear-gradient(135deg, #2563eb, #7c3aed)' : 'var(--card-bg)',
                  color: activeDay === day ? '#ffffff' : 'var(--ion-text-color)',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s ease'
                }}
              >
                {day}
              </button>
            ))}
          </div>

          {/* Schedule Slots */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {currentDaySchedules.length === 0 ? (
              <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center', opacity: 0.7 }}>
                <IonIcon icon={calendarOutline} style={{ fontSize: '48px', color: '#2563eb', marginBottom: '8px' }} />
                <h3 style={{ margin: '0 0 6px 0', fontSize: '1.1rem' }}>Día Libre o Sin Bloques</h3>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>No tienes actividades registradas para el {activeDay}. Usa "Agregar Bloque" o consulta el Planificador IA.</p>
              </div>
            ) : (
              currentDaySchedules
                .sort((a, b) => a.startTime.localeCompare(b.startTime))
                .map(sch => {
                  const sub = subjects.find(s => s.id === sch.subjectId) || sch.subject;
                  return (
                    <div key={sch.id} className="glass-card" style={{ padding: '1.2rem', borderLeft: `6px solid ${sub?.color || '#3b82f6'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#2563eb', minWidth: '100px' }}>
                          ⏰ {sch.startTime} - {sch.endTime}
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                            {sub?.name || sch.activityType}
                          </div>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.82rem', opacity: 0.8, marginTop: '4px' }}>
                            <IonBadge color={sch.activityType === 'Clase' ? 'primary' : sch.activityType === 'Descanso' ? 'success' : 'secondary'}>
                              {sch.activityType}
                            </IonBadge>
                            {sub && <span>👨‍🏫 {sub.teacher}</span>}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '4px' }}>
                        <IonButton fill="clear" size="small" onClick={() => handleOpenModal(sch)}>
                          <IonIcon icon={createOutline} slot="icon-only" color="primary" />
                        </IonButton>
                        <IonButton fill="clear" size="small" onClick={() => handleDelete(sch.id)}>
                          <IonIcon icon={trashOutline} slot="icon-only" color="danger" />
                        </IonButton>
                      </div>
                    </div>
                  );
                })
            )}
          </div>

        </div>

        {/* Modal */}
        <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)}>
          <IonHeader>
            <IonToolbar style={{ '--background': 'var(--card-bg)' }}>
              <IonTitle>{editingSchedule ? 'Editar Bloque' : 'Nuevo Bloque de Horario'}</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setShowModal(false)}>Cancelar</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <form onSubmit={handleSave} style={{ maxWidth: '480px', margin: '0 auto' }}>
              <div style={{ marginBottom: '1.2rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Día de la Semana</label>
                <select className="custom-input" value={dayOfWeek} onChange={e => setDayOfWeek(e.target.value)}>
                  {DAYS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.2rem' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Hora Inicio</label>
                  <input type="time" className="custom-input" value={startTime} onChange={e => setStartTime(e.target.value)} required />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Hora Fin</label>
                  <input type="time" className="custom-input" value={endTime} onChange={e => setEndTime(e.target.value)} required />
                </div>
              </div>

              <div style={{ marginBottom: '1.2rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Tipo de Actividad</label>
                <select className="custom-input" value={activityType} onChange={e => setActivityType(e.target.value)}>
                  <option value="Clase">Clase Presencial / Virtual</option>
                  <option value="Estudio">Sesión de Estudio Autónomo</option>
                  <option value="Repaso">Repaso de Examen</option>
                  <option value="Descanso">Descanso / Pausa Activa</option>
                </select>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Materia (Opcional)</label>
                <select className="custom-input" value={subjectId || ''} onChange={e => setSubjectId(e.target.value ? Number(e.target.value) : undefined)}>
                  <option value="">-- Sin Materia Asignada --</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>

              <IonButton type="submit" expand="block" shape="round" style={{ '--background': 'linear-gradient(135deg, #2563eb, #7c3aed)', fontWeight: 700 }}>
                {editingSchedule ? 'Guardar Cambios' : 'Registrar Horario'}
              </IonButton>
            </form>
          </IonContent>
        </IonModal>

        <IonToast isOpen={!!toastMsg} message={toastMsg} duration={2500} onDidDismiss={() => setToastMsg('')} />
      </IonContent>

      <BottomTabBar />
    </IonPage>
  );
};
