import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { SWRProvider } from '@/lib/swr-config'
import { AuthProvider } from '@/auth/AuthContext'
import { ThemeProvider } from '@/theme/ThemeContext'
import { RequireAuth } from '@/auth/RequireAuth'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { PermissionGuard } from '@/auth/PermissionGuard'
import { Permission } from '@/auth/permissions'
import { ChatWidget } from '@/components/chat/ChatWidget'
import { LandingPage } from '@/pages/LandingPage'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { TrocarSenhaPage } from '@/pages/TrocarSenhaPage'
import { EsqueciSenhaPage } from '@/pages/EsqueciSenhaPage'
import { RedefinirSenhaPage } from '@/pages/RedefinirSenhaPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { TicketsPage } from '@/pages/TicketsPage'
import { MyTicketsPage } from '@/pages/MyTicketsPage'
import { TicketDetailPage } from '@/pages/TicketDetailPage'
import { NewTicketPage } from '@/pages/NewTicketPage'
import { KnowledgeBasePage } from '@/pages/KnowledgeBasePage'
import { ClientsPage } from '@/pages/ClientsPage'
import { ReportsPage } from '@/pages/ReportsPage'
import { ReportBuilderPage } from '@/pages/ReportBuilderPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { IntegrationsPage } from '@/pages/IntegrationsPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <SWRProvider>
            <BrowserRouter>
            <ChatWidget />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/trocar-senha" element={<TrocarSenhaPage />} />
              <Route path="/esqueci-senha" element={<EsqueciSenhaPage />} />
              <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />

            <Route element={<RequireAuth />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/chamados/meus" element={<MyTicketsPage />} />
              <Route 
                path="/chamados/todos" 
                element={
                  <PermissionGuard permission={Permission.TICKET_READ}>
                    <TicketsPage />
                  </PermissionGuard>
                } 
              />
              <Route 
                path="/chamados/novo" 
                element={
                  <PermissionGuard permission={Permission.TICKET_CREATE}>
                    <NewTicketPage />
                  </PermissionGuard>
                } 
              />
              <Route 
                path="/chamados/:id" 
                element={
                  <PermissionGuard permission={Permission.TICKET_READ}>
                    <TicketDetailPage />
                  </PermissionGuard>
                } 
              />
              <Route path="/base-conhecimento" element={<KnowledgeBasePage />} />
              <Route 
                path="/clientes" 
                element={
                  <PermissionGuard permission={Permission.USER_READ}>
                    <ClientsPage />
                  </PermissionGuard>
                } 
              />
              <Route 
                path="/relatorios" 
                element={
                  <PermissionGuard permission={Permission.REPORT_READ}>
                    <ReportsPage />
                  </PermissionGuard>
                } 
              />
              <Route
                path="/relatorios/:id"
                element={
                  <PermissionGuard permission={Permission.REPORT_READ}>
                    <ReportBuilderPage />
                  </PermissionGuard>
                }
              />
              <Route 
                path="/configuracoes" 
                element={
                  <PermissionGuard permission={Permission.SETTINGS_UPDATE}>
                    <SettingsPage />
                  </PermissionGuard>
                } 
              />
              <Route 
                path="/integracoes" 
                element={
                  <PermissionGuard permission={Permission.INTEGRATIONS_MANAGE}>
                    <IntegrationsPage />
                  </PermissionGuard>
                } 
              />
              <Route path="/perfil" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </SWRProvider>
      </AuthProvider>
    </ThemeProvider>
    </ErrorBoundary>
  )
}
