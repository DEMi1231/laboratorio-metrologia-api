import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import type {Usuario} from './services/auth';
import './App.css';
import Cliente from "./pages/Clientes";
import Metrologia from './pages/Metrologia';

function App() {
  const [paginaActual, setPaginaActual] = useState("Dashboard");
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);

  function cerrarSesion() {
    setUsuario(null);
    setToken(null);
    setPaginaActual("Dashboard");
  }

  if(!usuario || !token) {
    return (
    <Login
      onLogin={(usuarioAutenticado, tokenRecibido) => {
        setUsuario(usuarioAutenticado);
        setToken(tokenRecibido);
      }}
    />
    );
  }

  return(
    <div className="app">
      <Sidebar 
      paginaActual={paginaActual} 
      cambiarPagina={setPaginaActual} 
      />

      <div className="contenido">
        <Header titulo={paginaActual} nombreUsuario={usuario.nombre} cerrarSesion={cerrarSesion} />

        <main className="main">
          {paginaActual === "Dashboard" ||
          paginaActual === "Panel de control" ? (
            <Dashboard /> 
          ) : paginaActual === "Ventas" ? (
            <Cliente token={token} />
          ) : paginaActual === "Metrología" ? (
            <Metrologia token={token} />
          ) : (
            <section>
              <h2>{paginaActual}</h2>
              <p>Módulo en desarrollo.</p>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
