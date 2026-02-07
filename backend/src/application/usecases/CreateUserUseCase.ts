import { UserRepository } from '@domain/repositories/UserRepository';
import { CreateUserInput, CreateUserSchema } from '@domain/validation/UserSchemas';
import { User } from '@domain/entities/User';

export class CreateUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(userData: CreateUserInput): Promise<User> {
    const validation = CreateUserSchema.safeParse(userData);
    
    if (!validation.success) {
      const errorMessages = validation.error.errors.map(err => err.message).join(', ');
      throw new Error(errorMessages);
    }

    const existingUser = await this.userRepository.findByEmail(userData.email);
    
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    return this.userRepository.create(userData);
  }
}