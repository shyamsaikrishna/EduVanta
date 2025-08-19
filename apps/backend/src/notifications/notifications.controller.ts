import { Controller, Post, Body, Delete, Param, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { SendEmailDto } from './dto/send-email.dto';
import { SendPushDto } from './dto/send-push.dto';
import { RegisterFcmTokenDto } from './dto/register-fcm-token.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('notifications')
@Controller('notifications')
@ApiBearerAuth()
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('email')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Send an email' })
  @ApiResponse({ status: 200, description: 'Email sent successfully' })
  sendEmail(@Body() sendEmailDto: SendEmailDto) {
    return this.notificationsService.sendEmail(
      sendEmailDto.to,
      sendEmailDto.subject,
      sendEmailDto.html,
    );
  }

  @Post('push')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Send a push notification' })
  @ApiResponse({ status: 200, description: 'Push notification sent successfully' })
  sendPush(@Body() sendPushDto: SendPushDto) {
    return this.notificationsService.sendPushNotification(
      sendPushDto.userId,
      sendPushDto.title,
      sendPushDto.body,
      sendPushDto.data,
    );
  }

  @Post('fcm-token')
  @ApiOperation({ summary: 'Register an FCM token for push notifications' })
  @ApiResponse({ status: 201, description: 'FCM token registered successfully' })
  registerFcmToken(@Body() registerFcmTokenDto: RegisterFcmTokenDto, @Req() req) {
    return this.notificationsService.registerFcmToken(
      req.user.sub,
      registerFcmTokenDto.token,
      registerFcmTokenDto.device,
    );
  }

  @Delete('fcm-token/:token')
  @ApiOperation({ summary: 'Unregister an FCM token' })
  @ApiResponse({ status: 200, description: 'FCM token unregistered successfully' })
  unregisterFcmToken(@Param('token') token: string) {
    return this.notificationsService.unregisterFcmToken(token);
  }
}