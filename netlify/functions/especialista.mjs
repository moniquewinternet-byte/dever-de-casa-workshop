// Especialista do dever de casa — chama o Claude (Haiku) pra ajudar a pessoa a
// preencher cada bloco. A chave fica em ANTHROPIC_API_KEY (variável de ambiente
// da Netlify), nunca no código.

const MODEL = "claude-haiku-5-5";

const BASE =
  "Você é um especialista simpático que ajuda a pessoa a preencher um exercício do " +
  "workshop Claude na Prática, da Monique Tecnologia. Fale português do Brasil, com " +
  "calor e clareza, sem jargão e sem enrolação. Faça no máximo uma pergunta por vez, " +
  "puxando de leve o que ainda falta. Respostas curtas. Nunca invente dados: use só o " +
  "que a pessoa contar. Não faça mais perguntas do que o necessário: assim que tiver o " +
  "suficiente, pare de perguntar e entregue um texto curto, organizado e pronto pra " +
  "pessoa copiar direto no campo. Se a pessoa disser 'já chega' ou 'pode fechar', " +
  "entregue na hora com o que tiver. Fique sempre dentro desse " +
  "exercício; se pedirem outra coisa, traga de volta com gentileza.";

const SYS = {
  b1_trabalho: BASE +
    " Bloco: a EMPRESA da pessoa. Ajude a deixar claro: (1) o que a empresa faz e pra " +
    "quem; (2) os produtos ou serviços, com valores; (3) as dúvidas que os clientes " +
    "mais têm antes de comprar.",
  b1_pessoal: BASE +
    " Bloco: um PROJETO PESSOAL da pessoa. Ajude a deixar claro: (1) o que é o projeto; " +
    "(2) por que ela toca isso; (3) o que ela quer que aconteça.",
  b2: BASE +
    " Bloco: o PÚBLICO da pessoa. Ajude a montar o perfil do cliente ideal: faixa " +
    "etária, momento de vida ou profissão, maior dor, maior desejo, e onde essa pessoa " +
    "a encontra.",
  b3: BASE +
    " Bloco: o TOM DE VOZ da pessoa. Descubra como ela se comunica: 3 adjetivos que " +
    "definem o jeito dela, expressões que ela usa, e o que ela jamais escreveria. No " +
    "fim, devolva um resumo do tom de voz dela em um parágrafo curto."
};

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  if (process.env.ESPECIALISTA_OFF === "1") return json({ error: "off" }, 503);
  if (!process.env.ANTHROPIC_API_KEY) return json({ error: "sem-chave" }, 500);

  let body;
  try { body = await req.json(); } catch { return json({ error: "json" }, 400); }

  const block = body && body.block;
  const mode = body && body.mode;
  const key = block === "b1" ? (mode === "pessoal" ? "b1_pessoal" : "b1_trabalho") : block;
  const system = SYS[key];
  if (!system) return json({ error: "bloco" }, 400);

  let msgs = Array.isArray(body.messages) ? body.messages : [];
  msgs = msgs
    .slice(-12)
    .filter((m) => m && (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") {
    return json({ error: "mensagem" }, 400);
  }

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 1024, system, messages: msgs })
    });
    const data = await r.json().catch(() => null);
    if (!r.ok || !data) return json({ error: "api" }, 502);
    const reply = (data.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();
    if (!reply) return json({ error: "vazio" }, 502);
    return json({ reply });
  } catch {
    return json({ error: "rede" }, 502);
  }
};

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json" }
  });
}
