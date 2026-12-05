import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './app/App'
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/release-design.css'
import './styles/ratings-design.css'
import './styles/p1-project2.css'
import './styles/p1-content.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>,
)
