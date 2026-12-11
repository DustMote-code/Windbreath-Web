// src/main.tsx
// import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Router from './router'
import { Provider } from 'react-redux'
import store from './store'
import './main.scss';
import { RouterProvider } from 'react-router'
// 主色 #72C97E
import './styles/light.css'
import './styles/dark.css'
// import { styles as typescaleStyles } from '@material/web/typography/md-typescale-styles.js'

// 只加一次，避免vite/webpack热重载重复注入
// if (!document.adoptedStyleSheets.includes(typescaleStyles.styleSheet)) {
//   document.adoptedStyleSheets.push(typescaleStyles.styleSheet)
// }


createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <RouterProvider router={Router} />
  </Provider>
)
