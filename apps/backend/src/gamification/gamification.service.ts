import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Redis } from 'ioredis';
import { getBackendEnv } from '@eduvanta/config';

const env = getBackendEnv();

@Injectable()
export class GamificationService {
  private redis: Redis;

  constructor(private prisma: PrismaService) {
    this.redis = new Redis(env.REDIS_URL);
  }

  async awardXp(userId: string, amount: number, reason: string) {
    // Update user XP in database
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { xp: { increment: amount } },
      select: { id: true, xp: true, firstName: true, lastName: true },
    });

    // Update leaderboard in Redis
    await this.redis.zadd('leaderboard', user.xp, userId);

    // Check if any badges should be awarded
    await this.checkAndAwardBadges(userId, user.xp);

    return {
      userId,
      xp: user.xp,
      xpAwarded: amount,
      reason,
    };
  }

  async getLeaderboard(limit = 10) {
    // Get top users from Redis sorted set
    const leaderboardIds = await this.redis.zrevrange('leaderboard', 0, limit - 1, 'WITHSCORES');
    
    // Format the results
    const leaderboard = [];
    for (let i = 0; i < leaderboardIds.length; i += 2) {
      const userId = leaderboardIds[i];
      const score = parseInt(leaderboardIds[i + 1]);
      
      // Get user details from database
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, firstName: true, lastName: true, profileImage: true },
      });
      
      if (user) {
        leaderboard.push({
          userId: user.id,
          name: `${user.firstName} ${user.lastName}`,
          profileImage: user.profileImage,
          xp: score,
          rank: i / 2 + 1,
        });
      }
    }
    
    return leaderboard;
  }

  async getUserRank(userId: string) {
    // Get user's rank from Redis sorted set
    const rank = await this.redis.zrevrank('leaderboard', userId);
    const score = await this.redis.zscore('leaderboard', userId);
    
    if (rank === null || score === null) {
      return null;
    }
    
    return {
      userId,
      rank: rank + 1, // Redis ranks are 0-indexed
      xp: parseInt(score),
    };
  }

  async getBadges(userId: string) {
    return this.prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
      orderBy: { earnedAt: 'desc' },
    });
  }

  private async checkAndAwardBadges(userId: string, currentXp: number) {
    // Get all badges that the user doesn't have yet
    const availableBadges = await this.prisma.badge.findMany({
      where: {
        userBadges: {
          none: {
            userId,
          },
        },
      },
    });
    
    const awardedBadges = [];
    
    for (const badge of availableBadges) {
      const criteria = badge.criteria as any;
      
      // Check XP-based badges
      if (criteria.type === 'xp' && currentXp >= criteria.threshold) {
        await this.prisma.userBadge.create({
          data: {
            userId,
            badgeId: badge.id,
          },
        });
        
        awardedBadges.push(badge);
      }
      
      // Other badge criteria can be added here
    }
    
    return awardedBadges;
  }

  async rebuildLeaderboard() {
    // Clear existing leaderboard
    await this.redis.del('leaderboard');
    
    // Get all users with their XP
    const users = await this.prisma.user.findMany({
      select: { id: true, xp: true },
    });
    
    // Add all users to the leaderboard
    if (users.length > 0) {
      const leaderboardEntries = users.flatMap(user => [user.xp, user.id]);
      await this.redis.zadd('leaderboard', ...leaderboardEntries);
    }
    
    return { success: true, usersAdded: users.length };
  }
}