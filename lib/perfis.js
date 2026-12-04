export const MOTIVO_OUTROS = 'Outros';

export const MOTIVOS = [
  'Pagar contas',
  'Pagar dívida com outros agiotas',
  'Doença',
  'Exames',
  'Automóvel na oficina',
  'Investir',
  MOTIVO_OUTROS,
];

export const PERFIS = [
  { value: 'motorista', label: 'Motorista de aplicativo', vinculo: 'PJ', whatsapp: true, pixel: true },
  { value: 'empresario', label: 'Empresário com ponto comercial', vinculo: 'PJ', whatsapp: true, pixel: true },
  { value: 'autonomo', label: 'Autônomo com loja online ou em casa', vinculo: 'PJ', whatsapp: true, pixel: true },
  { value: 'garota_programa', label: 'Garota de programa', vinculo: 'PJ', whatsapp: true, pixel: true },
  { value: 'vendedor_ambulante', label: 'Vendedor ambulante', vinculo: 'PJ', whatsapp: true, pixel: true },
  { value: 'clt', label: 'CLT (trabalha com carteira assinada)', vinculo: 'CLT', whatsapp: false, pixel: false },
  { value: 'aposentado', label: 'Aposentado', vinculo: 'APOSENTADO', whatsapp: true, pixel: false },
];

export function getPerfil(value) {
  return PERFIS.find((p) => p.value === value) || null;
}
