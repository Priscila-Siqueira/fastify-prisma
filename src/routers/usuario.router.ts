import type { FastifyInstance, FastifyReply } from 'fastify';
import { AppError } from '../interfaces/app-error.interface';
import type { UsuarioAutenticado } from '../interfaces/auth.interface';
import type { CriarUsuarioInput } from '../interfaces/usuario.interface';
import type { UsuarioRepository } from '../interfaces/repository.interface';
import { autenticar } from '../middlewares/autenticacao.middleware';
import { autorizarAdmin } from '../middlewares/autorizacao.middleware';
import { validarBody, type RegrasValidacao } from '../middlewares/validacao.middleware';
import { PrismaUsuarioRepository } from '../repositories/usuario.repository';
import { UsuarioUseCase } from '../usecases/usuario.usecase';

interface UsuarioRouterOptions {
  usuarioRepository?: UsuarioRepository;
}

const regrasCriacaoUsuario: RegrasValidacao = {
  nome: { obrigatorio: true, tipo: 'string', min: 3, max: 100 },
  email: { obrigatorio: true, tipo: 'email', max: 150 },
  senha: { obrigatorio: true, tipo: 'string', min: 6, max: 255 },
  perfil: { obrigatorio: false, tipo: 'perfil' }
};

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

export async function usuarioRouter(app: FastifyInstance, options: UsuarioRouterOptions = {}): Promise<void> {
  const usuarioRepository = options.usuarioRepository ?? new PrismaUsuarioRepository();
  const usuarioUseCase = new UsuarioUseCase(usuarioRepository);

  app.post('/usuarios', { preHandler: [validarBody(regrasCriacaoUsuario)] }, async (request, reply) => {
    try {
      const body = (request.body ?? {}) as CriarUsuarioInput;
      const output = await usuarioUseCase.cadastrar(body);

      return reply.status(201).send(output);
    } catch (erro) {
      return responderErro(reply, erro, 'Erro ao cadastrar usuário', 'Erro interno ao cadastrar usuário.');
    }
  });

  app.get('/usuarios/perfil', { preHandler: [autenticar] }, async (request, reply) => {
    const usuario = request.usuario as UsuarioAutenticado;
    const output = usuarioUseCase.buscarPerfil(usuario);

    return reply.status(200).send(output);
  });

  app.get('/usuarios', { preHandler: [autenticar, autorizarAdmin] }, async (_request, reply) => {
    try {
      const output = await usuarioUseCase.listarUsuarios();

      return reply.status(200).send(output);
    } catch (erro) {
      return responderErro(reply, erro, 'Erro ao listar usuários', 'Erro interno ao listar usuários.');
    }
  });
}
