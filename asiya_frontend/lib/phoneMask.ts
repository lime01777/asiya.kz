import { z } from 'zod';

/**
 * Форматирует ввод номера телефона под казахстанский стандарт:
 * +7 (7XX) XXX-XX-XX
 */
export function formatKazakhstanPhone(input: string): string {
  if (!input) return '';
  const numbers = input.replace(/\D/g, '');
  let digits = numbers;

  // Если номер длиннее 10 цифр и начинается с 7 или 8 (код страны), отсекаем его
  if (digits.length > 10 && (digits.startsWith('7') || digits.startsWith('8'))) {
    digits = digits.slice(1);
  }
  // Максимум 10 цифр номера (после +7)
  digits = digits.slice(0, 10);

  if (digits.length === 0) {
    return input.includes('+') ? '+7 (7' : '';
  }

  // В Казахстане все мобильные операторы начинаются с 7 (701, 705, 707, 777 и т.д.)
  if (!digits.startsWith('7')) {
    digits = '7' + digits.slice(1);
  }

  let formatted = '+7 (';
  formatted += digits.substring(0, 3);

  if (digits.length >= 3) {
    formatted += ') ';
  }
  if (digits.length > 3) {
    formatted += digits.substring(3, 6);
  }
  if (digits.length >= 6) {
    formatted += '-';
  }
  if (digits.length > 6) {
    formatted += digits.substring(6, 8);
  }
  if (digits.length >= 8) {
    formatted += '-';
  }
  if (digits.length > 8) {
    formatted += digits.substring(8, 10);
  }

  return formatted;
}

/**
 * Проверяет, что введен полный 10-значный номер телефона Казахстана
 */
export function isKazakhstanPhoneComplete(input: string): boolean {
  if (!input) return false;
  const numbers = input.replace(/\D/g, '');
  let digits = numbers;
  if (digits.length > 10 && (digits.startsWith('7') || digits.startsWith('8'))) {
    digits = digits.slice(1);
  }
  return digits.length === 10 && digits.startsWith('7');
}

/**
 * Преобразует маскированный номер в чистый формат API: +7XXXXXXXXXX
 */
export function cleanKazakhstanPhone(input: string): string {
  const numbers = input.replace(/\D/g, '');
  let digits = numbers;
  if (digits.length > 10 && (digits.startsWith('7') || digits.startsWith('8'))) {
    digits = digits.slice(1);
  }
  return `+7${digits.slice(0, 10)}`;
}

/**
 * Zod-схема для строгой валидации номера телефона Казахстана
 */
export const kazakhstanPhoneSchema = z
  .string()
  .min(1, 'Укажите номер телефона')
  .refine(isKazakhstanPhoneComplete, {
    message: 'Номер введен не полностью. Формат: +7 (7XX) XXX-XX-XX',
  });

/**
 * Zod-схема для чекаута
 */
export const checkoutFormSchema = z.object({
  clientName: z
    .string()
    .trim()
    .min(2, 'Имя должно содержать не менее 2 символов'),
  clientPhone: kazakhstanPhoneSchema,
  deliveryAddress: z
    .string()
    .trim()
    .min(5, 'Укажите полный адрес доставки (улица, дом, квартира)'),
});

export type CheckoutFormData = z.infer<typeof checkoutFormSchema>;

/**
 * Zod-схема для авторизации
 */
export const authPhoneFormSchema = z.object({
  userName: z.string().trim().optional(),
  phone: kazakhstanPhoneSchema,
});

export type AuthPhoneFormData = z.infer<typeof authPhoneFormSchema>;
