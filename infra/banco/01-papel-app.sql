-- Executado uma única vez, na criação do volume do banco local.
-- Em produção, o papel é criado pela infraestrutura, com senha própria e segredo no cofre.

-- Papel usado pelo aplicativo. Não é dono das tabelas e não ignora o RLS.
CREATE ROLE girax_app LOGIN PASSWORD 'girax_app_dev'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;

-- Banco separado para os testes de integração.
CREATE DATABASE girax_teste OWNER girax;
