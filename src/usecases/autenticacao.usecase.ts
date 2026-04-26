import bcrypt from 'bcryptjs';
import { AppError } from '../interfaces/app-error.interface';
import type { JwtSigner, LoginInput, LoginOutput, UsuarioAutenticado } from '../interfaces/auth.interface';
import type { UsuarioRepository } from '../interfaces/repository.interface';

export class AutenticacaoUseCase {
  constructor(
    private readonly usuarioRepository: UsuarioRepository,
    private readonly jwtSigner: JwtSigner
  ) {}

  async login(input: LoginInput): Promise<LoginOutput> {
    const { email, senha } = input;

    if (!email || !senha) {
      throw new AppError(400, 'Email e senha são obrigatórios.');
    }

    const usuario = await this.usuarioRepository.buscarPorEmail(email);

    if (!usuario || !usuario.senha) {
      throw new AppError(401, 'Email ou senha inválidos.');
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
      throw new AppError(401, 'Email ou senha inválidos.');
    }

    const payload: UsuarioAutenticado = {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil
    };

    const token = this.jwtSigner.sign(payload, { expiresIn: '1h' });

    return {
      mensagem: 'Login realizado com sucesso.',
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil
      }
    };
  }
}
