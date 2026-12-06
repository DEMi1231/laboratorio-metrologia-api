export type Usuario = {
    id:number;
    nombre:string;
    correo:string;
    rol: "admin" | "usuario";
    activo: boolean;
};

type TokenRespuesta = {
    access_token: string;
    token_type: string;
};

export async function iniciarSesion(
    correo: string, 
    password: string
): Promise<TokenRespuesta> {
        const datos = new URLSearchParams();

        datos.append("username", correo);
        datos.append("password", password);
        const respuesta = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: datos,
        });
        if(!respuesta.ok) {
            throw new Error("Correo o contraseña incorrectos");
        }
        return respuesta.json();
    }

    export async function obtenerPerfil(
        token: string
    ): Promise<Usuario> {
        const respuesta = await fetch("/api/auth/me", {
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if(!respuesta.ok) {
            throw new Error("No se pudo verificar la sesión");
        }
        return respuesta.json(
        )
    }