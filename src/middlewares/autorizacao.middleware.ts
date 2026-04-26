import type { FastifyReply, FastifyRequest } from 'fastify';

export async function autorizarAdmin(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  if (!request.usuario || request.usuario.perfil !== 'admin') {
    reply.status(403).send({
      mensagem: 'Acesso negado. Apenas administradores podem acessar este recurso.'
    });
    return;
  }
}
