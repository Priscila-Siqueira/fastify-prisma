export type PerfilUsuario = 'admin' | 'user';

export interface UsuarioAutenticado {
  id: number;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  iat?: number;
  exp?: number;
}

export interface LoginInput {
  email: string;
  senha: string;
}

export interface LoginUsuarioResponse {
  id: number;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
}

export interface LoginOutput {
  mensagem: string;
  token: string;
  usuario: LoginUsuarioResponse;
}

export interface JwtSigner {
  sign(payload: UsuarioAutenticado, options: { expiresIn: string }): string;
}

declare module 'fastify' {
  interface FastifyRequest {
    usuario?: UsuarioAutenticado;
  }
}
