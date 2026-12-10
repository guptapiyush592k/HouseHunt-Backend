
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PropertyRepository } from './property.repository.js';
import { PropertyController } from './propert.controller.js';
import { PropertyService } from './property.service.js';
import { Property } from './property.entity.js';

import { LoggerMiddleware } from '../common/middleware/logger.middleware.js';
import { AuthModule } from '../auth/auth.module.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([Property]),
        AuthModule,
    ],
    controllers: [PropertyController],
    providers: [PropertyService, PropertyRepository, JwtAuthGuard],
})
export class PropertyModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer
            .apply(LoggerMiddleware)
            .forRoutes(PropertyController);
    }
}
