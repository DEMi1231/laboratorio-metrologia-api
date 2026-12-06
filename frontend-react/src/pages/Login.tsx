import {useState} from 'react';
import {iniciarSesion, obtenerPerfil} from '../services/auth';
import type {Usuario} from '../services/auth';

type LoginProps = {
    onLogin: (usuario: Usuario, token: string) => void;
};

function Login({onLogin}: LoginProps) {
    const [correo, setCorreo] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);
    
    async function manejarEnvio(
        evento: React.SubmitEvent<HTMLFormElement>
    ){
        evento.preventDefault();

        setError("");
        setCargando(true);

        try {
            const resultado = await iniciarSesion(correo, password);
            const usuario = await obtenerPerfil(resultado.access_token);
            onLogin(usuario, resultado.access_token);
        } catch {
            setError("No fue posible iniciar sesión. Verifica tus datos.");
        } finally {
            setCargando(false);
        }
    }
    return (
        <main className="login-page">
            <form className="login-form" onSubmit={manejarEnvio}>
                <h1>Metro ERP</h1>
                <p>Inicia sesión para continuar</p>

                <label htmlFor="correo">Correo electrónico</label>
                <input
                id="correo"
                type="email"
                required
                autoComplete="username"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                />

                <label htmlFor="password">Contraseña</label>
                <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                />

                {error && <p role="alert" className="login-error">{error}</p>}

                <button type="submit" disabled={cargando}>
                    {cargando ? "Verificando..." : "Iniciar sesión"}
                </button>
            </form>
        </main>
    );
}

export default Login;