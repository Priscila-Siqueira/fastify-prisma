import type { PerfilUsuario } from './auth.interface';

export interface CriarUsuarioInput {
  nome: string;
  email: string;
  senha: string;
  perfil?: PerfilUsuario;
}

export interface UsuarioResponse {
  id: number;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  criado_em?: Date | string;
}

export interface CriarUsuarioOutput {
  mensagem: string;
  usuario: UsuarioResponse;
}

export interface ListarUsuariosOutput {
  mensagem: string;
  total: number;
  usuarios: UsuarioResponse[];
}
