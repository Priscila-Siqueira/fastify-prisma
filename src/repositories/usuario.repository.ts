import { prisma } from '../database/prisma';
import type { UsuarioPersistencia, UsuarioRepository } from '../interfaces/repository.interface';
import type { PerfilUsuario } from '../interfaces/auth.interface';

export class PrismaUsuarioRepository implements UsuarioRepository {
  async buscarPorEmail(email: string): Promise<UsuarioPersistencia | null> {
    return prisma.usuario.findUnique({
      where: { email },
      select: {
        id: true,
        nome: true,
        email: true,
        senha: true,
        perfil: true,
        criadoEm: true
      }
    });
  }

  async buscarTodos(): Promise<UsuarioPersistencia[]> {
    return prisma.usuario.findMany({
      orderBy: {
        id: 'desc'
      },
      select: {
        id: true,
        nome: true,
        email: true,
        perfil: true,
        criadoEm: true
      }
    });
  }

  async criar(data: {
    nome: string;
    email: string;
    senha: string;
    perfil: PerfilUsuario;
  }): Promise<UsuarioPersistencia> {
    return prisma.usuario.create({
      data,
      select: {
        id: true,
        nome: true,
        email: true,
        perfil: true
      }
    });
  }
}
