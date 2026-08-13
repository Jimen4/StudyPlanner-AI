import React from 'react';
import { Redirect, Route } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';

/* Core Ionic CSS required for components */
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* Global & Custom Theme */
import './index.css';

/* Context & Pages */
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login, Register } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Tasks } from './pages/Tasks';
import { Exams } from './pages/Exams';
import { Subjects } from './pages/Subjects';
import { Schedule } from './pages/Schedule';
import { AiPlanner } from './pages/AiPlanner';
import { Notifications } from './pages/Notifications';
import { Profile } from './pages/Profile';

setupIonicReact();

const PrivateRoute: React.FC<any> = ({ component: Component, ...rest }) => {
  const { isAuthenticated } = useAuth();
  return (
    <Route
      {...rest}
      render={(props) =>
        isAuthenticated ? <Component {...props} /> : <Redirect to="/login" />
      }
    />
  );
};

export const AppContent: React.FC = () => {
  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          <Route exact path="/login" component={Login} />
          <Route exact path="/register" component={Register} />
          
          <PrivateRoute exact path="/dashboard" component={Dashboard} />
          <PrivateRoute exact path="/tasks" component={Tasks} />
          <PrivateRoute exact path="/exams" component={Exams} />
          <PrivateRoute exact path="/subjects" component={Subjects} />
          <PrivateRoute exact path="/schedule" component={Schedule} />
          <PrivateRoute exact path="/ai-planner" component={AiPlanner} />
          <PrivateRoute exact path="/notifications" component={Notifications} />
          <PrivateRoute exact path="/profile" component={Profile} />

          <Route exact path="/">
            <Redirect to="/dashboard" />
          </Route>
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
};

export const App: React.FC = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;
