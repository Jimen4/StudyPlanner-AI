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
  IonBadge,
  IonToast
} from '@ionic/react';
import { addOutline, schoolOutline, createOutline, trashOutline, locationOutline, calendarOutline } from 'ionicons/icons';
import { TopHeader, BottomTabBar } from '../components/Navigation';
import { api, Exam, Subject } from '../services/api';

export const Exams: React.FC = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  // Form
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState<number>(1);
  const [examDate, setExamDate] = useState(new Date(Date.now() + 604800000).toISOString().substring(0, 16));
  const [location, setLocation] = useState('Aula 204');
  const [weightPercentage, setWeightPercentage] = useState(25);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [eRes, sRes] = await Promise.all([api.get('/exams'), api.get('/subjects')]);
      setExams(eRes.data);
      setSubjects(sRes.data);
      if (sRes.data.length > 0) setSubjectId(sRes.data[0].id);
    } catch {
      setExams([
        { id: 1, subjectId: 1, title: 'Parcial I: Bases de Datos', examDate: '2026-08-18T10:00:00', location: 'Aula 204', weightPercentage: 30, subject: { id: 1, name: 'Bases de Datos SQLite', code: 'BD-301', color: '#10b981', teacher: 'Dra. Martínez', creditHours: 3 } },
        { id: 2, subjectId: 2, title: 'Examen Final C# .NET', examDate: '2026-08-25T14:30:00', location: 'Lab Cómputo B', weightPercentage: 40, subject: { id: 2, name: 'Programación C#', code: 'PROG-202', color: '#8b5cf6', teacher: 'Ing. Rodríguez', creditHours: 5 } }
      ]);
      setSubjects([
        { id: 1, name: 'Bases de Datos SQLite', code: 'BD-301', color: '#10b981', teacher: 'Dra. Martínez', creditHours: 3 },
        { id: 2, name: 'Programación C#', code: 'PROG-202', color: '#8b5cf6', teacher: 'Ing. Rodríguez', creditHours: 5 }
      ]);
    }
  };

  const handleOpenModal = (exam?: Exam) => {
    if (exam) {
      setEditingExam(exam);
      setTitle(exam.title);
      setSubjectId(exam.subjectId);
      setExamDate(new Date(exam.examDate).toISOString().substring(0, 16));
      setLocation(exam.location);
      setWeightPercentage(exam.weightPercentage);
    } else {
      setEditingExam(null);
      setTitle('');
      setExamDate(new Date(Date.now() + 604800000).toISOString().substring(0, 16));
      setLocation('Aula Principal');
      setWeightPercentage(25);
    }
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !subjectId) return;

    const payload = {
      title,
      subjectId: Number(subjectId),
      examDate: new Date(examDate).toISOString(),
      location,
      weightPercentage: Number(weightPercentage)
    };

    try {
      if (editingExam) {
        await api.put(`/exams/${editingExam.id}`, payload);
        setExams(prev => prev.map(ex => ex.id === editingExam.id ? { ...ex, ...payload } : ex));
        setToastMsg('Examen actualizado');
      } else {
        const res = await api.post('/exams', payload);
        setExams(prev => [res.data, ...prev]);
        setToastMsg('Nuevo examen registrado');
      }
    } catch {
      if (editingExam) {
        setExams(prev => prev.map(ex => ex.id === editingExam.id ? { ...ex, ...payload } : ex));
      } else {
        setExams(prev => [{ id: Date.now(), ...payload }, ...prev]);
      }
      setToastMsg('Guardado localmente');
    } finally {
      setShowModal(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Seguro que deseas eliminar este examen?')) return;
    setExams(prev => prev.filter(e => e.id !== id));
    try {
      await api.delete(`/exams/${id}`);
      setToastMsg('Examen eliminado');
    } catch {
      setToastMsg('Eliminado localmente');
    }
  };

  return (
    <IonPage>
      <TopHeader title="Gestión de Exámenes" />

      <IonContent className="ion-padding">
        <div style={{ maxWidth: '800px', margin: '0 auto' }} className="animate-fade-in">
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ margin: 0, fontWeight: 800, fontSize: '1.4rem' }}>Calendario de Exámenes</h2>
              <p style={{ margin: 0, opacity: 0.7, fontSize: '0.88rem' }}>Planifica tu preparación con anticipación</p>
            </div>
            <IonButton shape="round" onClick={() => handleOpenModal()} style={{ '--background': 'linear-gradient(135deg, #2563eb, #7c3aed)', fontWeight: 700 }}>
              <IonIcon icon={addOutline} slot="start" />
              Nuevo Examen
            </IonButton>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.2rem' }}>
            {exams.length === 0 ? (
              <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', gridColumn: '1/-1', opacity: 0.7 }}>
                <IonIcon icon={schoolOutline} style={{ fontSize: '48px', color: '#7c3aed', marginBottom: '8px' }} />
                <p style={{ margin: 0 }}>No tienes exámenes registrados.</p>
              </div>
            ) : (
              exams.map(exam => {
                const sub = subjects.find(s => s.id === exam.subjectId) || exam.subject;
                const daysRemaining = Math.max(0, Math.ceil((new Date(exam.examDate).getTime() - Date.now()) / (1000 * 3600 * 24)));

                return (
                  <div key={exam.id} className="glass-card" style={{ padding: '1.4rem', borderLeft: `6px solid ${sub?.color || '#7c3aed'}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, padding: '3px 8px', borderRadius: '6px', background: 'rgba(124,58,237,0.15)', color: '#7c3aed' }}>
                        {sub?.name || 'Materia'}
                      </span>
                      <IonBadge color={daysRemaining <= 3 ? 'danger' : 'primary'}>
                        {daysRemaining === 0 ? '¡Hoy!' : `${daysRemaining} días restantes`}
                      </IonBadge>
                    </div>

                    <h3 style={{ fontWeight: 800, fontSize: '1.15rem', margin: '12px 0 6px 0' }}>{exam.title}</h3>

                    <div style={{ fontSize: '0.85rem', opacity: 0.8, display: 'flex', flexDirection: 'column', gap: '4px', margin: '10px 0 14px 0' }}>
                      <div>📅 <strong>Fecha:</strong> {new Date(exam.examDate).toLocaleString('es-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</div>
                      <div>📍 <strong>Ubicación:</strong> {exam.location}</div>
                      <div>⚖️ <strong>Ponderación:</strong> {exam.weightPercentage}% de la nota final</div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px', borderTop: '1px solid var(--card-border)', paddingTop: '10px' }}>
                      <IonButton fill="clear" size="small" onClick={() => handleOpenModal(exam)}>
                        <IonIcon icon={createOutline} slot="icon-only" color="primary" />
                      </IonButton>
                      <IonButton fill="clear" size="small" onClick={() => handleDelete(exam.id)}>
                        <IonIcon icon={trashOutline} slot="icon-only" color="danger" />
                      </IonButton>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>

        {/* Create/Edit Modal */}
        <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)}>
          <IonHeader>
            <IonToolbar style={{ '--background': 'var(--card-bg)' }}>
              <IonTitle>{editingExam ? 'Editar Examen' : 'Nuevo Examen'}</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setShowModal(false)}>Cancelar</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <form onSubmit={handleSave} style={{ maxWidth: '500px', margin: '0 auto' }}>
              <div style={{ marginBottom: '1.2rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Título del Examen</label>
                <input type="text" className="custom-input" placeholder="Ej: Parcial I: Programación C#" value={title} onChange={e => setTitle(e.target.value)} required />
              </div>

              <div style={{ marginBottom: '1.2rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Materia Asociada</label>
                <select className="custom-input" value={subjectId} onChange={e => setSubjectId(Number(e.target.value))}>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '1.2rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Fecha y Hora</label>
                <input type="datetime-local" className="custom-input" value={examDate} onChange={e => setExamDate(e.target.value)} required />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Ubicación / Aula</label>
                  <input type="text" className="custom-input" value={location} onChange={e => setLocation(e.target.value)} />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Ponderación (%)</label>
                  <input type="number" className="custom-input" value={weightPercentage} onChange={e => setWeightPercentage(Number(e.target.value))} />
                </div>
              </div>

              <IonButton type="submit" expand="block" shape="round" style={{ '--background': 'linear-gradient(135deg, #2563eb, #7c3aed)', fontWeight: 700 }}>
                {editingExam ? 'Guardar Cambios' : 'Registrar Examen'}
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
