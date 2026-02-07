import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Input } from '@components/atoms';
import { CreateUserRequest } from '@types/User';

interface UserFormProps {
  onSubmit: (data: CreateUserRequest) => void;
  initialData?: Partial<CreateUserRequest>;
  isLoading?: boolean;
  error?: string;
}

export const UserForm: React.FC<UserFormProps> = ({
  onSubmit,
  initialData,
  isLoading = false,
  error,
}) => {
  const [hasInteracted, setHasInteracted] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CreateUserRequest>({
    defaultValues: initialData,
    mode: 'onChange',
  });

  const name = watch('name');
  const email = watch('email');

  useEffect(() => {
    if (initialData) {
      if (initialData.name) setValue('name', initialData.name);
      if (initialData.email) setValue('email', initialData.email);
    }
  }, [initialData, setValue]);

  const handleInputChange = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
    }
  };

  const validateEmail = (value: string) => {
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    if (!value) return 'Email is required';
    if (!emailRegex.test(value)) return 'Invalid email format';
    return true;
  };

  const validateName = (value: string) => {
    if (!value) return 'Name is required';
    if (value.length < 2) return 'Name must be at least 2 characters';
    return true;
  };

  const shouldShowError = (hasInteracted && error) || errors.name || errors.email;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {shouldShowError && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600 text-sm">
            {error || Object.values(errors)[0]?.message}
          </p>
        </div>
      )}

      <Input
        id="name"
        label="Name"
        placeholder="Enter your name"
        {...register('name', { 
          required: 'Name is required',
          minLength: { value: 2, message: 'Name must be at least 2 characters' },
          validate: validateName
        })}
        error={errors.name?.message}
        onChange={handleInputChange}
      />

      <Input
        id="email"
        type="email"
        label="Email"
        placeholder="Enter your email"
        {...register('email', { 
          required: 'Email is required',
          validate: validateEmail
        })}
        error={errors.email?.message}
        onChange={handleInputChange}
      />

      <Button
        type="submit"
        disabled={isLoading}
        className="w-full"
      >
        {isLoading ? 'Loading...' : 'Submit'}
      </Button>
    </form>
  );
};