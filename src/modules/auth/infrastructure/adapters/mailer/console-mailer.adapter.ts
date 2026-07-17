import { Injectable, Logger } from "@nestjs/common";
import type { MailerPort, MailTemplate } from "../../../domain/ports";
import { renderMail } from "./mail-templates";

/**
 * Transporte de e-mail para desenvolvimento: renderiza o template e loga.
 * Em produção, troque por um adapter SMTP/Resend/SES implementando MailerPort —
 * os templates (mail-templates.ts) são reaproveitados como estão.
 */
@Injectable()
export class ConsoleMailerAdapter implements MailerPort {
  private readonly logger = new Logger("Mailer");

  async send(to: string, template: MailTemplate): Promise<void> {
    const mail = renderMail(template);
    this.logger.log(`[${template.kind}] para ${to} — "${mail.subject}"`);
    this.logger.debug(mail.text);
  }
}
