import React from 'react';
import { 
  IonTabBar, 
  IonTabButton, 
  IonIcon, 
  IonLabel, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonButtons, 
  IonButton 
} from '@ionic/react';
import { 
  homeOutline, 
  calendarOutline, 
  checkboxOutline, 
  schoolOutline, 
  sparklesOutline, 
  notificationsOutline, 
  moonOutline, 
  sunnyOutline,
  personOutline
} from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';

export const TopHeader: React.FC<{ title?: string }> = ({ title = "StudyPlanner AI" }) => {
  const { theme, toggleTheme, user } = useAuth();

  return (
    <IonHeader className="ion-no-border">
      <IonToolbar style={{ '--background': 'var(--card-bg)', borderBottom: '1px solid var(--card-border)' }}>
        <IonTitle style={{ fontWeight: 800, fontSize: '1.2rem' }}>
          <span className="gradient-text">{title}</span>
        </IonTitle>
        <IonButtons slot="end">
          <IonButton onClick={toggleTheme} title="Cambiar tema">
            <IonIcon icon={theme === 'dark' ? sunnyOutline : moonOutline} slot="icon-only" color="primary" />
          </IonButton>
          <IonButton routerLink="/profile">
            <IonIcon icon={personOutline} slot="icon-only" color="secondary" />
          </IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>
  );
};

export const BottomTabBar: React.FC = () => {
  return (
    <IonTabBar slot="bottom" style={{ '--background': 'var(--card-bg)', borderTop: '1px solid var(--card-border)', height: '62px' }}>
      <IonTabButton tab="dashboard" href="/dashboard">
        <IonIcon icon={homeOutline} />
        <IonLabel>Inicio</IonLabel>
      </IonTabButton>

      <IonTabButton tab="schedule" href="/schedule">
        <IonIcon icon={calendarOutline} />
        <IonLabel>Horarios</IonLabel>
      </IonTabButton>

      <IonTabButton tab="tasks" href="/tasks">
        <IonIcon icon={checkboxOutline} />
        <IonLabel>Tareas</IonLabel>
      </IonTabButton>

      <IonTabButton tab="exams" href="/exams">
        <IonIcon icon={schoolOutline} />
        <IonLabel>Exámenes</IonLabel>
      </IonTabButton>

      <IonTabButton tab="ai-planner" href="/ai-planner">
        <IonIcon icon={sparklesOutline} style={{ color: '#7c3aed' }} />
        <IonLabel style={{ color: '#7c3aed', fontWeight: 600 }}>Plan IA</IonLabel>
      </IonTabButton>

      <IonTabButton tab="notifications" href="/notifications">
        <IonIcon icon={notificationsOutline} />
        <IonLabel>Alertas</IonLabel>
      </IonTabButton>
    </IonTabBar>
  );
};
