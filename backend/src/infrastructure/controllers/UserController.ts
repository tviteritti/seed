import { FastifyInstance } from 'fastify';
import { CreateUserUseCase } from '@application/usecases/CreateUserUseCase';
import { PostgresUserRepository } from '@infrastructure/repositories/PostgresUserRepository';
import { CreateUserSchema } from '@domain/validation/UserSchemas';

export async function userRoutes(fastify: FastifyInstance) {
  const userRepository = new PostgresUserRepository();
  const createUserUseCase = new CreateUserUseCase(userRepository);

  fastify.post('/users', {
    schema: {
      body: CreateUserSchema,
    },
  }, async (request, reply) => {
    try {
      const user = await createUserUseCase.execute(request.body as any);
      return reply.status(201).send(user);
    } catch (error) {
      if (error instanceof Error) {
        return reply.status(400).send({ error: error.message });
      }
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
}