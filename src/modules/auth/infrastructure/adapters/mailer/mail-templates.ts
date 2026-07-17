import type { MailTemplate } from "../../../domain/ports";

export interface RenderedMail {
  subject: string;
  html: string;
  text: string;
}

const layout = (titulo: string, corpo: string, cta?: { label: string; url: string }) => `<!doctype html>
<html lang="pt-BR">
  <body style="margin:0;background:#f6f6f4;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#1c1917">
    <div style="max-width:520px;margin:0 auto;padding:32px 20px">
      <div style="font-weight:700;font-size:18px;margin-bottom:24px">
        <span style="display:inline-block;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;border-radius:8px;padding:4px 10px">⚡ Pace Flow</span>
      </div>
      <div style="background:#fff;border:1px solid #e7e5e4;border-radius:12px;padding:28px">
        <h1 style="font-size:20px;margin:0 0 12px">${titulo}</h1>
        <div style="font-size:14px;line-height:1.6;color:#44403c">${corpo}</div>
        ${
          cta
            ? `<a href="${cta.url}" style="display:inline-block;margin-top:20px;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;text-decoration:none;font-weight:600;font-size:14px;border-radius:8px;padding:10px 20px">${cta.label}</a>`
            : ""
        }
      </div>
      <p style="font-size:11px;color:#a8a29e;text-align:center;margin-top:20px">
        Você recebeu este e-mail porque sua conta está registrada no Pace Flow.
      </p>
    </div>
  </body>
</html>`;

/** Renderização dos templates de e-mail — puro, testável, sem transporte. */
export function renderMail(template: MailTemplate): RenderedMail {
  switch (template.kind) {
    case "welcome": {
      const { nome, empresaNome, appUrl } = template.params;
      return {
        subject: `Bem-vindo ao Pace Flow, ${nome}!`,
        html: layout(
          `Sua empresa está pronta 🎉`,
          `<p>Olá, <strong>${nome}</strong>!</p>
           <p>A conta da <strong>${empresaNome}</strong> foi criada com 14 dias de teste do plano Pro.</p>
           <p>Próximos passos: cadastre seus clientes, convide a equipe e comece a registrar horas.</p>`,
          { label: "Acessar o Pace Flow", url: appUrl },
        ),
        text: `Olá, ${nome}! A conta da ${empresaNome} foi criada no Pace Flow com 14 dias de teste do plano Pro. Acesse: ${appUrl}`,
      };
    }
    case "invite": {
      const { nome, empresaNome, conviteUrl, expiraEmDias } = template.params;
      return {
        subject: `${empresaNome} convidou você para o Pace Flow`,
        html: layout(
          `Você foi convidado!`,
          `<p>Olá, <strong>${nome}</strong>!</p>
           <p>A empresa <strong>${empresaNome}</strong> convidou você para colaborar no Pace Flow —
           gestão de clientes, projetos e horas em um só lugar.</p>
           <p>O convite expira em <strong>${expiraEmDias} dias</strong>.</p>`,
          { label: "Aceitar convite", url: conviteUrl },
        ),
        text: `Olá, ${nome}! A empresa ${empresaNome} convidou você para o Pace Flow. Aceite em: ${conviteUrl} (expira em ${expiraEmDias} dias)`,
      };
    }
  }
}
