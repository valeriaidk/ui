// ─── Datos de documentación del portal Extech Utilitarios ────────────────────
// Modifica este archivo para actualizar la documentación sin tocar los componentes.

export const META = {
  titulo: 'Extech Utilitarios API',
  descripcion: 'Documentación oficial de la API de Extech Utilitarios. Consulta personas por DNI, empresas por RUC, envía SMS y correos electrónicos mediante endpoints REST simples y seguros.',
  baseUrlDev: 'http://localhost:8080/api/v1',
  baseUrlProd: 'https://api.extech.pe/utilitarios/v1',
  version: '1.0',
};

export const ERRORES_COMUNES = [
  { codigo: 'CREDENCIALES_INVALIDAS', http: 401, descripcion: 'Email o contraseña incorrectos en el login.' },
  { codigo: 'API_KEY_INVALIDA',       http: 401, descripcion: 'El API Key está ausente, es incorrecto, expiró o no pertenece al usuario del JWT.' },
  { codigo: 'JWT_EXPIRADO',           http: 401, descripcion: 'El JWT venció. Vuelve a iniciar sesión para obtener uno nuevo.' },
  { codigo: 'JWT_INVALIDO',           http: 401, descripcion: 'JWT malformado o con firma incorrecta.' },
  { codigo: 'LIMITE_ALCANZADO',       http: 429, descripcion: 'Alcanzaste el límite mensual de tu plan. Cambia de plan para continuar.' },
  { codigo: 'USUARIO_INACTIVO',       http: 403, descripcion: 'Tu cuenta fue desactivada. Contacta a soporte.' },
  { codigo: 'CAMPO_REQUERIDO',        http: 422, descripcion: 'Uno o más campos obligatorios están vacíos o tienen formato incorrecto.' },
  { codigo: 'DNI_INVALIDO',           http: 422, descripcion: 'El DNI debe tener exactamente 8 dígitos numéricos.' },
  { codigo: 'RUC_INVALIDO',           http: 422, descripcion: 'El RUC debe tener 11 dígitos y comenzar con 10 o 20.' },
  { codigo: 'TELEFONO_INVALIDO',      http: 422, descripcion: 'El teléfono debe tener entre 9 y 15 dígitos, con o sin prefijo +.' },
  { codigo: 'SERVICIO_NO_DISPONIBLE', http: 503, descripcion: 'El proveedor externo no respondió en el tiempo límite.' },
  { codigo: 'ERROR_INTERNO',          http: 500, descripcion: 'Error inesperado del servidor. Reintenta en unos momentos.' },
];

// ─── RENIEC ──────────────────────────────────────────────────────────────────
export const SECCION_RENIEC = {
  id: 'reniec',
  icono: '🪪',
  titulo: 'RENIEC',
  descripcion: 'Consulta datos de personas naturales registradas en el RENIEC a partir de su número de DNI. Los datos son retornados en tiempo real desde el proveedor Decolecta.',
  endpoints: [
    {
      id: 'reniec-dni',
      nombre: 'Consulta por DNI',
      descripcion: 'Retorna el nombre completo y apellidos de una persona a partir de su DNI de 8 dígitos. Descuenta 1 consumo del plan activo.',
      metodo: 'GET',
      url: '/servicios/reniec/dni',
      headers: [
        { nombre: 'Authorization', valor: 'Bearer <tu_jwt>', requerido: true },
        { nombre: 'X-API-Key',     valor: '<tu_api_key>',   requerido: true },
        { nombre: 'Content-Type',  valor: 'application/json', requerido: false },
      ],
      queryParams: [
        { nombre: 'numero', tipo: 'string', requerido: true, descripcion: 'DNI de 8 dígitos numéricos. Ej: 72537503' },
      ],
      body: null,
      ejemploRequest: 'GET /api/v1/servicios/reniec/dni?numero=72537503\nAuthorization: Bearer eyJhbGci...\nX-API-Key: c9408348174f4c9b90c8db5e945ac8b2',
      ejemploResponse: JSON.stringify({
        ok: true,
        codigo: 'OPERACION_EXITOSA',
        mensaje: 'Consulta realizada correctamente.',
        usuarioId: 2,
        nombreUsuario: 'Juan Pérez',
        plan: 'FREE',
        consumoActual: 4,
        limiteMaximo: 10,
        apiServicesFuncionId: 1,
        servicioNombre: 'Consulta DNI',
        servicioCodigo: 'RENIEC_DNI',
        data: {
          dni: '72537503',
          nombres: 'NAGHELY VALERIA',
          apellidoPaterno: 'QUEZADA',
          apellidoMaterno: 'BARRIGA',
          nombreCompleto: 'QUEZADA BARRIGA NAGHELY VALERIA',
        },
      }, null, 2),
      errores: ['DNI_INVALIDO', 'API_KEY_INVALIDA', 'LIMITE_ALCANZADO', 'SERVICIO_NO_DISPONIBLE'],
    },
  ],
};

// ─── SUNAT ───────────────────────────────────────────────────────────────────
export const SECCION_SUNAT = {
  id: 'sunat',
  icono: '🏢',
  titulo: 'SUNAT',
  descripcion: 'Consulta datos de contribuyentes (personas naturales y empresas) a partir de su RUC. Retorna razón social, estado, condición y dirección fiscal.',
  endpoints: [
    {
      id: 'sunat-ruc',
      nombre: 'Consulta de RUC',
      descripcion: 'Retorna la información fiscal básica de un contribuyente: razón social, estado SUNAT (ACTIVO/BAJA), condición (HABIDO/NO HABIDO) y dirección. Descuenta 1 consumo del plan activo.',
      metodo: 'POST',
      url: '/servicios/sunat/ruc',
      headers: [
        { nombre: 'Authorization', valor: 'Bearer <tu_jwt>', requerido: true },
        { nombre: 'X-API-Key',     valor: '<tu_api_key>',   requerido: true },
        { nombre: 'Content-Type',  valor: 'application/json', requerido: true },
      ],
      queryParams: null,
      body: [
        { nombre: 'ruc', tipo: 'string', requerido: true, descripcion: 'RUC de 11 dígitos. Debe comenzar con 10 (persona natural) o 20 (empresa). Ej: 20601030013' },
      ],
      ejemploRequest: JSON.stringify({ ruc: '20601030013' }, null, 2),
      ejemploResponse: JSON.stringify({
        ok: true,
        codigo: 'OPERACION_EXITOSA',
        mensaje: 'Consulta realizada correctamente.',
        usuarioId: 2,
        nombreUsuario: 'Juan Pérez',
        plan: 'FREE',
        consumoActual: 1,
        limiteMaximo: 10,
        apiServicesFuncionId: 2,
        servicioNombre: 'Consulta RUC',
        servicioCodigo: 'SUNAT_RUC',
        data: {
          ruc: '20601030013',
          razonSocial: 'EMPRESA EJEMPLO SAC',
          estado: 'ACTIVO',
          condicion: 'HABIDO',
          direccion: 'AV. EJEMPLO 123, LIMA',
        },
      }, null, 2),
      errores: ['RUC_INVALIDO', 'API_KEY_INVALIDA', 'LIMITE_ALCANZADO', 'SERVICIO_NO_DISPONIBLE'],
    },
  ],
};

// ─── SMS ─────────────────────────────────────────────────────────────────────
export const SECCION_SMS = {
  id: 'sms',
  icono: '💬',
  titulo: 'SMS',
  descripcion: 'Envía mensajes de texto a números de teléfono mediante el proveedor Infobip. Soporta dos modos: usando un template predefinido con variables, o enviando el texto directamente (modo inline).',
  endpoints: [
    {
      id: 'sms-template',
      nombre: 'Enviar SMS — modo Template',
      descripcion: 'Usa un template registrado en el sistema (ej: OTP, NOTIFICACION). Las variables del template se sustituyen con los valores que envíes en el campo `variables`. Descuenta 1 consumo del plan.',
      metodo: 'POST',
      url: '/servicios/sms/enviar',
      headers: [
        { nombre: 'Authorization', valor: 'Bearer <tu_jwt>', requerido: true },
        { nombre: 'X-API-Key',     valor: '<tu_api_key>',   requerido: true },
        { nombre: 'Content-Type',  valor: 'application/json', requerido: true },
      ],
      queryParams: null,
      body: [
        { nombre: 'to',        tipo: 'string', requerido: true,  descripcion: 'Número de teléfono destino. Formato: +51999999999 o 51999999999.' },
        { nombre: 'template',  tipo: 'string', requerido: true,  descripcion: 'Código del template: OTP, NOTIFICACION.' },
        { nombre: 'variables', tipo: 'object', requerido: false, descripcion: 'Variables a sustituir en el template. Depende del template elegido.' },
      ],
      ejemploRequest: JSON.stringify({
        to: '+51999999999',
        template: 'OTP',
        variables: {
          code: '1234',
          minutes: 5,
          brand_app_name: 'Extech Utilitarios',
        },
      }, null, 2),
      ejemploResponse: JSON.stringify({
        ok: true,
        mensaje: 'SMS enviado correctamente',
        proveedor: 'INFOBIP',
        referencia: 'MSG_ID_123456',
        nombreUsuario: 'Juan Pérez',
        plan: 'FREE',
        consumoActual: 3,
        limiteMaximo: 10,
      }, null, 2),
      errores: ['TELEFONO_INVALIDO', 'API_KEY_INVALIDA', 'LIMITE_ALCANZADO', 'SERVICIO_NO_DISPONIBLE'],
    },
    {
      id: 'sms-inline',
      nombre: 'Enviar SMS — modo Inline',
      descripcion: 'Envía un mensaje de texto directamente sin usar template. El texto que escribas en `mensaje` es exactamente lo que se envía al destinatario.',
      metodo: 'POST',
      url: '/servicios/sms/enviar',
      headers: [
        { nombre: 'Authorization', valor: 'Bearer <tu_jwt>', requerido: true },
        { nombre: 'X-API-Key',     valor: '<tu_api_key>',   requerido: true },
        { nombre: 'Content-Type',  valor: 'application/json', requerido: true },
      ],
      queryParams: null,
      body: [
        { nombre: 'to',      tipo: 'string', requerido: true, descripcion: 'Número de teléfono destino. Formato: +51999999999.' },
        { nombre: 'mensaje', tipo: 'string', requerido: true, descripcion: 'Texto del mensaje a enviar. Máximo 160 caracteres recomendado.' },
      ],
      ejemploRequest: JSON.stringify({
        to: '+51999999999',
        mensaje: 'Tu pedido #4521 fue confirmado. Gracias por tu compra.',
      }, null, 2),
      ejemploResponse: JSON.stringify({
        ok: true,
        mensaje: 'SMS enviado correctamente',
        proveedor: 'INFOBIP',
        referencia: 'MSG_ID_789012',
        nombreUsuario: 'Juan Pérez',
        plan: 'FREE',
        consumoActual: 4,
        limiteMaximo: 10,
      }, null, 2),
      errores: ['TELEFONO_INVALIDO', 'API_KEY_INVALIDA', 'LIMITE_ALCANZADO', 'SERVICIO_NO_DISPONIBLE'],
    },
  ],
};

// ─── CORREO ──────────────────────────────────────────────────────────────────
export const SECCION_CORREO = {
  id: 'correo',
  icono: '✉️',
  titulo: 'Correo',
  descripcion: 'Envía correos electrónicos mediante Microsoft Graph OAuth2. Soporta modo template (HTML predefinido con variables) y modo inline (HTML directo). Los templates incluyen el branding de Extech.',
  endpoints: [
    {
      id: 'correo-template',
      nombre: 'Enviar Correo — modo Template',
      descripcion: 'Usa un template HTML registrado en el sistema (OTP, BIENVENIDA, LIMITE_ALCANZADO, CAMBIO_PLAN, REGENERACION_API_KEY). El asunto se obtiene de la base de datos. El cuerpo HTML se carga desde el classpath del servidor.',
      metodo: 'POST',
      url: '/servicios/correo/enviar',
      headers: [
        { nombre: 'Authorization', valor: 'Bearer <tu_jwt>', requerido: true },
        { nombre: 'X-API-Key',     valor: '<tu_api_key>',   requerido: true },
        { nombre: 'Content-Type',  valor: 'application/json', requerido: true },
      ],
      queryParams: null,
      body: [
        { nombre: 'to',        tipo: 'string', requerido: true,  descripcion: 'Dirección de correo del destinatario. Ej: usuario@empresa.com.' },
        { nombre: 'template',  tipo: 'string', requerido: true,  descripcion: 'Código del template: OTP, BIENVENIDA, LIMITE_ALCANZADO, CAMBIO_PLAN, REGENERACION_API_KEY.' },
        { nombre: 'variables', tipo: 'object', requerido: false, descripcion: 'Variables a sustituir en el template. Dependen del template elegido.' },
      ],
      ejemploRequest: JSON.stringify({
        to: 'usuario@empresa.com',
        template: 'OTP',
        variables: {
          code: '483921',
          minutes: 10,
          brand_app_name: 'Extech Utilitarios',
          brand_support_email: 'soporte@extech.pe',
        },
      }, null, 2),
      ejemploResponse: JSON.stringify({
        ok: true,
        mensaje: 'Correo enviado correctamente',
        proveedor: 'MICROSOFT_GRAPH',
        referencia: 'MSG-GRAPH-XXX-YYY',
        nombreUsuario: 'Juan Pérez',
        plan: 'FREE',
        consumoActual: 2,
        limiteMaximo: 10,
      }, null, 2),
      errores: ['CAMPO_REQUERIDO', 'API_KEY_INVALIDA', 'LIMITE_ALCANZADO', 'SERVICIO_NO_DISPONIBLE'],
    },
    {
      id: 'correo-inline',
      nombre: 'Enviar Correo — modo Inline',
      descripcion: 'Envía un correo con asunto y cuerpo HTML que tú defines directamente en el request, sin usar template. Ideal para mensajes personalizados o dinámicos.',
      metodo: 'POST',
      url: '/servicios/correo/enviar',
      headers: [
        { nombre: 'Authorization', valor: 'Bearer <tu_jwt>', requerido: true },
        { nombre: 'X-API-Key',     valor: '<tu_api_key>',   requerido: true },
        { nombre: 'Content-Type',  valor: 'application/json', requerido: true },
      ],
      queryParams: null,
      body: [
        { nombre: 'to',          tipo: 'string', requerido: true,  descripcion: 'Dirección de correo del destinatario.' },
        { nombre: 'asunto',      tipo: 'string', requerido: true,  descripcion: 'Asunto del correo.' },
        { nombre: 'cuerpoHtml',  tipo: 'string', requerido: true,  descripcion: 'Cuerpo del correo en HTML.' },
        { nombre: 'cuerpoTexto', tipo: 'string', requerido: false, descripcion: 'Fallback en texto plano para clientes sin soporte HTML.' },
      ],
      ejemploRequest: JSON.stringify({
        to: 'usuario@empresa.com',
        asunto: 'Tu factura del mes de marzo',
        cuerpoHtml: '<h1>Hola, aquí está tu factura.</h1><p>Monto: S/ 150.00</p>',
        cuerpoTexto: 'Hola, aquí está tu factura. Monto: S/ 150.00',
      }, null, 2),
      ejemploResponse: JSON.stringify({
        ok: true,
        mensaje: 'Correo enviado correctamente',
        proveedor: 'MICROSOFT_GRAPH',
        referencia: 'MSG-GRAPH-AAA-BBB',
        nombreUsuario: 'Juan Pérez',
        plan: 'FREE',
        consumoActual: 3,
        limiteMaximo: 10,
      }, null, 2),
      errores: ['CAMPO_REQUERIDO', 'API_KEY_INVALIDA', 'LIMITE_ALCANZADO', 'SERVICIO_NO_DISPONIBLE'],
    },
  ],
};

export const SECCIONES_SERVICIOS = [
  SECCION_RENIEC,
  SECCION_SUNAT,
  SECCION_SMS,
  SECCION_CORREO,
];

// Variables de templates disponibles
export const VARIABLES_TEMPLATES = {
  OTP: {
    correo: ['code', 'minutes', 'brand_app_name', 'brand_support_email'],
    sms:    ['code', 'minutes', 'brand_app_name'],
  },
  BIENVENIDA:          ['nombre', 'email', 'brand_app_name', 'brand_support_email'],
  LIMITE_ALCANZADO:    ['nombre', 'plan_actual', 'consumo_actual', 'link_cambio_plan'],
  CAMBIO_PLAN:         ['nombre', 'plan_anterior', 'plan_nuevo', 'fecha_inicio'],
  REGENERACION_API_KEY:['nombre', 'fecha_regeneracion', 'brand_app_name', 'brand_support_email'],
  NOTIFICACION:        ['mensaje', 'brand_app_name'],
};
