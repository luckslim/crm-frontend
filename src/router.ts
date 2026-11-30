import { createElement } from 'react'
import { Navigate, createHashRouter } from 'react-router-dom'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

export const router = createHashRouter([
  {
    path: '/',
    element: createElement(Navigate, { to: '/login', replace: true }),
  },
  {
    path: '/login',
    element: createElement(LoginPage),
  },
  {
    path: '/home',
    element: createElement(HomePage),
  },
    {
    path: '/register',
    element: createElement(RegisterPage),
  },
  {
    path: '*',
    element: createElement(Navigate, { to: '/login', replace: true }),
  },
])
