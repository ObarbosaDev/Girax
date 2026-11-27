-- Isolamento entre unidades (ADR 0002).
--
-- Como funciona: a aplicação abre uma transação e informa a unidade com
--   select set_config('app.unidade_id', '<uuid>', true);
-- As políticas abaixo só deixam ver e gravar linhas dessa unidade.
-- Sem unidade informada, nenhuma linha é visível (falha fechada).
--
-- Pré-requisito: o papel "girax_app" já existe. Em desenvolvimento ele é criado por
-- infra/banco/01-papel-app.sql. Em produção, pela infraestrutura. Se não existir,
-- esta migração falha de propósito.

CREATE FUNCTION "unidade_atual"() RETURNS uuid
  LANGUAGE sql STABLE
  AS $$ SELECT nullif(current_setting('app.unidade_id', true), '')::uuid $$;
--> statement-breakpoint

GRANT USAGE ON SCHEMA public TO "girax_app";
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION "unidade_atual"() TO "girax_app";
--> statement-breakpoint

-- Dados de identidade: leitura pela aplicação. A escrita entra junto com o login.
GRANT SELECT ON "organizacoes", "unidades", "usuarios", "membros" TO "girax_app";
--> statement-breakpoint

-- Dados de negócio: leitura e escrita, sempre filtradas pelo RLS.
GRANT SELECT, INSERT, UPDATE, DELETE ON "clientes", "veiculos" TO "girax_app";
--> statement-breakpoint

ALTER TABLE "clientes" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "clientes" FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "isolamento_unidade" ON "clientes"
  USING ("unidade_id" = "unidade_atual"())
  WITH CHECK ("unidade_id" = "unidade_atual"());
--> statement-breakpoint

ALTER TABLE "veiculos" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "veiculos" FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "isolamento_unidade" ON "veiculos"
  USING ("unidade_id" = "unidade_atual"())
  WITH CHECK ("unidade_id" = "unidade_atual"());
