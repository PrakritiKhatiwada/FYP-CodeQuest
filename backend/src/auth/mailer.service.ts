import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailerService {
  private transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  async sendPasswordResetEmail(to: string, resetLink: string) {
    await this.transporter.sendMail({
      from: `"CodeQuest" <${process.env.GMAIL_USER}>`,
      to,
      subject: 'Reset your CodeQuest password',
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
          <h2 style="color: #58cc02;">Reset your password</h2>
          <p>We received a request to reset your CodeQuest password. Click the button below to choose a new one. This link expires in 1 hour.</p>
          <a href="${resetLink}" style="display: inline-block; background: #58cc02; color: white; padding: 12px 24px; border-radius: 12px; text-decoration: none; font-weight: bold; margin: 16px 0;">
            Reset Password
          </a>
          <p style="color: #777; font-size: 13px;">If you didn't request this, you can safely ignore this email.</p>
        </div>
      `,
    });
  }
}
