import type { FastifyInstance, FastifyReply } from 'fastify';
import { AppError } from '../interfaces/app-error.interface';
import type { UsuarioAutenticado } from '../interfaces/auth.interface';
import type { AtualizarContatoInput, CriarContatoInput } from '../interfaces/contato.interface';
import type { ContatoRepository } from '../interfaces/repository.interface';
import { autenticar } from '../middlewares/autenticacao.middleware';
import { validarBody, type RegrasValidacao } from '../middlewares/validacao.middleware';
import { PrismaContatoRepository } from '../repositories/contato.repository';
import { ContatoUseCase } from '../usecases/contato.usecase';

interface ContatoRouterOptions {
  contatoRepository?: ContatoRepository;
}

interface IdParams {
  id: string;
}

interface CategoriaParams {
  categoria: string;
}

const regrasContato: RegrasValidacao = {
  nome: { obrigatorio: true, tipo: 'string', min: 2, max: 100 },
  telefone: { obrigatorio: false, tipo: 'string', max: 20 },
  email: { obrigatorio: false, tipo: 'email', max: 150 },
  categoria: { obrigatorio: false, tipo: 'string', max: 50 }
};

function obterUsuarioAutenticado(requestUsuario: UsuarioAutenticado | undefined): UsuarioAutenticado {
  if (!requestUsuario) {
    throw new AppError(401, 'Token inválido ou expirado.');
  }

  return requestUsuario;
}

function responderErro(reply: FastifyReply, erro: unknown, contextoLog: string, mensagemErroInterno: string): FastifyReply {
  if (erro instanceof AppError) {
    return reply.status(erro.statusCode).send({ mensagem: erro.message });
  }

  const mensagem = erro instanceof Error ? erro.message : String(erro);
  console.error(`${contextoLog}:`, mensagem);

  return reply.status(500).send({
    mensagem: mensagemErroInterno
  });
}

export async function contatoRouter(app: FastifyInstance, options: ContatoRouterOptions = {}): Promise<void> {
  const contatoRepository = options.contatoRepository ?? new PrismaContatoRepository();
  const contatoUseCase = new ContatoUseCase(contatoRepository);

  app.post('/contatos', { preHandler: [autenticar, validarBody(regrasContato)] }, async (request, reply) => {
    try {
      const usuario = obterUsuarioAutenticado(request.usuario);
      const body = (request.body ?? {}) as CriarContatoInput;
      const output = await contatoUseCase.cadastrar(usuario.id, body);

      return reply.status(201).send(output);
    } catch (erro) {
      return responderErro(reply, erro, 'Erro ao cadastrar contato', 'Erro interno ao cadastrar contato.');
    }
  });

  app.get('/contatos', { preHandler: [autenticar] }, async (request, reply) => {
    try {
      const usuario = obterUsuarioAutenticado(request.usuario);
      const output = await contatoUseCase.listar(usuario.id);

      return reply.status(200).send(output);
    } catch (erro) {
      return responderErro(reply, erro, 'Erro ao listar contatos', 'Erro interno ao listar contatos.');
    }
  });

  app.get('/contatos/categoria/:categoria', { preHandler: [autenticar] }, async (request, reply) => {
    try {
      const usuario = obterUsuarioAutenticado(request.usuario);
      const { categoria } = request.params as CategoriaParams;
      const output = await contatoUseCase.listarPorCategoria(usuario.id, categoria);

      return reply.status(200).send(output);
    } catch (erro) {
      return responderErro(reply, erro, 'Erro ao listar contatos por categoria', 'Erro interno ao listar contatos por categoria.');
    }
  });

  app.get('/contatos/:id', { preHandler: [autenticar] }, async (request, reply) => {
    try {
      const usuario = obterUsuarioAutenticado(request.usuario);
      const { id } = request.params as IdParams;
      const output = await contatoUseCase.buscarPorId(usuario.id, id);

      return reply.status(200).send(output);
    } catch (erro) {
      return responderErro(reply, erro, 'Erro ao buscar contato por id', 'Erro interno ao buscar contato.');
    }
  });

  app.put('/contatos/:id', { preHandler: [autenticar, validarBody(regrasContato)] }, async (request, reply) => {
    try {
      const usuario = obterUsuarioAutenticado(request.usuario);
      const { id } = request.params as IdParams;
      const body = (request.body ?? {}) as AtualizarContatoInput;
      const output = await contatoUseCase.atualizar(usuario.id, id, body);

      return reply.status(200).send(output);
    } catch (erro) {
      return responderErro(reply, erro, 'Erro ao atualizar contato', 'Erro interno ao atualizar contato.');
    }
  });

  app.delete('/contatos/:id', { preHandler: [autenticar] }, async (request, reply) => {
    try {
      const usuario = obterUsuarioAutenticado(request.usuario);
      const { id } = request.params as IdParams;
      const output = await contatoUseCase.excluir(usuario.id, id);

      return reply.status(200).send(output);
    } catch (erro) {
      return responderErro(reply, erro, 'Erro ao excluir contato', 'Erro interno ao excluir contato.');
    }
  });
}
