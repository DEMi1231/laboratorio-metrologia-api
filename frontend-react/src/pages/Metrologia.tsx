import { useEffect, useState } from 'react';
import FormularioCalibracion from '../components/FormularioCalibracion';
import { obtenerCalibraciones, obtenerCatalogos, registrarCalibracion } from '../services/metrologia';
import type { Calibracion, Catalogos, NuevaCalibracion } from '../services/metrologia';
import './Metrologia.css';

function Metrologia({ token }: { token: string }) {
    const [catalogos, setCatalogos] = useState<Catalogos | null>(null);
    const [calibraciones, setCalibraciones] = useState<Calibracion[] | null>(null);
    const [errorCatalogos, setErrorCatalogos] = useState(false);
    const [errorHistorial, setErrorHistorial] = useState(false);
    const [intentoCatalogos, setIntentoCatalogos] = useState(0);
    const [intentoHistorial, setIntentoHistorial] = useState(0);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [registro, setRegistro] = useState<number | null>(null);

    useEffect(() => {
        const solicitud = new AbortController();
        obtenerCatalogos(token, solicitud.signal)
            .then(setCatalogos)
            .catch(() => {
                if (!solicitud.signal.aborted) setErrorCatalogos(true);
            });
        return () => solicitud.abort();
    }, [token, intentoCatalogos]);

    useEffect(() => {
        const solicitud = new AbortController();
        obtenerCalibraciones(token, solicitud.signal)
            .then((datos) => {
                if (!solicitud.signal.aborted) setCalibraciones(datos);
            })
            .catch(() => {
                if (!solicitud.signal.aborted) setErrorHistorial(true);
            });
        return () => solicitud.abort();
    }, [token, intentoHistorial]);

    async function guardar(datos: NuevaCalibracion) {
        const calibracion = await registrarCalibracion(token, datos);
        setCalibraciones((actuales) => actuales && [calibracion, ...actuales]);
        setErrorHistorial(false);
        setIntentoHistorial((intento) => intento + 1);
        setRegistro(calibracion.id);
        setMostrarFormulario(false);
    }

    return (
        <section className="metrologia">
            <div className="metrologia-encabezado">
                <h2>Calibraciones</h2>
                {!mostrarFormulario && (
                    <button
                        className="metrologia-primario"
                        type="button"
                        disabled={!catalogos}
                        onClick={() => {
                            setRegistro(null);
                            setMostrarFormulario(true);
                        }}
                    >
                        Nueva calibración
                    </button>
                )}
            </div>

            {errorCatalogos && (
                <div className="metrologia-aviso">
                    <p className="metrologia-error" role="alert">No se pudieron cargar los catálogos para registrar calibraciones.</p>
                    <button type="button" onClick={() => {
                        setErrorCatalogos(false);
                        setIntentoCatalogos((intento) => intento + 1);
                    }}>Reintentar catálogos</button>
                </div>
            )}
            {!catalogos && !errorCatalogos && <p role="status">Cargando catálogos…</p>}

            {mostrarFormulario && catalogos && (
                <FormularioCalibracion catalogos={catalogos} guardar={guardar} cancelar={() => setMostrarFormulario(false)} />
            )}
            {registro !== null && <p className="metrologia-exito" role="status">Se registró la calibración #{registro}.</p>}

            <section className="metrologia-historial">
                <h3>Historial de calibraciones</h3>
                {errorHistorial && (
                    <div className="metrologia-aviso">
                        <p className="metrologia-error" role="alert">No se pudo cargar el historial.</p>
                        <button type="button" onClick={() => {
                            setErrorHistorial(false);
                            setIntentoHistorial((intento) => intento + 1);
                        }}>Reintentar historial</button>
                    </div>
                )}
                {!calibraciones && !errorHistorial && <p role="status">Cargando historial…</p>}
                {calibraciones?.length === 0 && <p>Aún no hay calibraciones registradas.</p>}
                {calibraciones?.toSorted((a, b) => b.fecha_calibracion.localeCompare(a.fecha_calibracion) || b.id - a.id).map((calibracion) => {
                    const equipo = catalogos?.equipos.find(({ id }) => id === calibracion.equipo_id);
                    const metrologo = catalogos?.metrologos.find(({ id }) => id === calibracion.metrologo_id);

                    return (
                        <details key={calibracion.id} className="metrologia-registro">
                            <summary>
                                <span>#{calibracion.id} · {equipo?.nombre ?? `Equipo #${calibracion.equipo_id}`}</span>
                                <span>{calibracion.fecha_calibracion}</span>
                                <span>{calibracion.estado}</span>
                            </summary>
                            <dl className="metrologia-ficha">
                                <div><dt>Orden de servicio</dt><dd>#{calibracion.orden_id}</dd></div>
                                {equipo && <div><dt>Número de serie</dt><dd>{equipo.numero_serie}</dd></div>}
                                <div><dt>Metrólogo</dt><dd>{metrologo?.nombre ?? `#${calibracion.metrologo_id}`}</dd></div>
                                <div><dt>Temperatura</dt><dd>{calibracion.temperatura} °C</dd></div>
                                <div><dt>Humedad relativa</dt><dd>{calibracion.humedad} %</dd></div>
                            </dl>
                            <div className="tabla-contenedor">
                                <table className="tabla-clientes">
                                    <caption>Puntos de medición</caption>
                                    <thead>
                                        <tr>
                                            <th scope="col">Valor nominal</th>
                                            <th scope="col">Lectura del patrón</th>
                                            <th scope="col">Lectura del equipo</th>
                                            <th scope="col">Error</th>
                                            <th scope="col">Incertidumbre</th>
                                            <th scope="col">EMP</th>
                                            <th scope="col">Dictamen</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {calibracion.puntos.map((punto) => (
                                            <tr key={punto.id}>
                                                <td>{punto.valor_nominal}</td>
                                                <td>{punto.lectura_patron}</td>
                                                <td>{punto.lectura_equipo}</td>
                                                <td>{punto.error}</td>
                                                <td>{punto.incertidumbre}</td>
                                                <td>{punto.emp}</td>
                                                <td>{punto.dictamen}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </details>
                    );
                })}
            </section>
        </section>
    );
}

export default Metrologia;
