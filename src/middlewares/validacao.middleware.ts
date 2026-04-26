import type { FastifyReply, FastifyRequest } from 'fastify';

export type TipoCampo = 'string' | 'email' | 'perfil';

export interface RegraCampo {
  obrigatorio?: boolean;
  tipo?: TipoCampo;
  min?: number;
  max?: number;
}

export type RegrasValidacao = Record<string, RegraCampo>;

interface ErroValidacao {
  campo: string;
  mensagem: string;
}

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function estaVazio(valor: unknown): boolean {
  return valor === undefined || valor === null || (typeof valor === 'string' && valor.trim().length === 0);
}

function validarEmail(valor: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
}

function criarMensagemObrigatorio(campo: string): string {
  return `O campo ${campo} é obrigatório.`;
}

function validarTipo(campo: string, valor: unknown, tipo: TipoCampo, erros: ErroValidacao[]): boolean {
  if (tipo === 'string') {
    if (typeof valor !== 'string') {
      erros.push({ campo, mensagem: 'Deve ser uma string.' });
      return false;
    }

    return true;
  }

  if (tipo === 'email') {
    if (typeof valor !== 'string' || !validarEmail(valor)) {
      erros.push({ campo, mensagem: 'Email inválido.' });
      return false;
    }

    return true;
  }

  if (tipo === 'perfil') {
    if (typeof valor !== 'string' || !['admin', 'user'].includes(valor)) {
      erros.push({ campo, mensagem: 'Perfil inválido. Use admin ou user.' });
      return false;
    }

    return true;
  }

  return true;
}

function validarTamanho(campo: string, valor: unknown, regra: RegraCampo, erros: ErroValidacao[]): void {
  if (typeof valor !== 'string') {
    return;
  }

  const tamanho = valor.trim().length;

  if (regra.min !== undefined && tamanho < regra.min) {
    erros.push({ campo, mensagem: `Deve ter no mínimo ${regra.min} caracteres.` });
  }

  if (regra.max !== undefined && tamanho > regra.max) {
    erros.push({ campo, mensagem: `Deve ter no máximo ${regra.max} caracteres.` });
  }
}

export function validarBody(regras: RegrasValidacao) {
  return async function validar(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const body = request.body;
    const erros: ErroValidacao[] = [];

    if (!ehObjeto(body)) {
      reply.status(400).send({
        mensagem: 'Dados inválidos.',
        erros: [{ campo: 'body', mensagem: 'O corpo da requisição deve ser um objeto JSON.' }]
      });
      return;
    }

    for (const [campo, regra] of Object.entries(regras)) {
      const valor = body[campo];
      const vazio = estaVazio(valor);

      if (regra.obrigatorio && vazio) {
        erros.push({ campo, mensagem: criarMensagemObrigatorio(campo) });
        continue;
      }

      if (!regra.obrigatorio && vazio) {
        continue;
      }

      if (regra.tipo && !validarTipo(campo, valor, regra.tipo, erros)) {
        continue;
      }

      validarTamanho(campo, valor, regra, erros);
    }

    if (erros.length > 0) {
      reply.status(400).send({
        mensagem: 'Dados inválidos.',
        erros
      });
    }
  };
}
