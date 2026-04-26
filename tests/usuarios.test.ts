import bcrypt from 'bcryptjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { criarAppDeTeste, gerarToken, InMemoryUsuarioRepository } from './test-utils';

let app: FastifyInstance;
let usuarioRepository: InMemoryUsuarioRepository;

beforeEach(async () => {
  const senha = await bcrypt.hash('senha123', 10);

  usuarioRepository = new InMemoryUsuarioRepository([
    {
      id: 1,
      nome: 'Usuário Teste',
      email: 'usuario@email.com',
      senha,
      perfil: 'user',
      criadoEm: new Date('2026-01-01T00:00:00.000Z')
    },
    {
      id: 2,
      nome: 'Administrador',
      email: 'admin@email.com',
      senha,
      perfil: 'admin',
      criadoEm: new Date('2026-01-02T00:00:00.000Z')
    }
  ]);

  app = await criarAppDeTeste({ usuarioRepository });
});

afterEach(async () => {
  await app.close();
});

describe('rotas de usuários', () => {
  it('POST /usuarios deve retornar 400 quando campos obrigatórios não forem informados', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/usuarios',
      payload: {
        nome: 'Novo Usuário'
      }
    });

    expect(resposta.statusCode).toBe(400);
    expect(resposta.json()).toEqual({
      mensagem: 'Dados inválidos.',
      erros: [
        { campo: 'email', mensagem: 'O campo email é obrigatório.' },
        { campo: 'senha', mensagem: 'O campo senha é obrigatório.' }
      ]
    });
  });

  it('POST /usuarios com email inválido deve retornar 400', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/usuarios',
      payload: {
        nome: 'Novo Usuário',
        email: 'email-invalido',
        senha: 'senha123'
      }
    });

    expect(resposta.statusCode).toBe(400);
    expect(resposta.json()).toEqual({
      mensagem: 'Dados inválidos.',
      erros: [{ campo: 'email', mensagem: 'Email inválido.' }]
    });
  });

  it('POST /usuarios com senha menor que 6 caracteres deve retornar 400', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/usuarios',
      payload: {
        nome: 'Novo Usuário',
        email: 'novo@email.com',
        senha: '12345'
      }
    });

    expect(resposta.statusCode).toBe(400);
    expect(resposta.json()).toEqual({
      mensagem: 'Dados inválidos.',
      erros: [{ campo: 'senha', mensagem: 'Deve ter no mínimo 6 caracteres.' }]
    });
  });

  it('POST /usuarios com perfil inválido deve retornar 400', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/usuarios',
      payload: {
        nome: 'Novo Usuário',
        email: 'novo@email.com',
        senha: 'senha123',
        perfil: 'gerente'
      }
    });

    expect(resposta.statusCode).toBe(400);
    expect(resposta.json()).toEqual({
      mensagem: 'Dados inválidos.',
      erros: [{ campo: 'perfil', mensagem: 'Perfil inválido. Use admin ou user.' }]
    });
  });

  it('POST /usuarios deve retornar 409 quando email já existir', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/usuarios',
      payload: {
        nome: 'Usuário Teste',
        email: 'usuario@email.com',
        senha: 'senha123'
      }
    });

    expect(resposta.statusCode).toBe(409);
    expect(resposta.json()).toEqual({
      mensagem: 'Já existe um usuário cadastrado com este email.'
    });
  });

  it('POST /usuarios deve retornar 201 quando usuário for criado', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/usuarios',
      payload: {
        nome: 'Novo Usuário',
        email: 'novo@email.com',
        senha: 'senha123',
        perfil: 'user'
      }
    });

    const body = resposta.json();

    expect(resposta.statusCode).toBe(201);
    expect(body).toEqual({
      mensagem: 'Usuário cadastrado com sucesso.',
      usuario: {
        id: 3,
        nome: 'Novo Usuário',
        email: 'novo@email.com',
        perfil: 'user'
      }
    });
    expect(body.usuario.senha).toBeUndefined();
  });

  it('GET /usuarios/perfil deve retornar 401 sem token', async () => {
    const resposta = await app.inject({
      method: 'GET',
      url: '/usuarios/perfil'
    });

    expect(resposta.statusCode).toBe(401);
    expect(resposta.json()).toEqual({
      mensagem: 'Token não informado.'
    });
  });

  it('GET /usuarios/perfil deve retornar 200 com token válido', async () => {
    const token = gerarToken(app, 'user', 1);

    const resposta = await app.inject({
      method: 'GET',
      url: '/usuarios/perfil',
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    const body = resposta.json();

    expect(resposta.statusCode).toBe(200);
    expect(body.mensagem).toBe('Perfil do usuário autenticado.');
    expect(body.usuario.id).toBe(1);
    expect(body.usuario.perfil).toBe('user');
    expect(body.usuario.iat).toEqual(expect.any(Number));
    expect(body.usuario.exp).toEqual(expect.any(Number));
  });

  it('GET /usuarios deve retornar 403 para usuário comum', async () => {
    const token = gerarToken(app, 'user', 1);

    const resposta = await app.inject({
      method: 'GET',
      url: '/usuarios',
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    expect(resposta.statusCode).toBe(403);
    expect(resposta.json()).toEqual({
      mensagem: 'Acesso negado. Apenas administradores podem acessar este recurso.'
    });
  });

  it('GET /usuarios deve retornar 200 para admin', async () => {
    const token = gerarToken(app, 'admin', 2);

    const resposta = await app.inject({
      method: 'GET',
      url: '/usuarios',
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    const body = resposta.json();

    expect(resposta.statusCode).toBe(200);
    expect(body.mensagem).toBe('Usuários listados com sucesso.');
    expect(body.total).toBe(2);
    expect(body.usuarios[0]).toMatchObject({
      id: 2,
      nome: 'Administrador',
      email: 'admin@email.com',
      perfil: 'admin'
    });
    expect(body.usuarios[0].senha).toBeUndefined();
  });
});
