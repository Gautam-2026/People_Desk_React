import Header from './header';
import Footer from './footer';
import { Outlet } from 'react-router-dom';
import './App.css';

export default function App() {
  return (
    <>
      <Header />
      <main className="workspace" id="main-content">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}