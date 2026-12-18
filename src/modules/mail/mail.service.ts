import { BadRequestException, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import SMTPTransport from 'nodemailer/lib/smtp-transport';
import { OrderDTO } from '../order/dto/order/order.dto';
import { UserService } from '../user/user.service';
import sanitizeHtml from 'sanitize-html';

const REQUIRED_MAIL_CONFIG = ['MAIL_FROM', 'MAIL_TO'] as const;

// Called in main.ts before the app starts: without these addresses every order mail would fail.
export function assertMailConfig(): void {
  const missing = REQUIRED_MAIL_CONFIG.filter(name => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Mail-Konfiguration unvollständig, nicht gesetzt: ${missing.join(', ')}`);
  }
}

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter<SMTPTransport.SentMessageInfo>;

  constructor(private readonly userService: UserService) {
    this.logger.log('MailService instance created');
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  async onModuleInit(): Promise<void> {
    try {
      await this.transporter.verify();
      this.logger.log('SMTP-Verbindung erfolgreich verifiziert');
    } catch (err) {
      this.logger.error('SMTP-Verbindung fehlgeschlagen', err instanceof Error ? err.stack : err);
    }
  }

  async sendMail(options: {
    subject: string;
    template: string;
    context: Record<string, string>;
    text?: string;
    replyTo?: string;
  }): Promise<SMTPTransport.SentMessageInfo> {
    // No fallback sender: SES only accepts verified addresses, so a made-up default would always be rejected.
    const from = process.env.MAIL_FROM;
    const to = process.env.MAIL_TO;
    if (!from || !to) {
      throw new Error('Mail kann nicht gesendet werden: MAIL_FROM und MAIL_TO müssen gesetzt sein');
    }

    this.logger.debug('sendMail called', to);
    try {
      const info = await this.transporter.sendMail({
        // Always send from our own (SES-verified) address; the customer goes into Reply-To.
        from,
        replyTo: options.replyTo,
        to,
        subject: options.subject,
        template: options.template,
        context: options.context,
        text: options.text,
      } as SMTPTransport.Options & {
        template: string;
        context: Record<string, string>;
      });

      this.logger.log(`Mail gesendet: ${info.messageId}`);
      return info;
    } catch (err) {
      this.logger.error(`Mail-Versand fehlgeschlagen an ${options.subject}`, err instanceof Error ? err.stack : err);
      throw err;
    }
  }

  // Order-Mail mit einfachen Action-Links
  async sendOrderActionEmail(order: OrderDTO): Promise<void> {
    const user = await this.userService.findById(order.userId);
    if (!user) {
      throw new BadRequestException(`User not found: ${order.userId}`);
    }
    const productSummary = order.items.map(item => `${item.name} × ${item.quantity}`).join(', ');
    const filterProductVariants = order.items.flatMap(item => item.productVariants ?? []);
    const productVariantSummary = filterProductVariants.map(variant => `${variant.category}: ${variant.name}`).join(', ');

    // [
    //   [
    //     {"category":"Size","name":"14-inch"},
    //     {"category":"Color","name":"Charcoal"}
    //   ]
    // ]

    await this.sendMail({
      replyTo: sanitizeHtml(user.email),
      subject: sanitizeHtml(`Bestellung von ${user.name}`),
      template: 'merchMail',
      context: {
        userName: sanitizeHtml(user.name),
        userEmail: sanitizeHtml(user.email),
        productSummary,
        productVariantSummary,
      },
      text: sanitizeHtml(`Bestellung #${order.id} von ${user.name} (${user.email}) (${productSummary}, ${productVariantSummary}),
    `),
    });
  }
}
