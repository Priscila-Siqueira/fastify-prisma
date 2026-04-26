import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { criarAppDeTeste, gerarToken, InMemoryContatoRepository } from './test-utils';

let app: FastifyInstance;
let contatoRepository: InMemoryContatoRepository;
let tokenUsuario1: string;

beforeEach(async () => {
  contatoRepository = new InMemoryContatoRepository([
    {
      id: 1,
      nome: 'Contato Usuário 1',
      telefone: '11999999999',
      email: 'contato1@email.com',
      categoria: 'família',
      usuarioId: 1,
      criadoEm: new Date('2026-01-01T00:00:00.000Z')
    },
    {
      id: 2,
      nome: 'Contato Outro Usuário',
      telefone: '11888888888',
      email: 'contato2@email.com',
      categoria: 'trabalho',
      usuarioId: 2,
      criadoEm: new Date('2026-01-02T00:00:00.000Z')
    },
    {
      id: 3,
      nome: 'Contato Família Outro Usuário',
      telefone: '11777777777',
      email: 'contato3@email.com',
      categoria: 'família',
      usuarioId: 2,
      criadoEm: new Date('2026-01-03T00:00:00.000Z')
    }
  ]);

  app = await criarAppDeTeste({ contatoRepository });
  tokenUsuario1 = gerarToken(app, 'user', 1);
});

afterEach(async () => {
  await app.close();
});

describe('rotas de contatos', () => {
  it('POST /contatos deve retornar 401 sem token', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/contatos',
      payload: {
        nome: 'Novo Contato'
      }
    });

    expect(resposta.statusCode).toBe(401);
    expect(resposta.json()).toEqual({
      mensagem: 'Token não informado.'
    });
  });

  it('POST /contatos deve retornar 400 sem nome', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/contatos',
      headers: {
        authorization: `Bearer ${tokenUsuario1}`
      },
      payload: {
        telefone: '11999999999'
      }
    });

    expect(resposta.statusCode).toBe(400);
    expect(resposta.json()).toEqual({
      mensagem: 'Dados inválidos.',
      erros: [{ campo: 'nome', mensagem: 'O campo nome é obrigatório.' }]
    });
  });

  it('POST /contatos com nome curto deve retornar 400', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/contatos',
      headers: {
        authorization: `Bearer ${tokenUsuario1}`
      },
      payload: {
        nome: 'A'
      }
    });

    expect(resposta.statusCode).toBe(400);
    expect(resposta.json()).toEqual({
      mensagem: 'Dados inválidos.',
      erros: [{ campo: 'nome', mensagem: 'Deve ter no mínimo 2 caracteres.' }]
    });
  });

  it('POST /contatos com email inválido deve retornar 400', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/contatos',
      headers: {
        authorization: `Bearer ${tokenUsuario1}`
      },
      payload: {
        nome: 'Novo Contato',
        email: 'email-invalido'
      }
    });

    expect(resposta.statusCode).toBe(400);
    expect(resposta.json()).toEqual({
      mensagem: 'Dados inválidos.',
      erros: [{ campo: 'email', mensagem: 'Email inválido.' }]
    });
  });

  it('POST /contatos deve retornar 201 no sucesso sem criado_em', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/contatos',
      headers: {
        authorization: `Bearer ${tokenUsuario1}`
      },
      payload: {
        nome: 'Novo Contato',
        telefone: '',
        email: 'novo@email.com',
        categoria: ''
      }
    });

    const body = resposta.json();

    expect(resposta.statusCode).toBe(201);
    expect(body).toEqual({
      mensagem: 'Contato cadastrado com sucesso.',
      contato: {
        id: 4,
        nome: 'Novo Contato',
        telefone: null,
        email: 'novo@email.com',
        categoria: null,
        usuario_id: 1
      }
    });
    expect(body.contato.criado_em).toBeUndefined();
  });

  it('GET /contatos deve listar somente contatos do usuário autenticado', async () => {
    const resposta = await app.inject({
      method: 'GET',
      url: '/contatos',
      headers: {
        authorization: `Bearer ${tokenUsuario1}`
      }
    });

    const body = resposta.json();

    expect(resposta.statusCode).toBe(200);
    expect(body.mensagem).toBe('Contatos listados com sucesso.');
    expect(body.total).toBe(1);
    expect(body.contatos[0]).toMatchObject({
      id: 1,
      nome: 'Contato Usuário 1',
      usuario_id: 1
    });
    expect(body.contatos[0].criado_em).toBeDefined();
  });

  it('GET /contatos/categoria/:categoria deve retornar 401 sem token', async () => {
    const resposta = await app.inject({
      method: 'GET',
      url: '/contatos/categoria/fam%C3%ADlia'
    });

    expect(resposta.statusCode).toBe(401);
    expect(resposta.json()).toEqual({
      mensagem: 'Token não informado.'
    });
  });

  it('GET /contatos/categoria/família deve retornar apenas contatos da categoria do usuário autenticado', async () => {
    const resposta = await app.inject({
      method: 'GET',
      url: '/contatos/categoria/fam%C3%ADlia',
      headers: {
        authorization: `Bearer ${tokenUsuario1}`
      }
    });

    const body = resposta.json();

    expect(resposta.statusCode).toBe(200);
    expect(body).toEqual({
      mensagem: 'Contatos filtrados por categoria com sucesso.',
      total: 1,
      contatos: [
        {
          id: 1,
          nome: 'Contato Usuário 1',
          telefone: '11999999999',
          email: 'contato1@email.com',
          categoria: 'família',
          usuario_id: 1,
          criado_em: '2026-01-01T00:00:00.000Z'
        }
      ]
    });
  });

  it('GET /contatos/categoria/inexistente deve retornar lista vazia com total zero', async () => {
    const resposta = await app.inject({
      method: 'GET',
      url: '/contatos/categoria/inexistente',
      headers: {
        authorization: `Bearer ${tokenUsuario1}`
      }
    });

    expect(resposta.statusCode).toBe(200);
    expect(resposta.json()).toEqual({
      mensagem: 'Contatos filtrados por categoria com sucesso.',
      total: 0,
      contatos: []
    });
  });

  it('GET /contatos/:id deve retornar 404 quando id for inválido', async () => {
    const resposta = await app.inject({
      method: 'GET',
      url: '/contatos/abc',
      headers: {
        authorization: `Bearer ${tokenUsuario1}`
      }
    });

    expect(resposta.statusCode).toBe(404);
    expect(resposta.json()).toEqual({
      mensagem: 'Contato não encontrado.'
    });
  });

  it('GET /contatos/:id deve retornar 404 para contato de outro usuário', async () => {
    const resposta = await app.inject({
      method: 'GET',
      url: '/contatos/2',
      headers: {
        authorization: `Bearer ${tokenUsuario1}`
      }
    });

    expect(resposta.statusCode).toBe(404);
    expect(resposta.json()).toEqual({
      mensagem: 'Contato não encontrado.'
    });
  });

  it('PUT /contatos/:id deve retornar 400 sem nome', async () => {
    const resposta = await app.inject({
      method: 'PUT',
      url: '/contatos/1',
      headers: {
        authorization: `Bearer ${tokenUsuario1}`
      },
      payload: {
        email: 'atualizado@email.com'
      }
    });

    expect(resposta.statusCode).toBe(400);
    expect(resposta.json()).toEqual({
      mensagem: 'Dados inválidos.',
      erros: [{ campo: 'nome', mensagem: 'O campo nome é obrigatório.' }]
    });
  });

  it('PUT /contatos/:id deve retornar 200 no sucesso sem criado_em', async () => {
    const resposta = await app.inject({
      method: 'PUT',
      url: '/contatos/1',
      headers: {
        authorization: `Bearer ${tokenUsuario1}`
      },
      payload: {
        nome: 'Contato Atualizado',
        telefone: '',
        email: '',
        categoria: 'amigos'
      }
    });

    const body = resposta.json();

    expect(resposta.statusCode).toBe(200);
    expect(body).toEqual({
      mensagem: 'Contato atualizado com sucesso.',
      contato: {
        id: 1,
        nome: 'Contato Atualizado',
        telefone: null,
        email: null,
        categoria: 'amigos',
        usuario_id: 1
      }
    });
    expect(body.contato.criado_em).toBeUndefined();
  });

  it('DELETE /contatos/:id deve retornar 200 no sucesso', async () => {
    const resposta = await app.inject({
      method: 'DELETE',
      url: '/contatos/1',
      headers: {
        authorization: `Bearer ${tokenUsuario1}`
      }
    });

    expect(resposta.statusCode).toBe(200);
    expect(resposta.json()).toEqual({
      mensagem: 'Contato excluído com sucesso.'
    });
  });

  it('DELETE /contatos/:id deve retornar 404 quando contato não existir', async () => {
    const resposta = await app.inject({
      method: 'DELETE',
      url: '/contatos/999',
      headers: {
        authorization: `Bearer ${tokenUsuario1}`
      }
    });

    expect(resposta.statusCode).toBe(404);
    expect(resposta.json()).toEqual({
      mensagem: 'Contato não encontrado.'
    });
  });
});
