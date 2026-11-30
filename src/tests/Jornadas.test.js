process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_key';

const request = require('supertest');
const { connect, closeDatabase, clearDatabase } = require('./setup/db');
const app = require('../app');
const Usuario = require('../models/Usuario');
const Plaza = require('../models/Plaza');
const Jornada = require('../models/Jornada');

beforeAll(async () => {
    await connect();
});

afterEach(async () => {
    await clearDatabase();
});

afterAll(async () => {
    await closeDatabase();
});

const crearUsuario = async (rol = 'administrador') => Usuario.create({
    nombre: 'Test',
    apellido: 'Usuario',
    email: `${rol}@jornadas.test`,
    password: 'Password123',
    tipo: 'voluntario',
    rol
});

const crearPlaza = () => Plaza.create({
    uId: 1,
    nombre: 'Plaza de prueba',
    barrio: 'Centro'
});

const loguearAdmin = async () => {
    await crearUsuario();
    const agente = request.agent(app);
    await agente.post('/api/auth/login').send({
        email: 'administrador@jornadas.test',
        password: 'Password123'
    });
    return agente;
};

const datosJornada = (plaza) => ({
    codigo: 'Jornada primavera',
    fechaInicio: '2026-10-01',
    fechaFin: '2026-10-31',
    estado: 'pendiente',
    plazas: [String(plaza._id)]
});

describe('ABM /api/jornadas', () => {
    test('un administrador puede crear, listar, actualizar y eliminar una jornada', async () => {
        const plaza = await crearPlaza();
        const agente = await loguearAdmin();

        const creada = await agente.post('/api/jornadas').send(datosJornada(plaza));
        expect(creada.status).toBe(201);
        expect(creada.body.codigo).toBe('Jornada primavera');
        expect(creada.body.plazas[0].nombre).toBe('Plaza de prueba');

        const listado = await agente.get('/api/jornadas');
        expect(listado.status).toBe(200);
        expect(listado.body).toHaveLength(1);

        const actualizada = await agente.put(`/api/jornadas/${creada.body._id}`)
            .send({ codigo: 'Jornada verano', fechaFin: '2026-11-01' });
        expect(actualizada.status).toBe(200);
        expect(actualizada.body.codigo).toBe('Jornada verano');
        expect(new Date(actualizada.body.fechaFin).toISOString().slice(0, 10)).toBe('2026-11-01');

        const eliminada = await agente.delete(`/api/jornadas/${creada.body._id}`);
        expect(eliminada.status).toBe(200);
        expect(await Jornada.findById(creada.body._id)).toBeNull();
    });

    test('rechaza fechas inválidas o un período invertido al crear', async () => {
        const plaza = await crearPlaza();
        const agente = await loguearAdmin();

        const fechaInvalida = await agente.post('/api/jornadas').send({
            ...datosJornada(plaza),
            fechaInicio: '2026-02-30'
        });
        expect(fechaInvalida.status).toBe(400);

        const rangoInvertido = await agente.post('/api/jornadas').send({
            ...datosJornada(plaza),
            fechaInicio: '2026-11-01',
            fechaFin: '2026-10-01'
        });
        expect(rangoInvertido.status).toBe(400);
    });

    test('rechaza una actualización que deja la fecha de inicio después de la fecha de fin', async () => {
        const plaza = await crearPlaza();
        const jornada = await Jornada.create(datosJornada(plaza));
        const agente = await loguearAdmin();

        const response = await agente.put(`/api/jornadas/${jornada._id}`)
            .send({ fechaInicio: '2026-11-01' });

        expect(response.status).toBe(400);
        expect((await Jornada.findById(jornada._id)).fechaInicio.toISOString().slice(0, 10)).toBe('2026-10-01');
    });

    test('un usuario que no es administrador no puede gestionar jornadas', async () => {
        await crearUsuario('vecino');
        const agente = request.agent(app);
        await agente.post('/api/auth/login').send({
            email: 'vecino@jornadas.test',
            password: 'Password123'
        });

        const response = await agente.get('/api/jornadas');
        expect(response.status).toBe(403);
    });
});
