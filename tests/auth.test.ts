import bcrypt from 'bcryptjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { criarAppDeTeste, InMemoryUsuarioRepository } from './test-utils';

let app: FastifyInstance;

beforeEach(async () => {
  const senha = await bcrypt.hash('senha-correta', 10);
  const usuarioRepository = new InMemoryUsuarioRepository([
    {
      id: 1,
      nome: 'Usuário Teste',
      email: 'usuario@email.com',
      senha,
      perfil: 'user',
      criadoEm: new Date('2026-01-01T00:00:00.000Z')
    }
  ]);

  app = await criarAppDeTeste({ usuarioRepository });
});

afterEach(async () => {
  await app.close();
});

describe('POST /login', () => {
  it('deve retornar 400 quando email ou senha não forem informados', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/login',
      payload: {}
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

  it('POST /login com email inválido deve retornar 400', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/login',
      payload: {
        email: 'email-invalido',
        senha: 'senha-correta'
      }
    });

    expect(resposta.statusCode).toBe(400);
    expect(resposta.json()).toEqual({
      mensagem: 'Dados inválidos.',
      erros: [{ campo: 'email', mensagem: 'Email inválido.' }]
    });
  });

  it('deve retornar 401 quando usuário não existir', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/login',
      payload: {
        email: 'inexistente@email.com',
        senha: 'senha-correta'
      }
    });

    expect(resposta.statusCode).toBe(401);
    expect(resposta.json()).toEqual({
      mensagem: 'Email ou senha inválidos.'
    });
  });

  it('deve retornar 401 quando senha for inválida', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/login',
      payload: {
        email: 'usuario@email.com',
        senha: 'senha-errada'
      }
    });

    expect(resposta.statusCode).toBe(401);
    expect(resposta.json()).toEqual({
      mensagem: 'Email ou senha inválidos.'
    });
  });

  it('deve retornar 200 com token e usuário sem senha', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/login',
      payload: {
        email: 'usuario@email.com',
        senha: 'senha-correta'
      }
    });

    const body = resposta.json();

    expect(resposta.statusCode).toBe(200);
    expect(body.mensagem).toBe('Login realizado com sucesso.');
    expect(body.token).toEqual(expect.any(String));
    expect(body.usuario).toEqual({
      id: 1,
      nome: 'Usuário Teste',
      email: 'usuario@email.com',
      perfil: 'user'
    });
    expect(body.usuario.senha).toBeUndefined();
  });
});
