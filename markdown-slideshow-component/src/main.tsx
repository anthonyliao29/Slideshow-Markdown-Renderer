import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './themes/caution-tape-theme.css'
import './themes/caution-tape-robotics-theme.css'
import './themes/cyber-theme.css'
import './themes/default-theme.css'
import './themes/kids-stem-theme.css'
import './themes/ocean-theme.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
