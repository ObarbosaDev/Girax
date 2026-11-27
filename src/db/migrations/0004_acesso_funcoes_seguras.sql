-- Acesso, convites e funções seguras (ADR 0004).
--
-- A aplicação NÃO recebe permissão de gravar em organizacoes, unidades e membros.
-- Essas gravações só acontecem pelas duas funções abaixo, que fazem exatamente o
-- necessário e nada além. Assim, um erro na aplicação não consegue criar unidades
-- nem se dar um papel que não tem.

-- Tabelas da biblioteca de autenticação: ela precisa ler e gravar.
GRANT SELECT, INSERT, UPDATE, DELETE ON "usuarios", "sessoes", "contas", "verificacoes" TO "girax_app";
--> statement-breakpoint

-- Convites: dados de uma unidade, protegidos pelo RLS.
-- ENABLE sem FORCE: o dono das tabelas (e as funções abaixo, que rodam como ele)
-- precisa localizar um convite pelo token antes de saber a unidade.
GRANT SELECT, INSERT, DELETE ON "convites" TO "girax_app";
--> statement-breakpoint
ALTER TABLE "convites" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "isolamento_unidade" ON "convites"
  USING ("unidade_id" = "unidade_atual"())
  WITH CHECK ("unidade_id" = "unidade_atual"());
--> statement-breakpoint

-- RN-90: quem se cadastra cria uma organização e uma unidade e vira dono.
CREATE FUNCTION "cadastrar_organizacao"(p_usuario uuid, p_organizacao text, p_unidade text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_organizacao uuid;
  v_unidade uuid;
BEGIN
  IF btrim(coalesce(p_organizacao, '')) = '' OR btrim(coalesce(p_unidade, '')) = '' THEN
    RAISE EXCEPTION 'nome_obrigatorio' USING ERRCODE = '22023';
  END IF;

  INSERT INTO organizacoes (nome) VALUES (btrim(p_organizacao)) RETURNING id INTO v_organizacao;
  INSERT INTO unidades (organizacao_id, nome) VALUES (v_organizacao, btrim(p_unidade)) RETURNING id INTO v_unidade;
  INSERT INTO membros (usuario_id, unidade_id, papel) VALUES (p_usuario, v_unidade, 'dono');

  RETURN v_unidade;
END
$$;
--> statement-breakpoint

-- RN-93: o convite vale uma vez e expira. Recusa e expiração devolvem o mesmo erro,
-- para não revelar se um token existe.
CREATE FUNCTION "aceitar_convite"(p_token_hash text, p_usuario uuid)
RETURNS TABLE (r_unidade uuid, r_papel "papel")
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_convite convites%ROWTYPE;
BEGIN
  SELECT * INTO v_convite FROM convites WHERE token_hash = p_token_hash FOR UPDATE;

  IF NOT FOUND OR v_convite.aceito_em IS NOT NULL OR v_convite.expira_em <= now() THEN
    RAISE EXCEPTION 'convite_invalido' USING ERRCODE = 'P0001';
  END IF;

  IF EXISTS (
    SELECT 1 FROM membros m
    WHERE m.usuario_id = p_usuario AND m.unidade_id = v_convite.unidade_id
  ) THEN
    RAISE EXCEPTION 'ja_membro' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO membros (usuario_id, unidade_id, papel)
  VALUES (p_usuario, v_convite.unidade_id, v_convite.papel);

  UPDATE convites SET aceito_em = now() WHERE id = v_convite.id;

  r_unidade := v_convite.unidade_id;
  r_papel := v_convite.papel;
  RETURN NEXT;
END
$$;
--> statement-breakpoint

REVOKE ALL ON FUNCTION "cadastrar_organizacao"(uuid, text, text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION "aceitar_convite"(text, uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION "cadastrar_organizacao"(uuid, text, text) TO "girax_app";
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION "aceitar_convite"(text, uuid) TO "girax_app";
