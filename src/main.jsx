import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import PrivacyPolicy from './pages/PrivacyPolicy.jsx'
import ProjectsPage from './pages/ProjectsPage.jsx'
import { I18nProvider } from './i18n/I18nContext.jsx'
import { pageFromPath } from './i18n/config.js'

document.documentElement.classList.remove('yo-built-shared')

const path = window.location.pathname.replace(/\/+$/, "") || "/"

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {path === "/privacy-policy" ? (
      <PrivacyPolicy />
    ) : pageFromPath(path) === "projects" ? (
      <I18nProvider page="projects">
        <ProjectsPage />
      </I18nProvider>
    ) : (
      <I18nProvider>
        <App />
      </I18nProvider>
    )}
  </StrictMode>,
)
