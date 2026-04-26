import 'dotenv/config';

function obterVariavelObrigatoria(nome: string, mensagemErro: string): string {
  const valor = process.env[nome];

  if (!valor) {
    throw new Error(mensagemErro);
  }

  return valor;
}

function obterPorta(): number {
  const porta = Number(process.env.PORT || 3000);

  if (!Number.isInteger(porta) || porta <= 0) {
    return 3000;
  }

  return porta;
}

export const env = {
  JWT_SECRET: obterVariavelObrigatoria('JWT_SECRET', 'JWT_SECRET não configurado no arquivo .env'),
  DATABASE_URL: obterVariavelObrigatoria('DATABASE_URL', 'DATABASE_URL não configurado no arquivo .env'),
  PORT: obterPorta()
};
