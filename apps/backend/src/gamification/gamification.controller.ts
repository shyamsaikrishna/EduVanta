import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { GamificationService } from './gamification.service';
import { AwardXpDto } from './dto/award-xp.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('gamification')
@Controller('gamification')
@ApiBearerAuth()
export class GamificationController {
  constructor(private readonly gamificationService: GamificationService) {}

  @Post('xp')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Award XP to a user' })
  @ApiResponse({ status: 200, description: 'XP awarded successfully' })
  awardXp(@Body() awardXpDto: AwardXpDto) {
    return this.gamificationService.awardXp(
      awardXpDto.userId,
      awardXpDto.amount,
      awardXpDto.reason,
    );
  }

  @Get('leaderboard')
  @ApiOperation({ summary: 'Get the XP leaderboard' })
  @ApiResponse({ status: 200, description: 'Return the leaderboard' })
  getLeaderboard(@Query('limit') limit: string) {
    return this.gamificationService.getLeaderboard(limit ? parseInt(limit) : 10);
  }

  @Get('rank/:userId')
  @ApiOperation({ summary: 'Get a user\'s rank' })
  @ApiResponse({ status: 200, description: 'Return the user\'s rank' })
  getUserRank(@Param('userId') userId: string) {
    return this.gamificationService.getUserRank(userId);
  }

  @Get('badges/:userId')
  @ApiOperation({ summary: 'Get a user\'s badges' })
  @ApiResponse({ status: 200, description: 'Return the user\'s badges' })
  getBadges(@Param('userId') userId: string) {
    return this.gamificationService.getBadges(userId);
  }

  @Post('rebuild-leaderboard')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Rebuild the leaderboard from database (Admin only)' })
  @ApiResponse({ status: 200, description: 'Leaderboard rebuilt successfully' })
  rebuildLeaderboard() {
    return this.gamificationService.rebuildLeaderboard();
  }
}