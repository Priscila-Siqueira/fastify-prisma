import bcrypt from 'bcryptjs';
import { AppError } from '../interfaces/app-error.interface';
import type { PerfilUsuario, UsuarioAutenticado } from '../interfaces/auth.interface';
import type { CriarUsuarioInput, CriarUsuarioOutput, ListarUsuariosOutput, UsuarioResponse } from '../interfaces/usuario.interface';
import type { UsuarioPersistencia, UsuarioRepository } from '../interfaces/repository.interface';

function mapearUsuario(usuario: UsuarioPersistencia, incluirCriadoEm: boolean): UsuarioResponse {
  const usuarioResponse: UsuarioResponse = {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    perfil: usuario.perfil
  };

  if (incluirCriadoEm) {
    usuarioResponse.criado_em = usuario.criadoEm;
  }

  return usuarioResponse;
}

function validarPerfil(perfil: PerfilUsuario | undefined): void {
  if (perfil && !['admin', 'user'].includes(perfil)) {
    throw new AppError(400, 'Perfil inválido. Use admin ou user.');
  }
}

export class UsuarioUseCase {
  constructor(private readonly usuarioRepository: UsuarioRepository) {}

  async cadastrar(input: CriarUsuarioInput): Promise<CriarUsuarioOutput> {
    const { nome, email, senha, perfil } = input;

    if (!nome || !email || !senha) {
      throw new AppError(400, 'Nome, email e senha são obrigatórios.');
    }

    validarPerfil(perfil);

    const usuarioExistente = await this.usuarioRepository.buscarPorEmail(email);

    if (usuarioExistente) {
      throw new AppError(409, 'Já existe um usuário cadastrado com este email.');
    }

    const senhaCriptografada = await bcrypt.hash(senha, 10);
    const perfilFinal = perfil || 'user';

    const usuario = await this.usuarioRepository.criar({
      nome,
      email,
      senha: senhaCriptografada,
      perfil: perfilFinal
    });

    return {
      mensagem: 'Usuário cadastrado com sucesso.',
      usuario: mapearUsuario(usuario, false)
    };
  }

  buscarPerfil(usuario: UsuarioAutenticado): { mensagem: string; usuario: UsuarioAutenticado } {
    return {
      mensagem: 'Perfil do usuário autenticado.',
      usuario
    };
  }

  async listarUsuarios(): Promise<ListarUsuariosOutput> {
    const usuarios = await this.usuarioRepository.buscarTodos();
    const usuariosFormatados = usuarios.map((usuario) => mapearUsuario(usuario, true));

    return {
      mensagem: 'Usuários listados com sucesso.',
      total: usuariosFormatados.length,
      usuarios: usuariosFormatados
    };
  }
}
