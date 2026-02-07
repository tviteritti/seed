import { CreateUserUseCase } from './CreateUserUseCase';
import { User } from '@domain/entities/User';
import { UserRepository } from '@domain/repositories/UserRepository';

describe('CreateUserUseCase', () => {
  let createUserUseCase: CreateUserUseCase;
  let mockUserRepository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    mockUserRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as any;

    createUserUseCase = new CreateUserUseCase(mockUserRepository);
  });

  it('should create a user successfully', async () => {
    // Arrange
    const userData = {
      email: 'test@example.com',
      name: 'Test User',
    };

    const expectedUser: User = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      email: userData.email,
      name: userData.name,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockUserRepository.findByEmail.mockResolvedValue(null);
    mockUserRepository.create.mockResolvedValue(expectedUser);

    // Act
    const result = await createUserUseCase.execute(userData);

    // Assert
    expect(result).toEqual(expectedUser);
    expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(userData.email);
    expect(mockUserRepository.create).toHaveBeenCalledWith(userData);
  });

  it('should throw error when user with email already exists', async () => {
    // Arrange
    const userData = {
      email: 'test@example.com',
      name: 'Test User',
    };

    const existingUser: User = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      email: userData.email,
      name: 'Existing User',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockUserRepository.findByEmail.mockResolvedValue(existingUser);

    // Act & Assert
    await expect(createUserUseCase.execute(userData)).rejects.toThrow(
      'User with this email already exists'
    );
    expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(userData.email);
    expect(mockUserRepository.create).not.toHaveBeenCalled();
  });

  it('should throw error when email is invalid', async () => {
    // Arrange
    const userData = {
      email: 'invalid-email',
      name: 'Test User',
    };

    // Act & Assert
    await expect(createUserUseCase.execute(userData)).rejects.toThrow(
      'Invalid email format'
    );
  });

  it('should throw error when name is too short', async () => {
    // Arrange
    const userData = {
      email: 'test@example.com',
      name: 'T',
    };

    // Act & Assert
    await expect(createUserUseCase.execute(userData)).rejects.toThrow(
      'Name must be at least 2 characters'
    );
  });
});