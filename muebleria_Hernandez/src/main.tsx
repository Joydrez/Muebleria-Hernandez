import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  // StrictMode: en desarrollo detecta efectos con doble invocación.
  <StrictMode>
    <App />
  </StrictMode>,
)
