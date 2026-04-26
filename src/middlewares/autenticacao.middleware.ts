import type { FastifyReply, FastifyRequest } from 'fastify';
import type { UsuarioAutenticado } from '../interfaces/auth.interface';

export async function autenticar(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const cabecalhoAutorizacao = request.headers.authorization;

  if (!cabecalhoAutorizacao) {
    reply.status(401).send({
      mensagem: 'Token não informado.'
    });
    return;
  }

  const partes = cabecalhoAutorizacao.split(' ');

  if (partes.length !== 2) {
    reply.status(401).send({
      mensagem: 'Token inválido.'
    });
    return;
  }

  const [tipo] = partes;

  if (tipo !== 'Bearer') {
    reply.status(401).send({
      mensagem: 'Tipo de token inválido.'
    });
    return;
  }

  try {
    const dadosUsuario = await request.jwtVerify<UsuarioAutenticado>();

    request.usuario = dadosUsuario;
  } catch {
    reply.status(401).send({
      mensagem: 'Token inválido ou expirado.'
    });
  }
}
