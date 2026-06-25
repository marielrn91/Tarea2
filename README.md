# Fly Away Frontend

SPA en React + Vite para consumir el backend de reserva de vuelos Fly Away.

## Requisitos

- Node.js instalado
- Backend corriendo en `http://localhost:8080`

## Comandos

```bash
npm install
npm run dev
```

La app abre por defecto en:

```text
http://localhost:5173
```

## Flujo principal

- Registrar usuario en `/register`
- Iniciar sesion en `/login`
- Buscar vuelos en `/flights`
- Reservar vuelos autenticado
- Ver reservas guardadas en `/my-bookings`

## Backend

El frontend usa Axios con `baseURL: /api` y Vite redirige esas solicitudes a:

```text
http://localhost:8080
```

Por eso debes levantar el backend antes de probar login, busqueda o reservas.
