import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Catalogos, NuevaCalibracion } from '../services/metrologia';

const camposMedicion = [
    { nombre: 'valor_nominal', etiqueta: 'Valor nominal' },
    { nombre: 'lectura_patron', etiqueta: 'Lectura del patrón' },
    { nombre: 'lectura_equipo', etiqueta: 'Lectura del equipo' },
    { nombre: 'incertidumbre', etiqueta: 'Incertidumbre', minimo: 0 },
    { nombre: 'emp', etiqueta: 'Error máximo permitido (EMP)', minimo: 0.000001 },
] as const;

type Props = {
    catalogos: Catalogos;
    guardar: (datos: NuevaCalibracion) => Promise<void>;
    cancelar: () => void;
};

function FormularioCalibracion({ catalogos, guardar, cancelar }: Props) {
    const [ordenId, setOrdenId] = useState('');
    const [puntos, setPuntos] = useState([1]);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');
    const siguientePunto = useRef(2);
    const [hoy] = useState(() => new Date().toLocaleDateString('sv-SE'));
    const orden = catalogos.ordenes.find((opcion) => String(opcion.id) === ordenId);
    const equipos = catalogos.equipos.filter((equipo) => equipo.cliente_id === orden?.cliente_id);
    const patrones = catalogos.patrones.filter((patron) => patron.vigente && patron.fecha_vencimiento >= hoy);
    const metrologos = catalogos.metrologos.filter((metrologo) => metrologo.activo);

    async function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (guardando) return;

        const formulario = new FormData(evento.currentTarget);
        const valor = (nombre: string) => String(formulario.get(nombre) ?? '');
        const patronesIds = formulario.getAll('patron').map(Number);
        if (patronesIds.length === 0) {
            setError('Selecciona al menos un patrón vigente.');
            return;
        }

        setError('');
        setGuardando(true);
        try {
            await guardar({
                orden_id: Number(ordenId),
                equipo_id: Number(valor('equipo')),
                metrologo_id: Number(valor('metrologo')),
                fecha_calibracion: valor('fecha'),
                temperatura: valor('temperatura'),
                humedad: valor('humedad'),
                patrones_ids: patronesIds,
                puntos: puntos.map((id) => ({
                    valor_nominal: valor(`valor_nominal-${id}`),
                    lectura_patron: valor(`lectura_patron-${id}`),
                    lectura_equipo: valor(`lectura_equipo-${id}`),
                    incertidumbre: valor(`incertidumbre-${id}`),
                    emp: valor(`emp-${id}`),
                })),
            });
        } catch (fallo) {
            setError(fallo instanceof Error ? fallo.message : 'No se pudo registrar la calibración.');
        } finally {
            setGuardando(false);
        }
    }

    return (
        <form className="metrologia-form" onSubmit={enviar}>
            <h2>Nueva calibración</h2>
            <fieldset disabled={guardando}>
                <legend>Datos generales</legend>
                <div className="metrologia-campos">
                    <label>
                        Orden de servicio
                        <select name="orden" required value={ordenId} onChange={(evento) => setOrdenId(evento.target.value)}>
                            <option value="">{catalogos.ordenes.length ? 'Selecciona una orden' : 'No hay órdenes registradas'}</option>
                            {catalogos.ordenes.map((opcion) => (
                                <option key={opcion.id} value={opcion.id}>Orden #{opcion.id} · {opcion.fecha_recepcion}</option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Equipo
                        <select key={ordenId} name="equipo" required disabled={!orden || equipos.length === 0} defaultValue="">
                            <option value="">{orden ? (equipos.length ? 'Selecciona un equipo' : 'El cliente no tiene equipos') : 'Primero selecciona una orden'}</option>
                            {equipos.map((equipo) => (
                                <option key={equipo.id} value={equipo.id}>{equipo.nombre} · {equipo.numero_serie}</option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Metrólogo
                        <select name="metrologo" required defaultValue="">
                            <option value="">{metrologos.length ? 'Selecciona un metrólogo' : 'No hay metrólogos activos'}</option>
                            {metrologos.map((metrologo) => (
                                <option key={metrologo.id} value={metrologo.id}>{metrologo.nombre}</option>
                            ))}
                        </select>
                    </label>
                    <label>Fecha de calibración<input name="fecha" type="date" max={hoy} defaultValue={hoy} required /></label>
                    <label>Temperatura (°C)<input name="temperatura" type="number" min="-50" max="100" step="0.01" required /></label>
                    <label>Humedad relativa (%)<input name="humedad" type="number" min="0" max="100" step="0.01" required /></label>
                </div>
            </fieldset>

            <fieldset disabled={guardando}>
                <legend>Patrones utilizados</legend>
                {patrones.length === 0 && <p>No hay patrones vigentes disponibles.</p>}
                <div className="metrologia-opciones">
                    {patrones.map((patron) => (
                        <label key={patron.id}>
                            <input type="checkbox" name="patron" value={patron.id} />
                            {patron.nombre} · {patron.numero_serie}
                        </label>
                    ))}
                </div>
            </fieldset>

            <div className="metrologia-puntos">
                <h3>Puntos de medición</h3>
                {puntos.map((id, indice) => (
                    <fieldset key={id} disabled={guardando}>
                        <legend>Punto {indice + 1}</legend>
                        <div className="metrologia-campos">
                            {camposMedicion.map((campo) => (
                                <label key={campo.nombre}>
                                    {campo.etiqueta}
                                    <input
                                        name={`${campo.nombre}-${id}`}
                                        type="number"
                                        step="0.000001"
                                        min={'minimo' in campo ? campo.minimo : -99999999.999999}
                                        max="99999999.999999"
                                        required
                                    />
                                </label>
                            ))}
                        </div>
                        {puntos.length > 1 && (
                            <button type="button" aria-label={`Quitar punto ${indice + 1}`} onClick={() => setPuntos(puntos.filter((punto) => punto !== id))}>Quitar punto</button>
                        )}
                    </fieldset>
                ))}
                <button type="button" disabled={guardando} onClick={() => setPuntos([...puntos, siguientePunto.current++])}>
                    Agregar punto
                </button>
            </div>

            {error && <p className="metrologia-error" role="alert">{error}</p>}
            <div className="metrologia-acciones">
                <button className="metrologia-primario" disabled={guardando || equipos.length === 0 || patrones.length === 0 || metrologos.length === 0}>
                    {guardando ? 'Guardando…' : 'Registrar calibración'}
                </button>
                <button type="button" disabled={guardando} onClick={cancelar}>Cancelar</button>
            </div>
        </form>
    );
}

export default FormularioCalibracion;
