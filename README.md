# User CRUD Seed Project

🚀 **Proyecto Seed para practicar TDD, Docker y CI/CD** con arquitectura limpia y mejores prácticas de desarrollo.

## 📋 Resumen

Este proyecto es una aplicación completa de CRUD (Create, Read, Update, Delete) de usuarios diseñada como un proyecto educativo para aprender y practicar:

- **Test Driven Development (TDD)**
- **Clean Architecture**
- **Atomic Design**
- **Docker & Docker Compose**
- **CI/CD con GitHub Actions**
- **TypeScript en todo el stack**

---

## 🏗️ Arquitectura

### Backend (Node.js + Express + TypeScript)
```
backend/src/
├── domain/           # Entidades y reglas de negocio
│   ├── entities/         # User entity
│   ├── repositories/     # Interfaces de repositorios
│   └── validation/      # Esquemas de validación
├── application/      # Casos de uso y lógica de aplicación
│   └── usecases/        # CreateUserUseCase, etc.
└── infrastructure/    # Implementaciones concretas
    ├── controllers/      # Rutas de Express
    └── repositories/    # Implementación de repositorios
```

### Frontend (React + Vite + TypeScript + Tailwind)
```
frontend/src/
├── components/
│   ├── atoms/           # Button, Input (Atomic Design)
│   ├── molecules/       # UserForm
│   └── organisms/       # UserList, UserCard
├── pages/              # Páginas de la aplicación
├── hooks/              # Custom hooks
├── utils/              # Utilidades
└── types/              # Tipos de TypeScript
```

---

## 🧪 TDD Implementation

### Backend - Ejemplo TDD para "Crear Usuario"

1. **Primero el Test** (`CreateUserUseCase.test.ts`):
```typescript
it('should create a user successfully', async () => {
  const userData = { email: 'test@example.com', name: 'Test User' };
  const expectedUser = { id: '123', ...userData, createdAt: new Date(), updatedAt: new Date() };
  
  mockUserRepository.findByEmail.mockResolvedValue(null);
  mockUserRepository.create.mockResolvedValue(expectedUser);

  const result = await createUserUseCase.execute(userData);

  expect(result).toEqual(expectedUser);
  expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(userData.email);
  expect(mockUserRepository.create).toHaveBeenCalledWith(userData);
});
```

2. **Luego la Implementación** (`CreateUserUseCase.ts`):
```typescript
export class CreateUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(userData: CreateUserInput): Promise<User> {
    const validation = CreateUserSchema.safeParse(userData);
    if (!validation.success) {
      throw new Error(validation.error.errors.map(err => err.message).join(', '));
    }

    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    return this.userRepository.create(userData);
  }
}
```

### Frontend - Ejemplo TDD para UserForm

1. **Primero el Test** (`UserForm.test.tsx`):
```typescript
it('submits form with valid data', async () => {
  const user = userEvent.setup();
  render(<UserForm onSubmit={mockOnSubmit} />);

  await user.type(screen.getByLabelText(/name/i), 'John Doe');
  await user.type(screen.getByLabelText(/email/i), 'john@example.com');
  await user.click(screen.getByRole('button'));

  await waitFor(() => {
    expect(mockOnSubmit).toHaveBeenCalledWith({
      name: 'John Doe',
      email: 'john@example.com',
    });
  });
});
```

2. **Luego la Implementación** (`UserForm.tsx`):
```typescript
export const UserForm: React.FC<UserFormProps> = ({ onSubmit }) => {
  const { register, handleSubmit, formState: { errors } } = useForm<CreateUserRequest>();

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input label="Name" {...register('name', { required: true, minLength: 2 })} />
      <Input label="Email" type="email" {...register('email', { required: true, pattern: /^\S+@\S+$/i })} />
      <Button type="submit">Submit</Button>
    </form>
  );
};
```

---

## 🐳 Docker & Docker Compose

### Multi-stage Dockerfiles

#### Backend Dockerfile
```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

# Production stage
FROM node:20-alpine AS production
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

#### Frontend Dockerfile
```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage con nginx
FROM nginx:alpine AS production
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose

Orquesta todos los servicios:
- **PostgreSQL**: Base de datos persistente
- **Backend**: API REST en Node.js
- **Frontend**: Aplicación React servida con nginx
- **Redis**: Caching (opcional)

```bash
# Iniciar todos los servicios
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener servicios
docker-compose down
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions (`.github/workflows/ci.yml`)

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm test
      
  frontend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm test
      
  build-and-push:
    needs: [backend-tests, frontend-tests]
    runs-on: ubuntu-latest
    steps:
      - uses: docker/build-push-action@v5
```

**Features del Pipeline:**
- ✅ Tests automáticos en backend y frontend
- ✅ Linting y type checking
- ✅ Build de Docker images
- ✅ Security scanning con Trivy
- ✅ Deploy automático a staging/producción
- ✅ Coverage reports con Codecov

---

## 🚀 Quick Start

### Prerrequisitos
- Node.js 20+
- Docker & Docker Compose
- Git

### Instalación

1. **Clonar el repositorio:**
```bash
git clone <repository-url>
cd user-crud-seed
```

2. **Configurar variables de entorno:**
```bash
cp .env.example .env
# Editar .env con tus preferencias
```

3. **Iniciar con Docker (recomendado):**
```bash
docker-compose up -d
```

4. **O desarrollo local:**
```bash
# Instalar dependencias
npm install

# Iniciar backend
cd backend && npm run dev

# Iniciar frontend (otra terminal)
cd frontend && npm run dev
```

### Ejecutar Tests

```bash
# Tests del backend
npm run test:backend

# Tests del frontend
npm run test:frontend

# Todos los tests
npm test
```

### Linting

```bash
# Backend
npm run lint:backend

# Frontend
npm run lint:frontend

# Todos
npm run lint
```

---

## 📁 Estructura de Carpetas Completa

```
user-crud-seed/
├── backend/
│   ├── src/
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   └── User.ts
│   │   │   ├── repositories/
│   │   │   │   └── UserRepository.ts
│   │   │   └── validation/
│   │   │       └── UserSchemas.ts
│   │   ├── application/
│   │   │   └── usecases/
│   │   │       ├── CreateUserUseCase.ts
│   │   │       └── CreateUserUseCase.test.ts
│   │   ├── infrastructure/
│   │   │   ├── controllers/
│   │   │   │   └── UserController.ts
│   │   │   └── repositories/
│   │   │       └── PostgresUserRepository.ts
│   │   └── index.ts
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── atoms/
│   │   │   │   ├── Button.tsx
│   │   │   │   └── Input.tsx
│   │   │   ├── molecules/
│   │   │   │   ├── UserForm.tsx
│   │   │   │   └── UserForm.test.tsx
│   │   │   └── index.ts
│   │   ├── types/
│   │   │   └── User.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.ts
├── docker/
│   └── postgres/
│       └── init.sql
├── .github/
│   └── workflows/
│       └── ci.yml
├── docker-compose.yml
├── .env.example
├── package.json
└── README.md
```

---

## 🎯 Flujo TDD Ejemplo Completo

### 1. Escribir Test (Red)
Primero escribimos un test que falla:
```bash
cd backend && npm test
# ❌ Test fails: "Cannot find module CreateUserUseCase"
```

### 2. Implementación Mínima (Green)
Implementamos justo lo necesario para pasar el test:
```typescript
// CreateUserUseCase.ts
export class CreateUserUseCase {
  execute(userData: any) {
    return Promise.resolve({ id: '123', ...userData });
  }
}
```

### 3. Refactorizar (Clean)
Mejoramos el código manteniendo los tests verdes:
```typescript
export class CreateUserUseCase {
  constructor(private userRepository: UserRepository) {}
  
  async execute(userData: CreateUserInput): Promise<User> {
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('User already exists');
    }
    return this.userRepository.create(userData);
  }
}
```

---

## 🛠️ Tecnologías Utilizadas

### Backend
- **Node.js 20** + **TypeScript**
- **Express/Fastify** - Servidor web
- **PostgreSQL** - Base de datos
- **Jest** + **Supertest** - Testing
- **Zod** - Validación de datos
- **ESLint** + **Prettier** - Calidad de código

### Frontend
- **React 18** + **TypeScript**
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Hook Form** - Formularios
- **Vitest** + **React Testing Library** - Testing
- **Atomic Design** - Arquitectura de componentes

### DevOps
- **Docker** + **Docker Compose** - Contenerización
- **Nginx** - Servidor web estático
- **GitHub Actions** - CI/CD
- **Trivy** - Security scanning
- **Codecov** - Coverage reports

---

## 📚 Próximos Pasos para Practicar

1. **Implementar los demás casos de uso:**
   - GetUserUseCase
   - UpdateUserUseCase
   - DeleteUserUseCase

2. **Crear componentes adicionales:**
   - UserList (Organism)
   - UserCard (Molecule)
   - UserSearch (Molecule)

3. **Mejorar el CI/CD:**
   - Integración con un cloud provider (AWS, GCP, Azure)
   - Automated releases con semantic versioning
   - Performance testing

4. **Añadir más features:**
   - Authentication (JWT)
   - Pagination
   - Filtering y sorting
   - File upload

---

## 🤝 Contribuciones

Este es un proyecto educativo. ¡Las contribuciones son bienvenidas!

1. Fork del proyecto
2. Crear feature branch (`git checkout -b feature/amazing-feature`)
3. Commit cambios (`git commit -m 'Add amazing feature'`)
4. Push al branch (`git push origin feature/amazing-feature`)
5. Abrir Pull Request

---

## 📄 Licencia

MIT License - libre para uso educativo y comercial.

---

## 🙏 Agradecimientos

- **Clean Architecture** - Robert C. Martin
- **Atomic Design** - Brad Frost
- **TDD** - Kent Beck
- La comunidad de código abierto ❤️

---

**Happy Coding! 🚀**