-- Datos 100% sintéticos y reproducibles para demostración (moneda CLP, zona horaria Chile)
INSERT INTO transactions (external_ref, occurred_at, amount_clp, currency, merchant_name, merchant_category, customer_name, customer_account, channel, description)
VALUES
    -- Casos de monto sobre umbral (>= 1.500.000 CLP)
    ('TX-2026-0001', '2026-12-01T09:15:00-03:00', 2450000, 'CLP', 'Constructora Cordillera SpA', 'Materiales y Construcción', 'Matías Valenzuela', 'CTA-00104821', 'TRANSFERENCIA', 'Pago factura materiales obra Las Condes'),
    ('TX-2026-0002', '2026-12-01T10:42:00-03:00', 1890000, 'CLP', 'Tecnología Austral Ltda.', 'Electrónica', 'Fernanda Soto', 'CTA-00109214', 'WEB', 'Compra equipamiento computacional oficina'),
    ('TX-2026-0003', '2026-12-01T14:20:00-03:00', 3120000, 'CLP', 'Automotora Valle Central', 'Automotriz', 'Rodrigo Muñoz', 'CTA-00112009', 'TRANSFERENCIA', 'Abono reserva vehículo utilitario'),
    ('TX-2026-0004', '2026-12-02T11:05:00-03:00', 1500000, 'CLP', 'Clínica Salud Integral', 'Salud', 'Valentina Herrera', 'CTA-00118450', 'POS', 'Copago procedimiento ambulatorio'),
    ('TX-2026-0005', '2026-12-03T16:30:00-03:00', 4280000, 'CLP', 'Importadora Pacífico Norte', 'Comercio Mayorista', 'Cristián Fuentes', 'CTA-00120311', 'TRANSFERENCIA', 'Liquidación lote mercadería diciembre'),
    ('TX-2026-0006', '2026-12-04T12:18:00-03:00', 1740000, 'CLP', 'Aerolíneas del Sur', 'Viajes y Turismo', 'Javiera Morales', 'CTA-00124780', 'WEB', 'Pasajes corporativos delegación Santiago-Lima'),
    ('TX-2026-0007', '2026-12-05T18:50:00-03:00', 2650000, 'CLP', 'Mueblería Nogal Diseño', 'Hogar y Decoración', 'Sebastián Araya', 'CTA-00129902', 'POS', 'Compra mobiliario sala de reuniones'),
    ('TX-2026-0008', '2026-12-06T09:10:00-03:00', 1950000, 'CLP', 'Distribuidora Andina SA', 'Logística', 'Carolina Paredes', 'CTA-00131540', 'TRANSFERENCIA', 'Pago despacho mensual zona centro'),

    -- Casos de posibles duplicados (mismo cliente, comercio y monto dentro de 15 minutos)
    ('TX-2026-0009', '2026-12-02T13:10:00-03:00', 148500, 'CLP', 'Supermercado Los Robles', 'Supermercados', 'Ignacio Contreras', 'CTA-00135012', 'POS', 'Compra abastecimiento semanal'),
    ('TX-2026-0010', '2026-12-02T13:14:00-03:00', 148500, 'CLP', 'Supermercado Los Robles', 'Supermercados', 'Ignacio Contreras', 'CTA-00135012', 'POS', 'Compra abastecimiento semanal'),

    ('TX-2026-0011', '2026-12-03T19:02:00-03:00', 89990, 'CLP', 'Farmacia Cruz Blanca Demo', 'Farmacia', 'Daniela Espinoza', 'CTA-00139441', 'APP', 'Pedido medicamentos domicilio'),
    ('TX-2026-0012', '2026-12-03T19:11:00-03:00', 89990, 'CLP', 'Farmacia Cruz Blanca Demo', 'Farmacia', 'Daniela Espinoza', 'CTA-00139441', 'APP', 'Pedido medicamentos domicilio'),

    ('TX-2026-0013', '2026-12-05T10:25:00-03:00', 320000, 'CLP', 'Servicios Nube Chile SpA', 'Software y SaaS', 'Tomás Riquelme', 'CTA-00142008', 'WEB', 'Suscripción mensual infraestructura'),
    ('TX-2026-0014', '2026-12-05T10:33:00-03:00', 320000, 'CLP', 'Servicios Nube Chile SpA', 'Software y SaaS', 'Tomás Riquelme', 'CTA-00142008', 'WEB', 'Suscripción mensual infraestructura'),

    ('TX-2026-0015', '2026-12-06T15:40:00-03:00', 215000, 'CLP', 'Estación Combustibles Ruta 5', 'Combustible', 'Gonzalo Vergara', 'CTA-00147890', 'POS', 'Carga flota reparto norte'),
    ('TX-2026-0016', '2026-12-06T15:46:00-03:00', 215000, 'CLP', 'Estación Combustibles Ruta 5', 'Combustible', 'Gonzalo Vergara', 'CTA-00147890', 'POS', 'Carga flota reparto norte'),

    -- Caso combinado: monto sobre umbral + posible duplicado
    ('TX-2026-0017', '2026-12-07T11:00:00-03:00', 1850000, 'CLP', 'Proveedora Industrial Sur', 'Insumos Industriales', 'Paula Lagos', 'CTA-00151200', 'TRANSFERENCIA', 'Orden de compra #4821 repuestos'),
    ('TX-2026-0018', '2026-12-07T11:07:00-03:00', 1850000, 'CLP', 'Proveedora Industrial Sur', 'Insumos Industriales', 'Paula Lagos', 'CTA-00151200', 'TRANSFERENCIA', 'Orden de compra #4821 repuestos'),

    -- Mismo comercio/monto pero FUERA de la ventana de 15 min (NO debe marcar duplicado)
    ('TX-2026-0019', '2026-12-04T08:00:00-03:00', 45000, 'CLP', 'Café Araucanía', 'Restaurantes', 'Sofía Navarro', 'CTA-00158301', 'POS', 'Desayuno reunión clientes'),
    ('TX-2026-0020', '2026-12-04T11:30:00-03:00', 45000, 'CLP', 'Café Araucanía', 'Restaurantes', 'Sofía Navarro', 'CTA-00158301', 'POS', 'Almuerzo equipo comercial'),

    -- Transacciones normales (sin alerta)
    ('TX-2026-0021', '2026-12-01T08:30:00-03:00', 32900, 'CLP', 'Panadería San Cristóbal', 'Alimentos', 'Nicolás Díaz', 'CTA-00160110', 'POS', 'Compra insumos cafetería oficina'),
    ('TX-2026-0022', '2026-12-01T12:45:00-03:00', 124000, 'CLP', 'Librería Universitaria Demo', 'Librería', 'Andrea Castillo', 'CTA-00162490', 'WEB', 'Material de capacitación equipo'),
    ('TX-2026-0023', '2026-12-02T09:50:00-03:00', 78500, 'CLP', 'Transporte Urbano Express', 'Transporte', 'Felipe Carrasco', 'CTA-00165802', 'APP', 'Traslados ejecutivos aeropuerto'),
    ('TX-2026-0024', '2026-12-02T16:15:00-03:00', 410000, 'CLP', 'Ferretería El Roble', 'Ferretería', 'Marcela Reyes', 'CTA-00168230', 'POS', 'Herramientas mantención bodega'),
    ('TX-2026-0025', '2026-12-03T11:20:00-03:00', 59900, 'CLP', 'Telecomunicaciones del Sur', 'Servicios Básicos', 'Jorge Bustos', 'CTA-00171045', 'WEB', 'Plan telefonía móvil corporativa'),
    ('TX-2026-0026', '2026-12-03T15:05:00-03:00', 285000, 'CLP', 'Imprenta Gráfica Valparaíso', 'Servicios Gráficos', 'Constanza Vera', 'CTA-00174390', 'TRANSFERENCIA', 'Impresión folletos evento anual'),
    ('TX-2026-0027', '2026-12-04T14:40:00-03:00', 96000, 'CLP', 'Restaurante Puerto Viejo', 'Restaurantes', 'Esteban Silva', 'CTA-00178911', 'POS', 'Almuerzo coordinación proveedores'),
    ('TX-2026-0028', '2026-12-04T17:55:00-03:00', 640000, 'CLP', 'Consultora Gestión Austral', 'Servicios Profesionales', 'Bárbara Guzmán', 'CTA-00181204', 'TRANSFERENCIA', 'Asesoría contable mensual'),
    ('TX-2026-0029', '2026-12-05T09:12:00-03:00', 18900, 'CLP', 'Estacionamiento Centro Plaza', 'Estacionamiento', 'Diego Tapia', 'CTA-00184055', 'POS', 'Tarifa estacionamiento diario'),
    ('TX-2026-0030', '2026-12-05T13:35:00-03:00', 530000, 'CLP', 'Hotel Mirador Viña', 'Hotelería', 'Francisca Ortiz', 'CTA-00187620', 'WEB', 'Estadía 2 noches visita regional'),
    ('TX-2026-0031', '2026-12-06T10:05:00-03:00', 112000, 'CLP', 'Correo Rápido Nacional', 'Courier', 'Mauricio Peña', 'CTA-00190318', 'APP', 'Envío documentación certificada'),
    ('TX-2026-0032', '2026-12-06T18:20:00-03:00', 745000, 'CLP', 'Seguridad Electrónica Chile', 'Seguridad', 'Lorena Gallardo', 'CTA-00193770', 'TRANSFERENCIA', 'Mantención cámaras sucursal'),
    ('TX-2026-0033', '2026-12-07T08:45:00-03:00', 67800, 'CLP', 'Supermercado Los Robles', 'Supermercados', 'Ricardo Palma', 'CTA-00196412', 'POS', 'Compra insumos sala de descanso'),
    ('TX-2026-0034', '2026-12-07T12:30:00-03:00', 890000, 'CLP', 'Arriendo Maquinaria Biobío', 'Arriendo Equipos', 'Patricia Méndez', 'CTA-00199840', 'TRANSFERENCIA', 'Arriendo generador respaldo');
