import type { PerfilUsuario } from './auth.interface';

export interface UsuarioPersistencia {
  id: number;
  nome: string;
  email: string;
  senha?: string;
  perfil: PerfilUsuario;
  criadoEm?: Date;
}

export interface ContatoPersistencia {
  id: number;
  nome: string;
  telefone: string | null;
  email: string | null;
  categoria: string | null;
  usuarioId: number;
  criadoEm?: Date;
}

export interface UsuarioRepository {
  buscarPorEmail(email: string): Promise<UsuarioPersistencia | null>;

  buscarTodos(): Promise<UsuarioPersistencia[]>;

  criar(data: {
    nome: string;
    email: string;
    senha: string;
    perfil: PerfilUsuario;
  }): Promise<UsuarioPersistencia>;
}

export interface ContatoRepository {
  criar(data: {
    nome: string;
    telefone: string | null;
    email: string | null;
    categoria: string | null;
    usuarioId: number;
  }): Promise<ContatoPersistencia>;

  buscarTodosPorUsuario(usuarioId: number): Promise<ContatoPersistencia[]>;

  buscarPorCategoriaEUsuario(usuarioId: number, categoria: string): Promise<ContatoPersistencia[]>;

  buscarPorIdEUsuario(id: number, usuarioId: number): Promise<ContatoPersistencia | null>;

  atualizar(
    id: number,
    data: {
      nome: string;
      telefone: string | null;
      email: string | null;
      categoria: string | null;
    }
  ): Promise<ContatoPersistencia>;

  excluir(id: number): Promise<void>;
}
