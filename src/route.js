import { createElement } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import App from './App.jsx';
import Employee from './Employee.jsx';
import UserComponent from './UserComponent.jsx';
import Product from './Product.jsx';

export const router = createBrowserRouter([
  {
    element: createElement(App),
    children: [
      { index: true, element: createElement(Navigate, { to: '/products', replace: true }) },
      { path: 'products', element: createElement(Product) },
      { path: 'users', element: createElement(UserComponent) },
      { path: 'employees', element: createElement(Employee) },
      { path: '*', element: createElement(Navigate, { to: '/products', replace: true }) },
    ],
  },
]);