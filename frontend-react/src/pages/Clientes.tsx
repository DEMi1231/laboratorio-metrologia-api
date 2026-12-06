import { useEffect, useState } from 'react';
import { obtenerClientes } from "../services/clientes";
import type { Cliente } from "../services/clientes";

type ClientesProps = {
    token: string;
};

function Clientes ({ token }: ClientesProps) {
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [busqueda, setBusqueda] = useState("");
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;

        async function cargarClientes() {
            try {
                const datos = await obtenerClientes(token);

                if(activo) {
                    setClientes(datos);
                }
            } catch {
                if(activo) {
                    setError("No fue posible cargar los clientes.");
                }
            } finally {
                if(activo) {
                    setCargando(false);
            }
        }
    }

    cargarClientes();

    return () => {
        activo = false;
    };
}, [token]);

const clientesFiltrados = clientes.filter((cliente) =>{
    const texto = busqueda.toLowerCase();

    return (
        cliente.nombre.toLowerCase().includes(texto) ||
        cliente.correo.toLowerCase().includes(texto)
    );
});

return (
    <section className="clientes-page">
        <h2>Administración de Clientes</h2>

        <input
            type="search"
            placeholder="Buscarpor nombre o correo..."
            aria-label="Buscar clientes"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
        />

        {cargando && <p>Cargando clientes...</p>}
        {error && <p role="alert">{error}</p>}

        {!cargando && !error && (
            <div className="tabla-contenedor">
                <table className="tabla-clientes">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>Correo</th>
                            <th>Teléfono</th>
                            <th>Dirección</th>
                        </tr>
                    </thead>

                    <tbody>
                        {clientesFiltrados.map((cliente) => (
                            <tr key={cliente.id}>
                                <td>{cliente.id}</td>
                                <td>{cliente.nombre}</td>
                                <td>{cliente.correo}</td>
                                <td>{cliente.telefono ?? "—"}</td>
                                <td>{cliente.direccion ?? "—"}</td>
                            </tr>
                        ))}
                        {clientesFiltrados.length === 0 && (
                            <tr>
                                <td colSpan={5}>
                                    No se encontraron clientes.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        )}
    </section>
    );
}

export default Clientes;