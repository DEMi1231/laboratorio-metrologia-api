type Orden = {
    id: number;
    cliente_id: number;
    fecha_recepcion: string;
};

type Instrumento = {
    id: number;
    nombre: string;
    numero_serie: string;
};

type Equipo = Instrumento & { cliente_id: number };

type Patron = Instrumento & {
    vigente: boolean;
    fecha_vencimiento: string;
};

type Metrologo = {
    id: number;
    nombre: string;
    activo: boolean;
};

export type Catalogos = {
    ordenes: Orden[];
    equipos: Equipo[];
    patrones: Patron[];
    metrologos: Metrologo[];
};

type Punto = {
    valor_nominal: string;
    lectura_patron: string;
    lectura_equipo: string;
    incertidumbre: string;
    emp: string;
};

type DatosCalibracion = {
    orden_id: number;
    equipo_id: number;
    metrologo_id: number;
    fecha_calibracion: string;
    temperatura: string;
    humedad: string;
};

export type NuevaCalibracion = DatosCalibracion & {
    patrones_ids: number[];
    puntos: Punto[];
};

export type Calibracion = DatosCalibracion & {
    id: number;
    estado: string;
    puntos: (Punto & { id: number; error: string; dictamen: string })[];
};

async function consultar<T>(recurso: string, token: string, opciones?: RequestInit): Promise<T> {
    const headers = new Headers(opciones?.headers);
    headers.set('Authorization', `Bearer ${token}`);
    const respuesta = await fetch(`/api/${recurso}/`, { ...opciones, headers });

    if (!respuesta.ok) {
        const cuerpo = await respuesta.json().catch(() => null);
        if (typeof cuerpo?.detail === 'string') {
            throw new Error(cuerpo.detail);
        }

        if (respuesta.status === 422) {
            throw new Error('Revisa los datos de la calibración y los puntos de medición.');
        }

        throw new Error(`No fue posible completar la solicitud (${respuesta.status}).`);
    }

    return respuesta.json();
}

export async function obtenerCatalogos(token: string, signal: AbortSignal): Promise<Catalogos> {
    const [ordenes, equipos, patrones, metrologos] = await Promise.all([
        consultar<Orden[]>('ordenes', token, { signal }),
        consultar<Equipo[]>('equipos', token, { signal }),
        consultar<Patron[]>('patrones', token, { signal }),
        consultar<Metrologo[]>('metrologos', token, { signal }),
    ]);

    return { ordenes, equipos, patrones, metrologos };
}

export function obtenerCalibraciones(token: string, signal: AbortSignal) {
    return consultar<Calibracion[]>('calibraciones', token, { signal });
}

export function registrarCalibracion(token: string, datos: NuevaCalibracion) {
    return consultar<Calibracion>('calibraciones', token, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
    });
}
