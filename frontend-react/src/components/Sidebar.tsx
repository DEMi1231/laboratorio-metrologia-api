import {useState} from 'react';
import './Sidebar.css';


type SidebarProps = {
    paginaActual: string;
    cambiarPagina: (pagina:string) => void;
};

const opciones = [
        "Dashboard",
        "Ventas",
        "Logistica",
        "Metrologia",
        "Certificados"
    ];

function Sidebar({paginaActual, cambiarPagina}: SidebarProps) {
    return (
        <aside className='sidebar'>
            <h2>Menu Principal</h2>

            <nav aria-label="Menu Principal">
                {opciones.map((opcion) => (
                    <button 
                    key={opcion} 
                    type="button"
                    className={paginaActual === opcion ? 'activo' : ""}
                    onClick={() => cambiarPagina(opcion)}
                    >
                        {opcion}
                    </button>
                    
                ))}
            </nav>
        </aside>
    );
}

export default Sidebar;