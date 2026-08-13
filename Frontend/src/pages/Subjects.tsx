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
  IonToast
} from '@ionic/react';
import { addOutline, bookOutline, createOutline, trashOutline, personOutline } from 'ionicons/icons';
import { TopHeader, BottomTabBar } from '../components/Navigation';
import { api, Subject } from '../services/api';

export const Subjects: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  // Form
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [color, setColor] = useState('#3B82F6');
  const [teacher, setTeacher] = useState('');
  const [creditHours, setCreditHours] = useState(3);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/subjects');
      setSubjects(res.data);
    } catch {
      setSubjects([
        { id: 1, name: 'Bases de Datos SQLite', code: 'BD-301', color: '#10b981', teacher: 'Dra. Martínez', creditHours: 3 },
        { id: 2, name: 'Programación C# & .NET', code: 'PROG-202', color: '#8b5cf6', teacher: 'Ing. Rodríguez', creditHours: 5 },
        { id: 3, name: 'Matemáticas Discretas', code: 'MAT-101', color: '#3b82f6', teacher: 'Dr. García', creditHours: 4 }
      ]);
    }
  };

  const handleOpenModal = (subject?: Subject) => {
    if (subject) {
      setEditingSubject(subject);
      setName(subject.name);
      setCode(subject.code);
      setColor(subject.color);
      setTeacher(subject.teacher);
      setCreditHours(subject.creditHours);
    } else {
      setEditingSubject(null);
      setName('');
      setCode('');
      setColor('#3B82F6');
      setTeacher('');
      setCreditHours(3);
    }
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const payload = {
      name,
      code,
      color,
      teacher,
      creditHours: Number(creditHours)
    };

    try {
      if (editingSubject) {
        await api.put(`/subjects/${editingSubject.id}`, payload);
        setSubjects(prev => prev.map(s => s.id === editingSubject.id ? { ...s, ...payload } : s));
        setToastMsg('Materia actualizada');
      } else {
        const res = await api.post('/subjects', payload);
        setSubjects(prev => [...prev, res.data]);
        setToastMsg('Materia agregada');
      }
    } catch {
      if (editingSubject) {
        setSubjects(prev => prev.map(s => s.id === editingSubject.id ? { ...s, ...payload } : s));
      } else {
        setSubjects(prev => [...prev, { id: Date.now(), ...payload }]);
      }
      setToastMsg('Guardado localmente');
    } finally {
      setShowModal(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Eliminar esta materia?')) return;
    setSubjects(prev => prev.filter(s => s.id !== id));
    try {
      await api.delete(`/subjects/${id}`);
      setToastMsg('Materia eliminada');
    } catch {
      setToastMsg('Eliminado localmente');
    }
  };

  return (
    <IonPage>
      <TopHeader title="Materias Académicas" />

      <IonContent className="ion-padding">
        <div style={{ maxWidth: '800px', margin: '0 auto' }} className="animate-fade-in">
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ margin: 0, fontWeight: 800, fontSize: '1.4rem' }}>Mis Materias</h2>
              <p style={{ margin: 0, opacity: 0.7, fontSize: '0.88rem' }}>Asignaturas registradas en tu plan de estudio</p>
            </div>
            <IonButton shape="round" onClick={() => handleOpenModal()} style={{ '--background': 'linear-gradient(135deg, #2563eb, #7c3aed)', fontWeight: 700 }}>
              <IonIcon icon={addOutline} slot="start" />
              Nueva Materia
            </IonButton>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.2rem' }}>
            {subjects.map(subject => (
              <div key={subject.id} className="glass-card" style={{ padding: '1.4rem', borderTop: `5px solid ${subject.color}` }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: subject.color, textTransform: 'uppercase' }}>
                  {subject.code || 'MATERIA'}
                </div>
                <h3 style={{ margin: '6px 0 10px 0', fontWeight: 800, fontSize: '1.1rem' }}>{subject.name}</h3>
                
                <div style={{ fontSize: '0.85rem', opacity: 0.8, display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '12px' }}>
                  <div>👨‍🏫 <strong>Profesor:</strong> {subject.teacher || 'Por asignar'}</div>
                  <div>🎓 <strong>Créditos:</strong> {subject.creditHours} U.C.</div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px', borderTop: '1px solid var(--card-border)', paddingTop: '8px' }}>
                  <IonButton fill="clear" size="small" onClick={() => handleOpenModal(subject)}>
                    <IonIcon icon={createOutline} slot="icon-only" color="primary" />
                  </IonButton>
                  <IonButton fill="clear" size="small" onClick={() => handleDelete(subject.id)}>
                    <IonIcon icon={trashOutline} slot="icon-only" color="danger" />
                  </IonButton>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Modal */}
        <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)}>
          <IonHeader>
            <IonToolbar style={{ '--background': 'var(--card-bg)' }}>
              <IonTitle>{editingSubject ? 'Editar Materia' : 'Nueva Materia'}</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setShowModal(false)}>Cancelar</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <form onSubmit={handleSave} style={{ maxWidth: '480px', margin: '0 auto' }}>
              <div style={{ marginBottom: '1.2rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Nombre de la Materia</label>
                <input type="text" className="custom-input" placeholder="Ej: Programación C#" value={name} onChange={e => setName(e.target.value)} required />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.2rem' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Código</label>
                  <input type="text" className="custom-input" placeholder="PROG-202" value={code} onChange={e => setCode(e.target.value)} />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Color Distintivo</label>
                  <input type="color" className="custom-input" value={color} onChange={e => setColor(e.target.value)} style={{ height: '45px', padding: '4px' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Profesor / Docente</label>
                  <input type="text" className="custom-input" placeholder="Ing. Rodríguez" value={teacher} onChange={e => setTeacher(e.target.value)} />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Créditos</label>
                  <input type="number" className="custom-input" value={creditHours} onChange={e => setCreditHours(Number(e.target.value))} />
                </div>
              </div>

              <IonButton type="submit" expand="block" shape="round" style={{ '--background': 'linear-gradient(135deg, #2563eb, #7c3aed)', fontWeight: 700 }}>
                {editingSubject ? 'Guardar Cambios' : 'Registrar Materia'}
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
