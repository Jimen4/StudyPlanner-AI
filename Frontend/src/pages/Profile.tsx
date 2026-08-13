import React, { useState } from 'react';
import { 
  IonPage, 
  IonContent, 
  IonButton, 
  IonIcon, 
  IonToast,
  IonItem,
  IonLabel,
  IonToggle
} from '@ionic/react';
import { personOutline, moonOutline, sunnyOutline, logOutOutline, saveOutline, shieldCheckmarkOutline } from 'ionicons/icons';
import { TopHeader, BottomTabBar } from '../components/Navigation';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { useHistory } from 'react-router-dom';

export const Profile: React.FC = () => {
  const { user, updateUser, theme, toggleTheme, logout } = useAuth();
  const history = useHistory();

  const [name, setName] = useState(user?.name || '');
  const [dailyTargetHours, setDailyTargetHours] = useState(user?.dailyTargetHours || 4);
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/auth/profile', {
        name,
        dailyTargetHours: Number(dailyTargetHours),
        themePreference: theme
      });
      if (user) {
        updateUser({
          ...user,
          name,
          dailyTargetHours: Number(dailyTargetHours)
        });
      }
      setToastMsg('Perfil actualizado correctamente');
    } catch {
      if (user) {
        updateUser({
          ...user,
          name,
          dailyTargetHours: Number(dailyTargetHours)
        });
      }
      setToastMsg('Perfil actualizado (modo local)');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    history.push('/login');
  };

  return (
    <IonPage>
      <TopHeader title="Perfil & Configuración" />

      <IonContent className="ion-padding">
        <div style={{ maxWidth: '600px', margin: '0 auto' }} className="animate-fade-in">
          
          <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{ 
              width: '80px', 
              height: '80px', 
              borderRadius: '50%', 
              background: 'linear-gradient(135deg, #2563eb, #7c3aed)', 
              display: 'inline-flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(37,99,235,0.3)',
              marginBottom: '1rem'
            }}>
              <IonIcon icon={personOutline} style={{ fontSize: '40px', color: '#ffffff' }} />
            </div>
            <h2 style={{ margin: '0 0 4px 0', fontWeight: 800, fontSize: '1.4rem' }}>{user?.name || 'Estudiante'}</h2>
            <p style={{ margin: 0, opacity: 0.7, fontSize: '0.9rem' }}>{user?.email || 'demo@studyplanner.ai'}</p>
          </div>

          {/* Form */}
          <div className="glass-card" style={{ padding: '1.8rem', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1.2rem 0', fontWeight: 800, fontSize: '1.1rem' }}>Editar Información de Perfil</h3>

            <form onSubmit={handleSaveProfile}>
              <div style={{ marginBottom: '1.2rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Nombre Completo</label>
                <input type="text" className="custom-input" value={name} onChange={e => setName(e.target.value)} required />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Objetivo Diario de Estudio (Horas)</label>
                <input type="number" min={1} max={12} className="custom-input" value={dailyTargetHours} onChange={e => setDailyTargetHours(Number(e.target.value))} required />
              </div>

              <IonButton type="submit" expand="block" shape="round" disabled={loading} style={{ '--background': 'linear-gradient(135deg, #2563eb, #7c3aed)', fontWeight: 700 }}>
                <IonIcon icon={saveOutline} slot="start" />
                Guardar Cambios
              </IonButton>
            </form>
          </div>

          {/* Preferences Card */}
          <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontWeight: 800, fontSize: '1.1rem' }}>Preferencias de Interfaz</h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--card-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <IonIcon icon={theme === 'dark' ? moonOutline : sunnyOutline} style={{ color: '#2563eb', fontSize: '20px' }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Modo Oscuro</div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Alterna entre tema claro y tema oscuro</div>
                </div>
              </div>
              <IonToggle checked={theme === 'dark'} onIonChange={toggleTheme} color="primary" />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <IonIcon icon={shieldCheckmarkOutline} style={{ color: '#10b981', fontSize: '20px' }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Autenticación JWT</div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Sesión segura basada en tokens JWT</div>
                </div>
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <IonButton expand="block" shape="round" color="danger" fill="outline" onClick={handleLogout} style={{ fontWeight: 700 }}>
            <IonIcon icon={logOutOutline} slot="start" />
            Cerrar Sesión
          </IonButton>

        </div>

        <IonToast isOpen={!!toastMsg} message={toastMsg} duration={2500} onDidDismiss={() => setToastMsg('')} />
      </IonContent>

      <BottomTabBar />
    </IonPage>
  );
};
