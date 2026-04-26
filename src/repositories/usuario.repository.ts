import { prisma } from '../database/prisma';
import type { PerfilUsuario } from '../interfaces/auth.interface';
import type { UsuarioPersistencia, UsuarioRepository } from '../interfaces/repository.interface';

interface UsuarioSelecionado {
  id: number;
  nome: string;
  email: string;
  senha?: string | null;
  perfil: string;
  criadoEm?: Date;
}

function mapearUsuarioPersistencia(usuario: UsuarioSelecionado): UsuarioPersistencia {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    senha: usuario.senha ?? undefined,
    perfil: usuario.perfil as PerfilUsuario,
    criadoEm: usuario.criadoEm
  };
}

export class PrismaUsuarioRepository implements UsuarioRepository {
  async buscarPorEmail(email: string): Promise<UsuarioPersistencia | null> {
    const usuario = await prisma.usuario.findUnique({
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

    return usuario ? mapearUsuarioPersistencia(usuario) : null;
  }

  async buscarTodos(): Promise<UsuarioPersistencia[]> {
    const usuarios = await prisma.usuario.findMany({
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

    return usuarios.map(mapearUsuarioPersistencia);
  }

  async criar(data: {
    nome: string;
    email: string;
    senha: string;
    perfil: PerfilUsuario;
  }): Promise<UsuarioPersistencia> {
    const usuario = await prisma.usuario.create({
      data,
      select: {
        id: true,
        nome: true,
        email: true,
        perfil: true
      }
    });

    return mapearUsuarioPersistencia(usuario);
  }
}
