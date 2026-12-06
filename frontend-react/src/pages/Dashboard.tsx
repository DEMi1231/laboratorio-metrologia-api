const indicadores = [
    {titulo: "Órdenes activas", valor: "—"},
    {titulo: "Equipos pendientes", valor: "—"},
    {titulo: "Calibraciones", valor: "—"},
    {titulo: "Certificados", valor: "—"},
];

function Dashboard() {
    return (
        <section className='dashboard'>
            <h2>Resumen general</h2>
            <div className="indicadores">
                {indicadores.map((indicador) => (
                    <article className="indicador" key={indicador.titulo}>
                        <h3>{indicador.titulo}</h3>
                        <p>{indicador.valor}</p>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default Dashboard;