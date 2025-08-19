import { Injectable } from '@nestjs/common';
import * as SendGrid from '@sendgrid/mail';
import * as admin from 'firebase-admin';
import { PrismaService } from '../prisma/prisma.service';
import { getBackendEnv } from '@eduvanta/config';

const env = getBackendEnv();

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {
    // Initialize SendGrid
    SendGrid.setApiKey(env.SENDGRID_API_KEY);

    // Initialize Firebase Admin SDK if not already initialized
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: env.FCM_PROJECT_ID,
          clientEmail: process.env.FCM_CLIENT_EMAIL,
          privateKey: process.env.FCM_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      });
    }
  }

  async sendEmail(to: string, subject: string, html: string) {
    const msg = {
      to,
      from: env.EMAIL_FROM,
      subject,
      html,
    };

    try {
      await SendGrid.send(msg);
      return { success: true, message: 'Email sent successfully' };
    } catch (error) {
      console.error('Error sending email:', error);
      return { success: false, message: 'Failed to send email', error };
    }
  }

  async sendPushNotification(userId: string, title: string, body: string, data: any = {}) {
    // Get user's FCM tokens
    const fcmTokens = await this.prisma.fcmToken.findMany({
      where: { userId },
      select: { token: true },
    });

    if (!fcmTokens.length) {
      return { success: false, message: 'No FCM tokens found for user' };
    }

    const tokens = fcmTokens.map((t) => t.token);

    try {
      const message = {
        notification: {
          title,
          body,
        },
        data,
        tokens,
      };

      const response = await admin.messaging().sendMulticast(message);
      
      // Clean up invalid tokens
      if (response.failureCount > 0) {
        const invalidTokens = [];
        response.responses.forEach((resp, idx) => {
          if (!resp.success) {
            invalidTokens.push(tokens[idx]);
          }
        });

        if (invalidTokens.length > 0) {
          await this.prisma.fcmToken.deleteMany({
            where: {
              token: { in: invalidTokens },
            },
          });
        }
      }

      return {
        success: true,
        message: 'Push notification sent',
        successCount: response.successCount,
        failureCount: response.failureCount,
      };
    } catch (error) {
      console.error('Error sending push notification:', error);
      return { success: false, message: 'Failed to send push notification', error };
    }
  }

  async registerFcmToken(userId: string, token: string, device?: string) {
    // Check if token already exists
    const existingToken = await this.prisma.fcmToken.findUnique({
      where: { token },
    });

    if (existingToken) {
      // Update the token if it belongs to a different user
      if (existingToken.userId !== userId) {
        return this.prisma.fcmToken.update({
          where: { id: existingToken.id },
          data: { userId, device },
        });
      }
      return existingToken;
    }

    // Create new token
    return this.prisma.fcmToken.create({
      data: {
        userId,
        token,
        device,
      },
    });
  }

  async unregisterFcmToken(token: string) {
    return this.prisma.fcmToken.delete({
      where: { token },
    });
  }
}