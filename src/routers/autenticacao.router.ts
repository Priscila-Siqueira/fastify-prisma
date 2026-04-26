import type { FastifyInstance, FastifyReply } from 'fastify';
import { AppError } from '../interfaces/app-error.interface';
import type { LoginInput, JwtSigner } from '../interfaces/auth.interface';
import type { UsuarioRepository } from '../interfaces/repository.interface';
import { validarBody, type RegrasValidacao } from '../middlewares/validacao.middleware';
import { PrismaUsuarioRepository } from '../repositories/usuario.repository';
import { AutenticacaoUseCase } from '../usecases/autenticacao.usecase';

interface AutenticacaoRouterOptions {
  usuarioRepository?: UsuarioRepository;
  jwtSigner?: JwtSigner;
}

const regrasLogin: RegrasValidacao = {
  email: { obrigatorio: true, tipo: 'email', max: 150 },
  senha: { obrigatorio: true, tipo: 'string', min: 1, max: 255 }
};

function responderErro(reply: FastifyReply, erro: unknown): FastifyReply {
  if (erro instanceof AppError) {
    return reply.status(erro.statusCode).send({ mensagem: erro.message });
  }

  const mensagem = erro instanceof Error ? erro.message : String(erro);
  console.error('Erro ao realizar login:', mensagem);

  return reply.status(500).send({
    mensagem: 'Erro interno ao realizar login.'
  });
}

export async function autenticacaoRouter(app: FastifyInstance, options: AutenticacaoRouterOptions = {}): Promise<void> {
  const usuarioRepository = options.usuarioRepository ?? new PrismaUsuarioRepository();
  const jwtSigner = options.jwtSigner ?? {
    sign: (payload, signOptions) => app.jwt.sign(payload, signOptions)
  };
  const autenticacaoUseCase = new AutenticacaoUseCase(usuarioRepository, jwtSigner);

  app.post('/login', { preHandler: [validarBody(regrasLogin)] }, async (request, reply) => {
    try {
      const body = (request.body ?? {}) as LoginInput;
      const output = await autenticacaoUseCase.login(body);

      return reply.status(200).send(output);
    } catch (erro) {
      return responderErro(reply, erro);
    }
  });
}
