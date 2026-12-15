
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

# Importación de routers
from app.api.clientes import router as clientes_router
from app.api.calibraciones import router as calibraciones_router
from app.api.ordenes import router as ordenes_router
from app.api.equipos import router as equipos_router
from app.api.metrologos import router as metrologos_router
from app.api.patrones import router as patrones_router
from app.api.auth import router as auth_router


# Inicialización de FastAPI
app = FastAPI(
    title="Laboratorio de Metrología",
    description="API para administrar calibraciones",
    version="1.0.0"
)


# Configuración CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://eloquent-illumination-production-7a4e8590.up.railway.app",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["Authorization", "Content-Type"],
)


# Registro de routers
app.include_router(calibraciones_router)
app.include_router(clientes_router)
app.include_router(ordenes_router)
app.include_router(equipos_router)
app.include_router(metrologos_router)
app.include_router(patrones_router)
app.include_router(auth_router)


# Endpoint principal
@app.get("/")
def inicio():
    return {
        "mensaje": "Bienvenido al Laboratorio de Metrología",
        "estado": "funcionando"
    }


# Verificar estado de FastAPI
@app.get("/health")
def verificar_estado():
    return {
        "status": "ok"
    }


# Ruta del frontend anterior
BASE_DIR = Path(__file__).resolve().parent.parent


@app.get("/panel", include_in_schema=False)
def mostrar_frontend():
    archivo = BASE_DIR / "frontend" / "index.html"

    if not archivo.is_file():
        raise HTTPException(
            status_code=404,
            detail="Frontend no encontrado"
        )

    return FileResponse(archivo)
