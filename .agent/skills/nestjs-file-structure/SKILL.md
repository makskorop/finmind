---
name: nestjs-file-structure
description: Enforces NestJS backend file and folder structure conventions in the monorepo.
globs: apps/api/**/*.ts
alwaysApply: false
---

# NestJS Backend — File & Folder Structure

All NestJS source lives under `apps/api/src/`. Follow this structure exactly.

## Top-Level Directory Layout

```
apps/api/src/
├── main.ts                    # Bootstrap: NestFactory, global pipes/filters/interceptors
├── app.module.ts              # Root module — imports all feature modules
│
├── modules/                   # Feature modules (one folder per domain)
│   └── [module-name]/
│       ├── [module-name].module.ts
│       ├── [module-name].controller.ts
│       ├── [module-name].service.ts
│       ├── [module-name].repository.ts   # (optional, if not using TypeORM repo directly)
│       ├── dto/
│       │   ├── create-[entity].dto.ts
│       │   └── update-[entity].dto.ts
│       ├── entities/
│       │   └── [entity].entity.ts
│       └── [module-name].service.spec.ts
│
├── common/                    # Shared cross-cutting concerns (no domain logic)
│   ├── decorators/
│   ├── filters/               # Exception filters
│   ├── guards/                # Auth/role guards
│   ├── interceptors/
│   ├── pipes/
│   └── middleware/
│
├── config/                    # Typed config via @nestjs/config
│   ├── app.config.ts
│   ├── database.config.ts
│   └── config.validation.ts   # Joi/Zod schema for env vars
│
└── database/                  # DB setup, migrations, seeds
    ├── database.module.ts
    └── migrations/
```

## Module Folder Rules

Each feature module is **fully self-contained**: its module, controller, service, DTOs, and entities stay together.
Modules expose services to other modules only via `exports: [XyzService]` — never import internals directly.

```
modules/
├── users/
│   ├── users.module.ts
│   ├── users.controller.ts
│   ├── users.service.ts
│   ├── dto/
│   │   ├── create-user.dto.ts
│   │   └── update-user.dto.ts
│   ├── entities/
│   │   └── user.entity.ts
│   └── users.service.spec.ts
│
├── auth/
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── strategies/
│   │   ├── jwt.strategy.ts
│   │   └── local.strategy.ts
│   └── dto/
│       └── login.dto.ts
```

## File Naming Conventions

All files use **kebab-case**. See `file-naming.md`. Class names inside use **PascalCase** per NestJS convention. See `naming-conventions.md`.

| Artifact | Convention | Example |
|---|---|---|
| Module | `[name].module.ts` | `users.module.ts` |
| Controller | `[name].controller.ts` | `users.controller.ts` |
| Service | `[name].service.ts` | `users.service.ts` |
| Repository | `[name].repository.ts` | `users.repository.ts` |
| Entity | `[entity].entity.ts` | `user.entity.ts` |
| DTO | `[action]-[entity].dto.ts` | `create-user.dto.ts` |
| Guard | `[name].guard.ts` | `jwt-auth.guard.ts` |
| Decorator | `[name].decorator.ts` | `current-user.decorator.ts` |
| Filter | `[name].filter.ts` | `http-exception.filter.ts` |
| Interceptor | `[name].interceptor.ts` | `logging.interceptor.ts` |
| Pipe | `[name].pipe.ts` | `parse-uuid.pipe.ts` |
| Spec (unit) | `[name].service.spec.ts` | `users.service.spec.ts` |
| Spec (e2e) | `[name].e2e-spec.ts` | `users.e2e-spec.ts` |

## Module File Conventions

```ts
// users.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],   // ✅ Only export what other modules need
})
export class UsersModule {}
```

## Controller File Conventions

Controllers handle HTTP only — no business logic, no DB calls.

```ts
// users.controller.ts
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<User> {
    return this.usersService.findOneOrThrow(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateUserDto): Promise<User> {
    return this.usersService.create(dto);
  }
}
```

## Service File Conventions

Services contain all business logic. Keep them framework-agnostic where possible.

```ts
// users.service.ts
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.usersRepo.find();
  }

  async findOneOrThrow(id: string): Promise<User> {
    const user = await this.usersRepo.findOneBy({ id });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async create(dto: CreateUserDto): Promise<User> {
    const user = this.usersRepo.create(dto);
    return this.usersRepo.save(user);
  }
}
```

## DTO File Conventions

Always use `class-validator` + `class-transformer`. DTOs are **classes**, not interfaces.

```ts
// dto/create-user.dto.ts
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(2)
  name: string;
}
```

## Entity File Conventions

```ts
// entities/user.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @CreateDateColumn()
  createdAt: Date;
}
```

## Config File Conventions

Use `@nestjs/config` with typed config factories — never access `process.env` directly in services.

```ts
// config/database.config.ts
import { registerAs } from '@nestjs/config';

export const databaseConfig = registerAs('database', () => ({
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  name: process.env.DB_NAME ?? 'app',
}));
```

## Common Module Cross-Cutting Rules

- Guards, filters, interceptors, and pipes that are **truly global** go in `common/` and are registered in `main.ts` or `AppModule`.
- Guards etc. that are **module-specific** stay inside that module's folder.
- Never import from `modules/[other-module]` directly — consume only what the other module exports via its module class.
