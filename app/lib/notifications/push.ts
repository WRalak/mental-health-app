// src/lib/notifications/push.ts
import webpush from 'web-push';
import { prisma } from '../../lib/db/client';

// Configure web-push
webpush.setVapidDetails(
  'mailto:noreply@mentalhealth.app',
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
);

interface PushSubscription {
  endpoint: string;
  keys: {
    auth: string;
    p256dh: string;
  };
}

export class NotificationService {
  static async sendNotification(userId: string, notification: {
    title: string;
    body: string;
    icon?: string;
    data?: any;
  }) {
    try {
      // Save to database
      await prisma.notification.create({
        data: {
          userId,
          type: 'push',
          title: notification.title,
          message: notification.body,
          data: notification.data,
        }
      });

      // Get user's push subscriptions
      const subscriptions = await prisma.pushSubscription.findMany({
        where: { userId }
      });

      // Send push notifications
      const promises = subscriptions.map(sub => {
        const subscription: PushSubscription = {
          endpoint: sub.endpoint,
          keys: {
            auth: sub.auth,
            p256dh: sub.p256dh,
          }
        };

        return webpush.sendNotification(subscription, JSON.stringify({
          title: notification.title,
          body: notification.body,
          icon: notification.icon || '/icon.png',
          data: notification.data,
          badge: '/badge.png',
        })).catch(err => {
          // Remove invalid subscriptions
          if (err.statusCode === 410) {
            return prisma.pushSubscription.delete({
              where: { id: sub.id }
            });
          }
        });
      });

      await Promise.allSettled(promises);
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  static async sendReminders() {
    const users = await prisma.user.findMany({
      where: {
        preferences: {
          notifications: true
        }
      },
      include: {
        moodEntries: {
          take: 1,
          orderBy: { timestamp: 'desc' }
        },
        journalEntries: {
          take: 1,
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    for (const user of users) {
      const lastMood = user.moodEntries[0];
      const lastJournal = user.journalEntries[0];
      const now = new Date();

      // Morning check-in reminder
      if (!lastMood || lastMood.timestamp.getDate() !== now.getDate()) {
        await this.sendNotification(user.id, {
          title: 'Morning Check-in',
          body: 'How are you feeling today? Take a moment to check in with yourself.',
          data: { type: 'mood_reminder' }
        });
      }

      // Evening journal reminder
      if (!lastJournal || lastJournal.createdAt.getDate() !== now.getDate()) {
        await this.sendNotification(user.id, {
          title: 'Evening Reflection',
          body: 'Take a few minutes to journal about your day.',
          data: { type: 'journal_reminder' }
        });
      }

      // Meditation reminder
      await this.sendNotification(user.id, {
        title: 'Mindfulness Moment',
        body: 'Take a 5-minute break to breathe and reset.',
        data: { type: 'meditation_reminder' }
      });
    }
  }
}