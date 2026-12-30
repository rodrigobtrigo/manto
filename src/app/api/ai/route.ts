import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

export const maxDuration = 60;

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";
const MAX_BODY_BYTES = 4_000_000;

function erro(status: number, message: string) {
  return NextResponse.json({ error: { message } }, { status });
}

function codigoConfere(recebido: string, esperado: string) {
  const a = Buffer.from(recebido);
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Ponte entre o app e a API da Anthropic. A chave fica só no servidor.
export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const accessCode = process.env.MANTO_ACCESS_CODE;

  // Sem chave ou sem código de acesso configurados, a rota fica desligada (ninguém gasta seu crédito).
  if (!apiKey || !accessCode) return erro(412, "A IA ainda não foi configurada neste ambiente.");

  if (!codigoConfere(req.headers.get("x-manto-code") || "", accessCode)) {
    return erro(401, "Código de acesso inválido.");
  }

  const tamanho = Number(req.headers.get("content-length") || 0);
  if (tamanho > MAX_BODY_BYTES) return erro(413, "Imagem grande demais.");

  let body: { content?: unknown; withSearch?: boolean };
  try {
    body = await req.json();
  } catch {
    return erro(400, "Pedido inválido.");
  }
  if (!body.content || (typeof body.content !== "string" && !Array.isArray(body.content))) {
    return erro(400, "Pedido sem conteúdo.");
  }

  const payload: Record<string, unknown> = {
    model: MODEL,
    max_tokens: 3500,
    messages: [{ role: "user", content: body.content }],
  };
  if (body.withSearch) {
    payload.tools = [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }];
  }

  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify(payload),
  });

  const text = await upstream.text();
  return new NextResponse(text, {
    status: upstream.status,
    headers: { "content-type": "application/json" },
  });
}
