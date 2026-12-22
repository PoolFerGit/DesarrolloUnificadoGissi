# Panel Administrativo - Los Pastos

## Descripción

El Panel Administrativo de Los Pastos es una aplicación web desarrollada para gestionar información relacionada con los productos publicados en la plataforma, administrar usuarios autorizados y controlar el acceso a las diferentes funcionalidades mediante roles.

El proyecto utiliza una arquitectura separada en frontend y backend. El frontend fue desarrollado con Angular, mientras que el backend utiliza Node.js y Express para exponer los servicios requeridos por la aplicación. La información se almacena en MySQL y se trabaja con dos bases de datos: una correspondiente al módulo administrativo y otra utilizada por el catálogo de la plataforma.

El sistema incorpora autenticación mediante Google Identity Services. Después de validar la identidad del usuario con Google, el backend comprueba que el correo se encuentre registrado y activo dentro de la base administrativa. Cuando el acceso es autorizado, el servidor genera un JSON Web Token (JWT) que se utiliza para proteger las solicitudes posteriores.

## Estado del proyecto

Versión local funcional en consolidación. Productos, carga masiva Excel, imágenes,
categorías, usuarios, autenticación Google/JWT, roles y control de acceso están
implementados. El Dashboard consulta indicadores reales de las bases
`admin_los_pastos` y `gissi_plataforma_db`; incluye Chart.js y el registro/consulta
de eventos está integrado con Gissi.

| Área | Estado |
|---|---|
| Dashboard e indicadores reales | Implementado; requiere validación manual final |
| Registro y consulta de eventos | Implementado; requiere validación de abuso y productos inexistentes |
| Integración Gissi | Implementada; requiere recorrido extremo a extremo |
| Excel e imágenes | Implementados; requieren pruebas negativas completas |
| Roles y autorización backend | Implementados; requieren validación por rol |

**Pendiente de pruebas:** flujo limpio desde cero, respuestas vacías, fallos de
conexión, límites de eventos y destrucción/actualización de Chart.js.

## Tecnologías utilizadas

| Componente | Tecnología |
|---|---|
| Frontend | Angular 22 |
| Lenguaje frontend | TypeScript |
| Backend | Node.js |
| Framework backend | Express |
| Base de datos | MySQL |
| Acceso a MySQL | mysql2 |
| Autenticación externa | Google Identity Services |
| Sesión de la aplicación | JSON Web Token |
| Carga de archivos | Multer |
| Procesamiento de Excel | XLSX |
| Comunicación frontend-backend | API REST |
| Control de versiones | Git y GitHub |

## Arquitectura general

La aplicación se encuentra dividida en tres componentes principales:

```text
Usuario
   |
   v
Frontend Angular
   |
   | HTTP / JWT
   v
Backend Node.js + Express
   |
   +-------------------------+
   |                         |
   v                         v
admin_los_pastos       gissi_plataforma_db
```

El frontend se encarga de la interacción con el usuario y de la presentación de las diferentes vistas administrativas.

El backend contiene la lógica de negocio, las validaciones, la autenticación, el control de acceso, el procesamiento de archivos y la sincronización de información.

Las bases de datos mantienen separada la información propia del módulo administrativo de aquella utilizada por el catálogo de la plataforma.

## Estructura general del proyecto

```text
PanelAdmin/
|
├── backend/
|   ├── src/
|   |   ├── config/
|   |   ├── controllers/
|   |   ├── mappers/
|   |   ├── middlewares/
|   |   ├── routes/
|   |   ├── services/
|   |   ├── utils/
|   |   ├── validators/
|   |   └── index.js
|   |
|   ├── uploads/
|   ├── package.json
|   └── .env
|
├── database/
|   ├── base_lospastos.sql
|   └── init.sql
|
├── frontend/
|   ├── src/
|   |   ├── app/
|   |   |   ├── guards/
|   |   |   ├── interceptors/
|   |   |   ├── layout/
|   |   |   ├── models/
|   |   |   ├── pages/
|   |   |   └── services/
|   |   |
|   |   ├── index.html
|   |   └── main.ts
|   |
|   ├── angular.json
|   └── package.json
|
└── README.md
```

## Bases de datos

### Base administrativa

La base `admin_los_pastos` almacena la información utilizada directamente por el Panel Administrativo.

Sus tablas principales son:

| Tabla | Descripción |
|---|---|
| `productos` | Información administrativa de los productos |
| `usuarios` | Usuarios autorizados, cuenta de Google, rol y estado |
| `datos` | Estructura destinada al registro de eventos para el Dashboard |

### Base del catálogo

La base `gissi_plataforma_db` corresponde a la información utilizada por la plataforma y el catálogo público.

Para el módulo administrativo se utilizan principalmente las siguientes tablas:

| Tabla | Descripción |
|---|---|
| `categoria` | Categorías disponibles para los productos |
| `producto` | Información publicada de los productos |
| `producto_imagen` | Galería de imágenes asociada a cada producto |

También existen otras tablas relacionadas con inventario, tallas, colores, clientes, pedidos y proveedores.

## Sincronización de productos

Los productos se gestionan utilizando información de ambas bases de datos.

La base administrativa almacena campos internos como tipo de producto, color, talla o tamaño y estado administrativo.

La base del catálogo almacena la información destinada a la plataforma, como nombre, descripción, precio, categoría y condición de producto destacado.

Ambos registros mantienen el mismo identificador para permitir la sincronización entre las bases.

El flujo general es:

```text
Panel Administrativo
        |
        v
Backend
        |
        +--------------------+
        |                    |
        v                    v
productos              producto
admin_los_pastos       gissi_plataforma_db
```

## Gestión de productos

El módulo permite consultar los productos registrados y realizar operaciones de creación, edición, cambio de estado y eliminación según los permisos del usuario.

La interfaz permite además buscar productos y visualizar información combinada procedente de las dos bases de datos.

Antes de determinadas operaciones se realizan validaciones para evitar inconsistencias entre la información administrativa y la información publicada en el catálogo.

## Carga masiva mediante Excel

El sistema permite importar productos utilizando archivos Excel.

Durante el procesamiento se realizan validaciones sobre la estructura del archivo, los campos obligatorios, los tipos de datos y las categorías utilizadas.

El proceso identifica categorías que todavía no existen y permite registrarlas antes de continuar con la importación.

También se controla la existencia de productos duplicados con el objetivo de evitar registros repetidos.

## Gestión de imágenes

Los productos pueden disponer de varias imágenes.

Las imágenes se almacenan en el servidor y su información se registra en la tabla `producto_imagen`.

El sistema permite cargar archivos desde el dispositivo, utilizar la cámara cuando el dispositivo lo permite, consultar las imágenes asociadas, eliminar imágenes y seleccionar una imagen principal.

La interfaz administrativa identifica además aquellos productos que todavía no poseen imágenes asociadas.

## Gestión de usuarios

Los usuarios administrativos son registrados previamente en la tabla `usuarios`.

Cada registro contiene información básica del usuario, su correo electrónico, el identificador correspondiente a Google, el rol asignado y su estado.

Un usuario debe encontrarse registrado y activo para poder ingresar al sistema.

Los roles disponibles son:

| Rol | Descripción |
|---|---|
| `ADMIN` | Administración general del módulo |
| `DEVELOPER` | Acceso operativo y consulta de usuarios |
| `EDITOR` | Gestión de contenido con restricciones administrativas |

## Permisos

Los permisos se aplican tanto en la interfaz como en el backend.

| Funcionalidad | ADMIN | DEVELOPER | EDITOR |
|---|:---:|:---:|:---:|
| Acceder al Dashboard | Sí | Sí | Sí |
| Consultar productos | Sí | Sí | Sí |
| Crear productos | Sí | Sí | Sí |
| Editar productos | Sí | Sí | Sí |
| Gestionar imágenes | Sí | Sí | Sí |
| Eliminar productos | Sí | Sí | No |
| Consultar usuarios | Sí | Sí | No |
| Crear usuarios | Sí | No | No |
| Editar usuarios | Sí | No | No |
| Activar o desactivar usuarios | Sí | No | No |

Ocultar una opción en la interfaz no constituye por sí solo una medida de seguridad. Por esta razón, las restricciones también se validan desde las rutas del backend.

## Autenticación

El acceso al módulo utiliza Google Identity Services.

El proceso de autenticación funciona de la siguiente manera:

```text
Usuario
   |
   v
Google Identity Services
   |
   | ID Token
   v
Backend
   |
   | Verifica identidad
   v
Tabla usuarios
   |
   | Usuario registrado y activo
   v
Generación de JWT
   |
   v
Frontend
```

Google valida la identidad de la persona, mientras que la aplicación determina si esa identidad tiene autorización para ingresar.

Por este motivo, disponer de una cuenta de Google no implica automáticamente tener acceso al Panel Administrativo.

## Sesión y JWT

Después de una autenticación correcta, el backend genera un JWT que contiene la información necesaria para identificar al usuario y su rol.

El frontend conserva la sesión y utiliza un interceptor HTTP para adjuntar el token a las solicitudes dirigidas a las rutas protegidas.

El encabezado enviado al backend utiliza el formato:

```text
Authorization: Bearer <token>
```

El backend verifica la firma y vigencia del JWT antes de permitir el acceso a los recursos protegidos.

Cuando una solicitud devuelve un código HTTP `401`, el frontend finaliza la sesión y redirige al usuario hacia la página de inicio de sesión.

## Protección de rutas

Angular utiliza guards para evitar que un usuario sin sesión pueda acceder directamente a las rutas administrativas.

Las páginas que forman parte del layout administrativo requieren una sesión válida.

La ruta de usuarios incorpora además una validación adicional basada en el rol.

El backend implementa su propia protección mediante middleware. De esta manera, un usuario no puede evitar las restricciones simplemente realizando una solicitud directa hacia la API.

## Interceptor HTTP

El interceptor de autenticación centraliza el envío del JWT.

Sin el interceptor sería necesario agregar manualmente el encabezado `Authorization` en cada servicio de Productos, Usuarios, Categorías e Imágenes.

El interceptor permite realizar esta operación desde un único punto y también centraliza el tratamiento de respuestas `401`.

## Principales endpoints

### Autenticación

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/google` | Autentica al usuario mediante la credencial obtenida de Google |

### Productos

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/productos` | Consulta productos |
| GET | `/api/productos/:id` | Consulta un producto |
| POST | `/api/productos` | Registra un producto |
| PUT | `/api/productos/:id` | Actualiza un producto |
| PATCH | `/api/productos/:id/estado` | Modifica el estado administrativo |
| DELETE | `/api/productos/:id` | Elimina un producto según permisos |
| POST | `/api/productos/importar` | Procesa una carga masiva desde Excel |

### Imágenes

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/productos/:id/imagenes` | Consulta las imágenes del producto |
| POST | `/api/productos/:id/imagenes` | Carga imágenes |
| DELETE | `/api/productos/:id/imagenes/:idImagen` | Elimina una imagen |
| PATCH | `/api/productos/:id/imagenes/:idImagen/principal` | Establece la imagen principal |

### Usuarios

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/usuarios` | Consulta usuarios autorizados |
| GET | `/api/usuarios/:id` | Consulta un usuario |
| POST | `/api/usuarios` | Registra un usuario |
| PUT | `/api/usuarios/:id` | Actualiza un usuario |
| PATCH | `/api/usuarios/:id/estado` | Activa o desactiva un usuario |

### Categorías

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/categorias` | Consulta categorías |
| POST | `/api/categorias` | Registra una categoría |

## Requisitos

Para ejecutar el proyecto se requiere disponer de Node.js, npm, MySQL y un navegador web actualizado.

Para utilizar el inicio de sesión es necesario disponer además de un proyecto configurado en Google Cloud con un OAuth Client ID de tipo Web Application.

Durante el desarrollo local el frontend utiliza el puerto `4300` y el backend utiliza por defecto el puerto `3001`.

## Instalación

Después de descargar o clonar el repositorio, se deben instalar por separado las dependencias del backend y del frontend.

### Backend

```bash
cd backend
npm install
```

### Frontend

```bash
cd frontend
npm install
```

## Configuración de las bases de datos

El directorio `database` contiene los scripts utilizados para crear las bases requeridas.

`base_lospastos.sql` crea la base administrativa:

```text
admin_los_pastos
```

`init.sql` crea la base utilizada por la plataforma:

```text
gissi_plataforma_db
```

Los scripts pueden ejecutarse desde MySQL Workbench o utilizando el cliente de MySQL correspondiente al entorno de desarrollo.

## Variables de entorno

El backend requiere un archivo:

```text
backend/.env
```

Una configuración de ejemplo es:

```env
PORT=3001

DB_HOST=localhost
DB_PORT=3306
DB_USER=usuario_mysql
DB_PASSWORD=contrasena_mysql
DB_NAME=admin_los_pastos

CATALOGO_DB_HOST=localhost
CATALOGO_DB_PORT=3306
CATALOGO_DB_USER=usuario_mysql
CATALOGO_DB_PASSWORD=contrasena_mysql
CATALOGO_DB_NAME=gissi_plataforma_db

GOOGLE_CLIENT_ID=client_id_de_google

JWT_SECRET=clave_privada_generada_para_firmar_tokens
JWT_EXPIRES_IN=8h
```

Los valores reales de `.env` no deben almacenarse en Git.

El `JWT_SECRET` debe ser generado específicamente para la aplicación y no debe utilizar el Client Secret de Google.

## Configuración de Google OAuth

En Google Cloud se debe crear un OAuth Client ID de tipo Web Application.

Para el entorno local se debe registrar como origen autorizado:

```text
http://localhost:4300
```

El Client ID utilizado por el frontend debe corresponder al mismo cliente configurado en el backend.

El Client ID no es una contraseña y puede estar presente en el frontend. El Client Secret de Google, en cambio, no debe incluirse en el repositorio ni distribuirse junto con el código fuente.

La aplicación actual utiliza Google Identity Services para obtener una credencial de identidad que posteriormente es validada por el backend.

## Ejecución del proyecto

### Backend

Desde la carpeta `backend`:

```bash
npm run dev
```

El backend se ejecuta por defecto en:

```text
http://localhost:3001
```

También se puede iniciar sin Nodemon mediante:

```bash
npm start
```

### Frontend

Desde la carpeta `frontend`:

```bash
npm start -- --port 4300
```

La aplicación estará disponible en:

```text
http://localhost:4300
```

## Configuración de seguridad

El repositorio no debe contener contraseñas, archivos `.env`, Client Secrets ni archivos JSON descargados desde Google Cloud que incluyan credenciales privadas.

Como mínimo, el archivo `.gitignore` debe excluir:

```text
node_modules/
.env
backend/.env
client_secret_*.json
frontend/.angular/
```

Los archivos cargados por los usuarios deben evaluarse por separado antes de decidir si forman parte del repositorio o de un mecanismo externo de almacenamiento.

## Pruebas de autenticación y permisos

Las pruebas principales del flujo de acceso deben comprobar los siguientes escenarios:

| Escenario | Resultado esperado |
|---|---|
| Usuario registrado y activo | Acceso permitido |
| Cuenta de Google no registrada | Acceso rechazado |
| Usuario inactivo | Acceso rechazado |
| Acceso directo sin sesión | Redirección al Login |
| Petición a API sin JWT | Respuesta HTTP 401 |
| JWT inválido o expirado | Cierre de sesión |
| ADMIN accede a Usuarios | Acceso completo |
| DEVELOPER accede a Usuarios | Solo consulta |
| EDITOR intenta acceder a Usuarios | Acceso rechazado |
| EDITOR intenta eliminar un producto | Acceso rechazado |

## Desarrollo pendiente

La siguiente etapa del proyecto contempla la conexión del Dashboard con información real y la implementación del registro de eventos de la plataforma.

Posteriormente se realizarán pruebas integrales, correcciones finales y documentación de las funcionalidades desarrolladas.

## Consideraciones para despliegue

La configuración actual está orientada al entorno local de desarrollo.

Antes de realizar un despliegue se deben reemplazar las direcciones `localhost` por variables de configuración adecuadas al entorno, establecer correctamente los orígenes CORS, utilizar credenciales de base de datos propias del servidor y mantener todos los secretos fuera del repositorio.

También se recomienda revisar la política de vigencia y revocación de sesiones de acuerdo con las necesidades de la empresa.

## Alcance actual

El proyecto proporciona una base funcional para administrar productos y usuarios de Los Pastos, sincronizar información entre las bases administrativa y de catálogo, gestionar imágenes y archivos de importación y aplicar autenticación y permisos según el rol del usuario.

La arquitectura utilizada permite continuar incorporando funcionalidades sin modificar la estructura principal del sistema.