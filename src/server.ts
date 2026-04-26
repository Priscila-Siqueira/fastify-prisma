import cors from '@fastify/cors';
import fastifyJwt from '@fastify/jwt';
import Fastify from 'fastify';
import { env } from './database/env';
import { prisma } from './database/prisma';
import { AppError } from './interfaces/app-error.interface';
import { autenticacaoRouter } from './routers/autenticacao.router';
import { contatoRouter } from './routers/contato.router';
import { usuarioRouter } from './routers/usuario.router';

export async function criarServidor() {
  const app = Fastify({
    logger: false
  });

  await app.register(cors);
  await app.register(fastifyJwt, {
    secret: env.JWT_SECRET
  });

  app.setErrorHandler((erro, _request, reply) => {
    if (erro instanceof AppError) {
      return reply.status(erro.statusCode).send({ mensagem: erro.message });
    }

    console.error('Erro não tratado:', erro);

    return reply.status(500).send({
      mensagem: 'Erro interno do servidor.'
    });
  });

  app.get('/', async (_request, reply) => {
    return reply.status(200).send({
      mensagem: 'API de Agenda de Contatos funcionando com SQLite'
    });
  });

  await app.register(usuarioRouter);
  await app.register(autenticacaoRouter);
  await app.register(contatoRouter);

  return app;
}

export async function iniciarServidor(): Promise<void> {
  const app = await criarServidor();

  try {
    await app.listen({
      port: env.PORT,
      host: '0.0.0.0'
    });

    console.log(`Servidor rodando em http://localhost:${env.PORT}`);
  } catch (erro) {
    console.error('Erro ao iniciar servidor:', erro);
    await prisma.$disconnect();
    process.exit(1);
  }
}

async function encerrarServidor(sinal: NodeJS.Signals): Promise<void> {
  try {
    await prisma.$disconnect();
    console.log(`Servidor encerrado por ${sinal}`);
    process.exit(0);
  } catch (erro) {
    console.error('Erro ao encerrar servidor:', erro);
    process.exit(1);
  }
}

process.on('SIGINT', (sinal) => {
  void encerrarServidor(sinal);
});

process.on('SIGTERM', (sinal) => {
  void encerrarServidor(sinal);
});

if (process.env.NODE_ENV !== 'test') {
  void iniciarServidor();
}
