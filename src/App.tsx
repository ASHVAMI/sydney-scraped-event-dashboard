import { AuthProvider } from './contexts/AuthContext';
import { Router } from './components/Router';
import { EventsPage } from './pages/EventsPage';
import { LoginPage } from './components/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router
        routes={[
          { path: '/', component: EventsPage },
          { path: '/login', component: LoginPage },
          {
            path: '/dashboard',
            component: () => (
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            ),
          },
        ]}
      />
    </AuthProvider>
  );
}

export default App;
