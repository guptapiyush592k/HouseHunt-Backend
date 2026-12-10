
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Property } from './property.entity.js';
import { User } from '../user/user.entity.js';

import { CreatePropertyDto } from './dto/create-property.dto.js';
import { PropertyQueryDto } from './dto/property-query.dto.js';

@Injectable()
export class PropertyRepository {
  constructor(
    @InjectRepository(Property)
    private readonly repository: Repository<Property>,
  ) {}

  // Find property by ID
  async findById(id: string): Promise<Property | null> {
    return this.repository.findOneBy({ id });
  }

  // Find property along with its owner
  async findByIdWithOwner(id: string): Promise<Property | null> {
    return this.repository.findOne({
      where: { id },
      relations: { owner: true },
    });
  }

  // Find properties with filters, sorting and pagination
  async findAll(query: PropertyQueryDto) {
    const {
      city,
      locality,
      bedrooms,
      minRent,
      maxRent,
      type,
      sortBy,
      order,
      page = 1,
      limit = 10,
    } = query;

    const queryBuilder = this.repository.createQueryBuilder('property');

    if (city) {
      queryBuilder.andWhere(
        'LOWER(property.city) = LOWER(:city)',
        { city },
      );
    }

    if (locality) {
      queryBuilder.andWhere(
        'LOWER(property.locality) LIKE LOWER(:locality)',
        { locality: `%${locality}%` },
      );
    }

    if (bedrooms !== undefined) {
      queryBuilder.andWhere(
        'property.bedrooms = :bedrooms',
        { bedrooms },
      );
    }

    if (minRent !== undefined) {
      queryBuilder.andWhere(
        'property.rent >= :minRent',
        { minRent },
      );
    }

    if (maxRent !== undefined) {
      queryBuilder.andWhere(
        'property.rent <= :maxRent',
        { maxRent },
      );
    }

    if (type) {
      queryBuilder.andWhere(
        'LOWER(property.type) = LOWER(:type)',
        { type },
      );
    }

    if (sortBy === 'rent') {
      const sortOrder =
        order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

      queryBuilder.orderBy('property.rent', sortOrder);
    }

    const currentPage = Number(page);
    const pageSize = Number(limit);
    const skip = (currentPage - 1) * pageSize;

    queryBuilder.skip(skip).take(pageSize);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      page: currentPage,
      limit: pageSize,
      total,
    };
  }

  // Create and save a property
  async createProperty(data: CreatePropertyDto, userId: string) {
    const property = this.repository.create({
      ...data,
      owner: { id: userId } as User,
    });

    return this.repository.save(property);
  }

  // Save an existing property
  async save(property: Property): Promise<Property> {
    return this.repository.save(property);
  }

  // Delete property by ID
  async deleteById(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
