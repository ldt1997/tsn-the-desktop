import { OS } from './content/names'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/system.css'
import './styles/web.css'
document.title = `${OS.name} — 11:42 PM`
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
