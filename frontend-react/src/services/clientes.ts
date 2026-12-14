
import { apiUrl } from "./api";

export type Cliente = {
    id: number;
    nombre: string;
    correo: string;
    telefono: string | null;
    direccion: string | null;
};

export async function obtenerClientes(
    token: string
): Promise<Cliente[]> {
    const respuesta = await fetch(apiUrl("clientes/"), {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!respuesta.ok) {
        throw new Error(
            `Error al consultar clientes: ${respuesta.status}`
        );
    }

    const datos: Cliente[] = await respuesta.json();

    return datos;
}
