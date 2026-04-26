import { AppError } from '../interfaces/app-error.interface';
import type {
  AtualizarContatoInput,
  AtualizarContatoOutput,
  BuscarContatoOutput,
  ContatoResponse,
  CriarContatoInput,
  CriarContatoOutput,
  ListarContatosOutput
} from '../interfaces/contato.interface';
import type { ContatoPersistencia, ContatoRepository } from '../interfaces/repository.interface';

function converterCampoOpcional(valor?: string | null): string | null {
  return valor || null;
}

function converterId(id: string): number | null {
  const idConvertido = Number(id);

  if (!Number.isInteger(idConvertido) || idConvertido <= 0) {
    return null;
  }

  return idConvertido;
}

function mapearContato(contato: ContatoPersistencia, incluirCriadoEm: boolean): ContatoResponse {
  const contatoResponse: ContatoResponse = {
    id: contato.id,
    nome: contato.nome,
    telefone: contato.telefone,
    email: contato.email,
    categoria: contato.categoria,
    usuario_id: contato.usuarioId
  };

  if (incluirCriadoEm) {
    contatoResponse.criado_em = contato.criadoEm;
  }

  return contatoResponse;
}

export class ContatoUseCase {
  constructor(private readonly contatoRepository: ContatoRepository) {}

  async cadastrar(usuarioId: number, input: CriarContatoInput): Promise<CriarContatoOutput> {
    const { nome, telefone, email, categoria } = input;

    if (!nome) {
      throw new AppError(400, 'O nome do contato é obrigatório.');
    }

    const contato = await this.contatoRepository.criar({
      nome,
      telefone: converterCampoOpcional(telefone),
      email: converterCampoOpcional(email),
      categoria: converterCampoOpcional(categoria),
      usuarioId
    });

    return {
      mensagem: 'Contato cadastrado com sucesso.',
      contato: mapearContato(contato, false)
    };
  }

  async listar(usuarioId: number): Promise<ListarContatosOutput> {
    const contatos = await this.contatoRepository.buscarTodosPorUsuario(usuarioId);
    const contatosFormatados = contatos.map((contato) => mapearContato(contato, true));

    return {
      mensagem: 'Contatos listados com sucesso.',
      total: contatosFormatados.length,
      contatos: contatosFormatados
    };
  }

  async listarPorCategoria(usuarioId: number, categoria: string): Promise<ListarContatosOutput> {
    const categoriaNormalizada = categoria?.trim();

    if (!categoriaNormalizada) {
      throw new AppError(400, 'A categoria é obrigatória.');
    }

    const contatos = await this.contatoRepository.buscarPorCategoriaEUsuario(usuarioId, categoriaNormalizada);
    const contatosFormatados = contatos.map((contato) => mapearContato(contato, true));

    return {
      mensagem: 'Contatos filtrados por categoria com sucesso.',
      total: contatosFormatados.length,
      contatos: contatosFormatados
    };
  }

  async buscarPorId(usuarioId: number, id: string): Promise<BuscarContatoOutput> {
    const contatoId = converterId(id);

    if (!contatoId) {
      throw new AppError(404, 'Contato não encontrado.');
    }

    const contato = await this.contatoRepository.buscarPorIdEUsuario(contatoId, usuarioId);

    if (!contato) {
      throw new AppError(404, 'Contato não encontrado.');
    }

    return {
      mensagem: 'Contato encontrado com sucesso.',
      contato: mapearContato(contato, true)
    };
  }

  async atualizar(usuarioId: number, id: string, input: AtualizarContatoInput): Promise<AtualizarContatoOutput> {
    const { nome, telefone, email, categoria } = input;

    if (!nome) {
      throw new AppError(400, 'O nome do contato é obrigatório.');
    }

    const contatoId = converterId(id);

    if (!contatoId) {
      throw new AppError(404, 'Contato não encontrado.');
    }

    const contatoExistente = await this.contatoRepository.buscarPorIdEUsuario(contatoId, usuarioId);

    if (!contatoExistente) {
      throw new AppError(404, 'Contato não encontrado.');
    }

    const contatoAtualizado = await this.contatoRepository.atualizar(contatoId, {
      nome,
      telefone: converterCampoOpcional(telefone),
      email: converterCampoOpcional(email),
      categoria: converterCampoOpcional(categoria)
    });

    return {
      mensagem: 'Contato atualizado com sucesso.',
      contato: mapearContato(contatoAtualizado, false)
    };
  }

  async excluir(usuarioId: number, id: string): Promise<{ mensagem: string }> {
    const contatoId = converterId(id);

    if (!contatoId) {
      throw new AppError(404, 'Contato não encontrado.');
    }

    const contatoExistente = await this.contatoRepository.buscarPorIdEUsuario(contatoId, usuarioId);

    if (!contatoExistente) {
      throw new AppError(404, 'Contato não encontrado.');
    }

    await this.contatoRepository.excluir(contatoId);

    return {
      mensagem: 'Contato excluído com sucesso.'
    };
  }
}
