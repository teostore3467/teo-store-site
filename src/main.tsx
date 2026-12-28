import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import './index.css'
import './styles/teo-ui-refinement.css'
import './styles/interactionFast.css'
import App from './App'
import { applyTheme } from './components/layout/ThemeSwitch'
import { installDiagnostics } from './lib/teoDiagnostics'
import { LanguageProvider } from './i18n/LanguageContext'

installDiagnostics()

applyTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </LanguageProvider>
  </StrictMode>,
)