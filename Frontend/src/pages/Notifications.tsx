import React, { useState, useEffect } from 'react';
import { 
  IonPage, 
  IonContent, 
  IonButton, 
  IonIcon, 
  IonBadge, 
  IonToast 
} from '@ionic/react';
import { notificationsOutline, checkmarkDoneOutline, trashOutline, alertCircleOutline, sparkles, schoolOutline, checkboxOutline } from 'ionicons/icons';
import { TopHeader, BottomTabBar } from '../components/Navigation';
import { api, NotificationItem } from '../services/api';

export const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch {
      setNotifications([
        { id: 1, title: '🚨 Próximo Examen', message: 'Examen Parcial I: Bases de Datos en 3 días (Ponderación 30%).', dateScheduled: '2026-08-11T09:00:00', type: 'Exam', isRead: false },
        { id: 2, title: '⏳ Tarea por Vencer', message: 'Entrega de Proyecto API REST C# vence mañana a las 11:59 PM.', dateScheduled: '2026-08-11T14:30:00', type: 'Task', isRead: false },
        { id: 3, title: '✨ Consejo de la IA', message: 'Detectada sobrecarga académica. Revisa la sección Plan IA para sugerencias de descansos.', dateScheduled: '2026-08-10T18:00:00', type: 'AI', isRead: true },
        { id: 4, title: '📅 Recordatorio de Estudio', message: 'Bloque de estudio programado: Programación C# a las 3:00 PM.', dateScheduled: '2026-08-09T10:00:00', type: 'Schedule', isRead: true }
      ]);
    }
  };

  const handleMarkAsRead = async (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    try {
      await api.patch(`/notifications/${id}/read`);
    } catch {
      // local update
    }
  };

  const handleDelete = async (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    try {
      await api.delete(`/notifications/${id}`);
      setToastMsg('Notificación eliminada');
    } catch {
      setToastMsg('Eliminada localmente');
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'Exam': return schoolOutline;
      case 'Task': return checkboxOutline;
      case 'AI': return sparkles;
      default: return notificationsOutline;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'Exam': return '#ef4444';
      case 'Task': return '#f59e0b';
      case 'AI': return '#7c3aed';
      default: return '#2563eb';
    }
  };

  return (
    <IonPage>
      <TopHeader title="Notificaciones & Recordatorios" />

      <IonContent className="ion-padding">
        <div style={{ maxWidth: '800px', margin: '0 auto' }} className="animate-fade-in">
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ margin: 0, fontWeight: 800, fontSize: '1.4rem' }}>Centro de Notificaciones</h2>
              <p style={{ margin: 0, opacity: 0.7, fontSize: '0.88rem' }}>Recordatorios de tareas, exámenes y avisos de la IA</p>
            </div>
            <IonBadge color="primary" style={{ fontSize: '0.85rem', padding: '6px 12px' }}>
              {notifications.filter(n => !n.isRead).length} sin leer
            </IonBadge>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {notifications.length === 0 ? (
              <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center', opacity: 0.7 }}>
                <IonIcon icon={notificationsOutline} style={{ fontSize: '48px', color: '#2563eb', marginBottom: '8px' }} />
                <p style={{ margin: 0 }}>No tienes notificaciones por el momento.</p>
              </div>
            ) : (
              notifications.map(notif => (
                <div key={notif.id} className="glass-card" style={{ padding: '1.2rem', opacity: notif.isRead ? 0.65 : 1, borderLeft: `6px solid ${getNotificationColor(notif.type)}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div style={{ 
                      width: '40px', 
                      height: '40px', 
                      borderRadius: '10px', 
                      background: `rgba(${notif.type === 'Exam' ? '239,68,68' : notif.type === 'AI' ? '124,58,237' : '37,99,235'}, 0.15)`, 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      color: getNotificationColor(notif.type)
                    }}>
                      <IonIcon icon={getNotificationIcon(notif.type)} style={{ fontSize: '20px' }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{notif.title}</div>
                      <div style={{ fontSize: '0.9rem', margin: '4px 0', opacity: 0.85 }}>{notif.message}</div>
                      <div style={{ fontSize: '0.78rem', opacity: 0.6 }}>{new Date(notif.dateScheduled).toLocaleString('es-ES')}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '4px' }}>
                    {!notif.isRead && (
                      <IonButton fill="clear" size="small" onClick={() => handleMarkAsRead(notif.id)} title="Marcar como leída">
                        <IonIcon icon={checkmarkDoneOutline} slot="icon-only" color="primary" />
                      </IonButton>
                    )}
                    <IonButton fill="clear" size="small" onClick={() => handleDelete(notif.id)} title="Eliminar">
                      <IonIcon icon={trashOutline} slot="icon-only" color="danger" />
                    </IonButton>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>

        <IonToast isOpen={!!toastMsg} message={toastMsg} duration={2500} onDidDismiss={() => setToastMsg('')} />
      </IonContent>

      <BottomTabBar />
    </IonPage>
  );
};
