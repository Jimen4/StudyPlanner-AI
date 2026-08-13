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
  IonSegment, 
  IonSegmentButton, 
  IonLabel,
  IonToast
} from '@ionic/react';
import { addOutline, checkmarkCircle, createOutline, trashOutline, filterOutline, timeOutline } from 'ionicons/icons';
import { TopHeader, BottomTabBar } from '../components/Navigation';
import { api, TaskItem, Subject } from '../services/api';

export const Tasks: React.FC = () => {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [filter, setFilter] = useState<'todas' | 'pendientes' | 'completadas'>('todas');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'Alta' | 'Media' | 'Baja'>('Media');
  const [dueDate, setDueDate] = useState(new Date().toISOString().substring(0, 16));
  const [estimatedHours, setEstimatedHours] = useState(2);
  const [subjectId, setSubjectId] = useState<number | undefined>(undefined);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tRes, sRes] = await Promise.all([api.get('/tasks'), api.get('/subjects')]);
      setTasks(tRes.data);
      setSubjects(sRes.data);
    } catch {
      setTasks([
        { id: 1, title: 'Proyecto API REST C#', description: 'Entity Framework & SQLite', dueDate: '2026-08-14T23:59:00', priority: 'Alta', isCompleted: false, estimatedHours: 3.5 },
        { id: 2, title: 'Taller Lógica Proposicional', description: 'Ejercicios Cap 4', dueDate: '2026-08-16T18:00:00', priority: 'Media', isCompleted: false, estimatedHours: 2.0 },
        { id: 3, title: 'Lectura Cap. 2 Algoritmos', description: 'Complejidad Computacional', dueDate: '2026-08-12T12:00:00', priority: 'Baja', isCompleted: true, estimatedHours: 1.5 }
      ]);
      setSubjects([
        { id: 1, name: 'Bases de Datos', code: 'BD-301', color: '#10b981', teacher: 'Dra. Martínez', creditHours: 3 },
        { id: 2, name: 'Programación C#', code: 'PROG-202', color: '#8b5cf6', teacher: 'Ing. Rodríguez', creditHours: 5 }
      ]);
    }
  };

  const handleOpenModal = (task?: TaskItem) => {
    if (task) {
      setEditingTask(task);
      setTitle(task.title);
      setDescription(task.description);
      setPriority(task.priority);
      setDueDate(new Date(task.dueDate).toISOString().substring(0, 16));
      setEstimatedHours(task.estimatedHours);
      setSubjectId(task.subjectId ?? undefined);
    } else {
      setEditingTask(null);
      setTitle('');
      setDescription('');
      setPriority('Media');
      setDueDate(new Date(Date.now() + 86400000).toISOString().substring(0, 16));
      setEstimatedHours(2);
      setSubjectId(undefined);
    }
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const payload = {
      title,
      description,
      priority,
      dueDate: new Date(dueDate).toISOString(),
      estimatedHours: Number(estimatedHours),
      subjectId: subjectId ? Number(subjectId) : null
    };

    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask.id}`, payload);
        setTasks(prev => prev.map(t => t.id === editingTask.id ? { ...t, ...payload } : t));
        setToastMsg('Tarea actualizada correctamente');
      } else {
        const res = await api.post('/tasks', payload);
        setTasks(prev => [res.data, ...prev]);
        setToastMsg('Nueva tarea registrada');
      }
    } catch {
      // Local state fallback
      if (editingTask) {
        setTasks(prev => prev.map(t => t.id === editingTask.id ? { ...t, ...payload, priority, isCompleted: t.isCompleted } : t));
      } else {
        setTasks(prev => [{ id: Date.now(), ...payload, priority, isCompleted: false }, ...prev]);
      }
      setToastMsg('Guardado localmente');
    } finally {
      setShowModal(false);
    }
  };

  const handleToggleComplete = async (task: TaskItem) => {
    const newStatus = !task.isCompleted;
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, isCompleted: newStatus } : t));
    try {
      await api.patch(`/tasks/${task.id}/toggle`);
    } catch {
      // already toggled locally
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta tarea?')) return;
    setTasks(prev => prev.filter(t => t.id !== id));
    try {
      await api.delete(`/tasks/${id}`);
      setToastMsg('Tarea eliminada');
    } catch {
      setToastMsg('Eliminado localmente');
    }
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'pendientes') return !t.isCompleted;
    if (filter === 'completadas') return t.isCompleted;
    return true;
  });

  return (
    <IonPage>
      <TopHeader title="Gestión de Tareas" />

      <IonContent className="ion-padding">
        <div style={{ maxWidth: '800px', margin: '0 auto' }} className="animate-fade-in">
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
            <div>
              <h2 style={{ margin: 0, fontWeight: 800, fontSize: '1.4rem' }}>Mis Tareas</h2>
              <p style={{ margin: 0, opacity: 0.7, fontSize: '0.88rem' }}>Organiza tus deberes y entregas académicas</p>
            </div>
            <IonButton shape="round" onClick={() => handleOpenModal()} style={{ '--background': 'linear-gradient(135deg, #2563eb, #7c3aed)', fontWeight: 700 }}>
              <IonIcon icon={addOutline} slot="start" />
              Nueva Tarea
            </IonButton>
          </div>

          {/* Segment Filter */}
          <IonSegment value={filter} onIonChange={e => setFilter(e.detail.value as any)} style={{ marginBottom: '1.5rem', background: 'var(--card-bg)', borderRadius: '12px', padding: '4px' }}>
            <IonSegmentButton value="todas">
              <IonLabel style={{ fontWeight: 600 }}>Todas ({tasks.length})</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="pendientes">
              <IonLabel style={{ fontWeight: 600 }}>Pendientes ({tasks.filter(t => !t.isCompleted).length})</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="completadas">
              <IonLabel style={{ fontWeight: 600 }}>Completadas ({tasks.filter(t => t.isCompleted).length})</IonLabel>
            </IonSegmentButton>
          </IonSegment>

          {/* Task List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredTasks.length === 0 ? (
              <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', opacity: 0.7 }}>
                <IonIcon icon={checkmarkCircle} style={{ fontSize: '48px', color: '#10b981', marginBottom: '8px' }} />
                <p style={{ margin: 0 }}>No hay tareas en esta sección.</p>
              </div>
            ) : (
              filteredTasks.map(task => (
                <div key={task.id} className="glass-card" style={{ padding: '1.2rem', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', opacity: task.isCompleted ? 0.6 : 1 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <input 
                      type="checkbox"
                      checked={task.isCompleted}
                      onChange={() => handleToggleComplete(task)}
                      style={{ width: '20px', height: '20px', cursor: 'pointer', marginTop: '3px', accentColor: '#2563eb' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1.05rem', textDecoration: task.isCompleted ? 'line-through' : 'none' }}>
                        {task.title}
                      </div>
                      {task.description && <p style={{ margin: '4px 0 8px 0', fontSize: '0.88rem', opacity: 0.8 }}>{task.description}</p>}
                      
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', fontSize: '0.8rem', opacity: 0.85, marginTop: '6px' }}>
                        <span className={`badge-${task.priority.toLowerCase()}`} style={{ padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>
                          {task.priority}
                        </span>
                        <span>📅 Entregar: {new Date(task.dueDate).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                        <span>⏱️ {task.estimatedHours}h estimadas</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '4px' }}>
                    <IonButton fill="clear" size="small" onClick={() => handleOpenModal(task)}>
                      <IonIcon icon={createOutline} slot="icon-only" color="primary" />
                    </IonButton>
                    <IonButton fill="clear" size="small" onClick={() => handleDelete(task.id)}>
                      <IonIcon icon={trashOutline} slot="icon-only" color="danger" />
                    </IonButton>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>

        {/* Create/Edit Modal */}
        <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)}>
          <IonHeader>
            <IonToolbar style={{ '--background': 'var(--card-bg)' }}>
              <IonTitle>{editingTask ? 'Editar Tarea' : 'Nueva Tarea'}</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setShowModal(false)}>Cancelar</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <form onSubmit={handleSave} style={{ maxWidth: '500px', margin: '0 auto' }}>
              <div style={{ marginBottom: '1.2rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Título de la Tarea</label>
                <input type="text" className="custom-input" placeholder="Ej: Proyecto API REST C#" value={title} onChange={e => setTitle(e.target.value)} required />
              </div>

              <div style={{ marginBottom: '1.2rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Descripción</label>
                <textarea className="custom-input" rows={3} placeholder="Detalles o instrucciones..." value={description} onChange={e => setDescription(e.target.value)} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.2rem' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Prioridad</label>
                  <select className="custom-input" value={priority} onChange={e => setPriority(e.target.value as any)}>
                    <option value="Alta">Alta</option>
                    <option value="Media">Media</option>
                    <option value="Baja">Baja</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Horas Estimadas</label>
                  <input type="number" step="0.5" className="custom-input" value={estimatedHours} onChange={e => setEstimatedHours(Number(e.target.value))} />
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Fecha y Hora de Entrega</label>
                <input type="datetime-local" className="custom-input" value={dueDate} onChange={e => setDueDate(e.target.value)} required />
              </div>

              <IonButton type="submit" expand="block" shape="round" style={{ '--background': 'linear-gradient(135deg, #2563eb, #7c3aed)', fontWeight: 700 }}>
                {editingTask ? 'Guardar Cambios' : 'Crear Tarea'}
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
