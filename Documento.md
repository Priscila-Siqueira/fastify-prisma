

*npm init -y* =>  inicializa um projeto Node.js automaticamente, sem precisar responder perguntas no terminal.



// Fastify → framework rápido para criar APIs em Node.js
Prisma → ORM (ferramenta para mexer com banco de dados usando código)
*npm install fastify-prisma* => esse pacote geralmente serve para integrar o Fastify com o Prisma, facilitando o uso de banco de dados dentro da sua API.


Instala as ferramentas TypeScript, tsx e Prisma como dependências de desenvolvimento para programar, rodar e conectar seu projeto a um banco de dados.
*npm add typescript tsx prisma -D*

add => alinha para o install
-D => pacotes como devDependencies

npm install -D typescript tsx prisma == npm add typescript tsx prisma -D > AMBOS SÃO EQUIVALENTES


// melhorar autocomplete no editor
*npm install  -D @types/node*

// Coração do typescript
*npx tsc --init* 


*npm* - É o gerenciador de pacotes do Node.js 
Você usa para instalar, atualizar e gerenciar bibliotecas no seu projeto
ex: npm install express


*npx* - É um executor de pacotes
Você usa para rodar um pacote diretamente sem precisar instalar globalmente
ex: npx create-react-app meu-app

// Executando o prisma
npx prisma init --datasource-provider sqlite --output ../generated/prisma

npx prisma migrate dev --name init
init = mensagem de commit 






