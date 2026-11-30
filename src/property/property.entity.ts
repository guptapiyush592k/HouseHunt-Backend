import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    RelationId,
  } from 'typeorm';
  
  import { User } from '../user/user.entity.js';
  
  @Entity('properties')
  export class Property {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Column()
    name: string;
  
    @Column()
    type: string;
  
    @Column()
    bedrooms: number;
  
    @Column()
    city: string;
  
    @Column()
    locality: string;
  
    @Column({ default: true })
    available: boolean;
  
    @Column()
    rent: number;
  
    @ManyToOne(() => User)
    @JoinColumn({ name: 'ownerId' })
    owner: User;
  
    @RelationId((property: Property) => property.owner)
    ownerId: string;
  }