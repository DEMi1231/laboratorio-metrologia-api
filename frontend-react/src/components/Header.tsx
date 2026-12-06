
type HeaderProps = {
    titulo: string;
    nombreUsuario?: string;
    cerrarSesion?: () => void;
};

function Header({
    titulo,
    nombreUsuario,
    cerrarSesion,
}:HeaderProps) {
    return (

        <header className='header'>
            <h1>{titulo}</h1>

            <div className="usuario">
                <span>{nombreUsuario}</span>
                <button type="button" onClick={cerrarSesion}>
                    Cerrar sesión
                </button>
            </div>
        </header>
    );
}

export default Header;