import { prisma } from '../database/prisma';
import type { ContatoPersistencia, ContatoRepository } from '../interfaces/repository.interface';

export class PrismaContatoRepository implements ContatoRepository {
  async criar(data: {
    nome: string;
    telefone: string | null;
    email: string | null;
    categoria: string | null;
    usuarioId: number;
  }): Promise<ContatoPersistencia> {
    return prisma.contato.create({
      data
    });
  }

  async buscarTodosPorUsuario(usuarioId: number): Promise<ContatoPersistencia[]> {
    return prisma.contato.findMany({
      where: {
        usuarioId
      },
      orderBy: {
        id: 'desc'
      }
    });
  }

  async buscarPorCategoriaEUsuario(usuarioId: number, categoria: string): Promise<ContatoPersistencia[]> {
    return prisma.contato.findMany({
      where: {
        usuarioId,
        categoria
      },
      orderBy: {
        id: 'desc'
      }
    });
  }

  async buscarPorIdEUsuario(id: number, usuarioId: number): Promise<ContatoPersistencia | null> {
    return prisma.contato.findFirst({
      where: {
        id,
        usuarioId
      }
    });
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
    return prisma.contato.update({
      where: {
        id
      },
      data
    });
  }

  async excluir(id: number): Promise<void> {
    await prisma.contato.delete({
      where: {
        id
      }
    });
  }
}
