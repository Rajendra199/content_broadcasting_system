import { z } from 'zod';

// Login validation schema
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email format'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

// Content upload validation schema
export const contentUploadSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters'),
  subject: z
    .string()
    .min(1, 'Subject is required'),
  description: z
    .string()
    .optional(),
  file: z
    .any()
    .refine((file) => file instanceof File, 'File is required')
    .refine(
      (file) => ['image/jpeg', 'image/png', 'image/gif'].includes(file.type),
      'File must be JPG, PNG, or GIF'
    )
    .refine(
      (file) => file.size <= 10 * 1024 * 1024, // 10MB
      'File size must be less than 10MB'
    ),
  startTime: z
    .string()
    .min(1, 'Start time is required'),
  endTime: z
    .string()
    .min(1, 'End time is required'),
  rotationDuration: z
    .number()
    .min(1, 'Rotation duration must be at least 1 second')
    .optional(),
}).refine(
  (data) => new Date(data.endTime) > new Date(data.startTime),
  {
    message: 'End time must be after start time',
    path: ['endTime'],
  }
);

// Rejection reason validation schema
export const rejectionReasonSchema = z.object({
  reason: z
    .string()
    .min(1, 'Rejection reason is required')
    .max(500, 'Reason must be less than 500 characters'),
});

// Content status enum
export const CONTENT_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

// User roles enum
export const USER_ROLES = {
  TEACHER: 'teacher',
  PRINCIPAL: 'principal',
};

// File validation utility
export const validateFile = (file) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (!file) {
    return { valid: false, error: 'File is required' };
  }

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'File must be JPG, PNG, or GIF' };
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'File size must be less than 10MB' };
  }

  return { valid: true };
};

// Date formatting utility
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Content status utility
export const getContentStatus = (startTime, endTime, status) => {
  const now = new Date();
  const start = new Date(startTime);
  const end = new Date(endTime);

  if (status !== CONTENT_STATUS.APPROVED) {
    return status;
  }

  if (now < start) {
    return 'scheduled';
  } else if (now >= start && now <= end) {
    return 'active';
  } else {
    return 'expired';
  }
};

// API error handling utility
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    return error.response.data?.message || 'Server error occurred';
  } else if (error.request) {
    // Request was made but no response received
    return 'Network error. Please check your connection.';
  } else {
    // Something else happened
    return 'An unexpected error occurred';
  }
};
