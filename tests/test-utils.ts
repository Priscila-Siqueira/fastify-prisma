import fastify, { type FastifyInstance } from 'fastify';
import fastifyJwt from '@fastify/jwt';
import type { PerfilUsuario } from '../src/interfaces/auth.interface';
import type {
  ContatoPersistencia,
  ContatoRepository,
  UsuarioPersistencia,
  UsuarioRepository
} from '../src/interfaces/repository.interface';
import { autenticacaoRouter } from '../src/routers/autenticacao.router';
import { contatoRouter } from '../src/routers/contato.router';
import { usuarioRouter } from '../src/routers/usuario.router';

export class InMemoryUsuarioRepository implements UsuarioRepository {
  private proximoId = 1;

  constructor(private readonly usuarios: UsuarioPersistencia[] = []) {
    const maiorId = usuarios.reduce((maior, usuario) => Math.max(maior, usuario.id), 0);
    this.proximoId = maiorId + 1;
  }

  async buscarPorEmail(email: string): Promise<UsuarioPersistencia | null> {
    return this.usuarios.find((usuario) => usuario.email === email) ?? null;
  }

  async buscarTodos(): Promise<UsuarioPersistencia[]> {
    return [...this.usuarios].sort((a, b) => b.id - a.id);
  }

  async criar(data: {
    nome: string;
    email: string;
    senha: string;
    perfil: PerfilUsuario;
  }): Promise<UsuarioPersistencia> {
    const usuario: UsuarioPersistencia = {
      id: this.proximoId,
      nome: data.nome,
      email: data.email,
      senha: data.senha,
      perfil: data.perfil,
      criadoEm: new Date('2026-01-01T00:00:00.000Z')
    };

    this.proximoId += 1;
    this.usuarios.push(usuario);

    return {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil
    };
  }
}

export class InMemoryContatoRepository implements ContatoRepository {
  private proximoId = 1;

  constructor(private readonly contatos: ContatoPersistencia[] = []) {
    const maiorId = contatos.reduce((maior, contato) => Math.max(maior, contato.id), 0);
    this.proximoId = maiorId + 1;
  }

  async criar(data: {
    nome: string;
    telefone: string | null;
    email: string | null;
    categoria: string | null;
    usuarioId: number;
  }): Promise<ContatoPersistencia> {
    const contato: ContatoPersistencia = {
      id: this.proximoId,
      nome: data.nome,
      telefone: data.telefone,
      email: data.email,
      categoria: data.categoria,
      usuarioId: data.usuarioId,
      criadoEm: new Date('2026-01-01T00:00:00.000Z')
    };

    this.proximoId += 1;
    this.contatos.push(contato);

    return contato;
  }

  async buscarTodosPorUsuario(usuarioId: number): Promise<ContatoPersistencia[]> {
    return this.contatos
      .filter((contato) => contato.usuarioId === usuarioId)
      .sort((a, b) => b.id - a.id);
  }

  async buscarPorCategoriaEUsuario(usuarioId: number, categoria: string): Promise<ContatoPersistencia[]> {
    return this.contatos
      .filter((contato) => contato.usuarioId === usuarioId && contato.categoria === categoria)
      .sort((a, b) => b.id - a.id);
  }

  async buscarPorIdEUsuario(id: number, usuarioId: number): Promise<ContatoPersistencia | null> {
    return this.contatos.find((contato) => contato.id === id && contato.usuarioId === usuarioId) ?? null;
  }

  async atualizar(
    id: number,
    data: {
      nome: string;
      telefone: string | null;
      email: string | null;
      categoria: string | null;
    }
  ): Promise<ContatoPersistencia> {
    const contato = this.contatos.find((item) => item.id === id);

    if (!contato) {
      throw new Error('Contato não encontrado para atualização.');
    }

    contato.nome = data.nome;
    contato.telefone = data.telefone;
    contato.email = data.email;
    contato.categoria = data.categoria;

    return contato;
  }

  async excluir(id: number): Promise<void> {
    const index = this.contatos.findIndex((contato) => contato.id === id);

    if (index >= 0) {
      this.contatos.splice(index, 1);
    }
  }
}

export async function criarAppDeTeste(options: {
  usuarioRepository?: UsuarioRepository;
  contatoRepository?: ContatoRepository;
}): Promise<FastifyInstance> {
  const app = fastify({ logger: false });

  await app.register(fastifyJwt, {
    secret: 'segredo-de-teste'
  });

  const usuarioRepository = options.usuarioRepository ?? new InMemoryUsuarioRepository();

  await app.register(usuarioRouter, {
    usuarioRepository
  });

  await app.register(autenticacaoRouter, {
    usuarioRepository
  });

  await app.register(contatoRouter, {
    contatoRepository: options.contatoRepository ?? new InMemoryContatoRepository()
  });

  await app.ready();

  return app;
}

export function gerarToken(app: FastifyInstance, perfil: PerfilUsuario = 'user', id = 1): string {
  return app.jwt.sign(
    {
      id,
      nome: perfil === 'admin' ? 'Administrador' : 'Usuário',
      email: perfil === 'admin' ? 'admin@email.com' : `usuario${id}@email.com`,
      perfil
    },
    { expiresIn: '1h' }
  );
}
