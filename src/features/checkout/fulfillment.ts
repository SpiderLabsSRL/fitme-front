import type { Fulfillment, ManualFulfillment } from '@/shared/api/types.js';

export const FULFILLMENT_OPTIONS: {
  value: Fulfillment;
  label: string;
  detail: string;
  needsCity: boolean;
  needsAddress: boolean;
}[] = [
  {
    value: 'PICKUP',
    label: 'Recojo en tienda',
    detail: 'Coordinamos día y hora por WhatsApp.',
    needsCity: false,
    needsAddress: false,
  },
  {
    value: 'TRY_ON',
    label: 'Quiero probarme antes de comprar',
    detail: 'Reservamos tu talla y agendamos una cita.',
    needsCity: false,
    needsAddress: false,
  },
  {
    value: 'CITY_DELIVERY',
    label: 'Entrega en Cochabamba',
    detail: 'Llevamos el pedido a tu dirección.',
    needsCity: false,
    needsAddress: true,
  },
  {
    value: 'NATIONAL_SHIPPING',
    label: 'Envío a otro departamento',
    detail: 'Enviamos por encomienda a todo el país.',
    needsCity: true,
    needsAddress: true,
  },
];

/**
 * Lo mismo, para el panel. Cambian las palabras porque cambia quién lee y
 * cuándo: el cliente elige cómo quiere recibir su pedido, y quien registra
 * una venta anota cómo ya la entregó.
 */
export const MANUAL_FULFILLMENT: {
  value: ManualFulfillment;
  label: string;
  needsCity: boolean;
  needsAddress: boolean;
}[] = [
  { value: 'PICKUP', label: 'Retiró en tienda', needsCity: false, needsAddress: false },
  {
    value: 'CITY_DELIVERY',
    label: 'Se entregó en la ciudad',
    needsCity: false,
    needsAddress: true,
  },
  {
    value: 'NATIONAL_SHIPPING',
    label: 'Se envió a otro departamento',
    needsCity: true,
    needsAddress: true,
  },
];

export const DEPARTMENTS = [
  'La Paz',
  'Santa Cruz',
  'Oruro',
  'Potosí',
  'Chuquisaca',
  'Tarija',
  'Beni',
  'Pando',
];

export function optionFor(value: Fulfillment) {
  return FULFILLMENT_OPTIONS.find((option) => option.value === value) ?? FULFILLMENT_OPTIONS[0]!;
}
