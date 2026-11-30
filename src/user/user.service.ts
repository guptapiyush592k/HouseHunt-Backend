import {
    Injectable,
    ConflictException,
    NotFoundException,
  } from '@nestjs/common';
  
  import { InjectRepository } from '@nestjs/typeorm';
  import { Repository } from 'typeorm';
  import * as bcrypt from 'bcrypt';
  
  import { User } from './user.entity.js';
  import { CreateUserDto } from './dto/create-user.dto.js';
  
  @Injectable()
  export class UserService {
    constructor(
      @InjectRepository(User)
      private readonly userRepository: Repository<User>,
    ) {}
  
    async createUser(data: CreateUserDto) {
      const existingUser = await this.userRepository.findOneBy({
        email: data.email,
      });
  
      if (existingUser) {
        throw new ConflictException('Email already registered');
      }
  
      const passwordHash = await bcrypt.hash(data.password, 12);
  
      const user = this.userRepository.create({
        name: data.name,
        email: data.email,
        passwordHash,
      });
  
      const savedUser = await this.userRepository.save(user);
  
      return {
        id: savedUser.id,
        name: savedUser.name,
        email: savedUser.email,
      };
    }
  
    async getUser(id: string) {
      const user = await this.userRepository.findOneBy({ id });
  
      if (!user) {
        throw new NotFoundException('User not found');
      }
  
      return {
        id: user.id,
        name: user.name,
        email: user.email,
      };
    }

    async findByEmailForAuth(email: string) {
      return this.userRepository
        .createQueryBuilder('user')
        .addSelect('user.passwordHash')
        .where('user.email = :email', { email })
        .getOne();
    }
  }