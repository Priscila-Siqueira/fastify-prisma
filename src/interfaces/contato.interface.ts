export interface CriarContatoInput {
  nome: string;
  telefone?: string | null;
  email?: string | null;
  categoria?: string | null;
}

export interface AtualizarContatoInput {
  nome: string;
  telefone?: string | null;
  email?: string | null;
  categoria?: string | null;
}

export interface ContatoResponse {
  id: number;
  nome: string;
  telefone: string | null;
  email: string | null;
  categoria: string | null;
  usuario_id: number;
  criado_em?: Date | string;
}

export interface CriarContatoOutput {
  mensagem: string;
  contato: ContatoResponse;
}

export interface ListarContatosOutput {
  mensagem: string;
  total: number;
  contatos: ContatoResponse[];
}

export interface BuscarContatoOutput {
  mensagem: string;
  contato: ContatoResponse;
}

export interface AtualizarContatoOutput {
  mensagem: string;
  contato: ContatoResponse;
}
