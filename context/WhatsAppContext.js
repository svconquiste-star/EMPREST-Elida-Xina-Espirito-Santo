'use client';

import { createContext, useContext } from 'react';

const WHATSAPP_PHONE = '5527999289552';

const WhatsAppContext = createContext({
  phone: WHATSAPP_PHONE,
  buildLink: () => '',
});

const formatBRL = (n) => `R$ ${Number(n || 0).toLocaleString('pt-BR')}`;

export function WhatsAppProvider({ children }) {
  const buildLink = ({ nome, cidade, telefone, valorDesejado, rendaMensal, perfil, motivo }) => {
    const message = [
      `Olá! Sou ${nome ? nome.trim() : '[NOME]'} e gostaria de falar com um especialista.`,
      `Cidade: ${cidade ? cidade.trim() : '[CIDADE]'}`,
      `Valor desejado: ${formatBRL(valorDesejado)}`,
      `Renda mensal: ${formatBRL(rendaMensal)}`,
      `Eu sou: ${perfil || '[PERFIL]'}`,
      `Motivo do valor: ${motivo || '[MOTIVO]'}`,
      `Telefone: ${telefone || '[TELEFONE]'}`,
    ].join('\n');

    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
  };

  return (
    <WhatsAppContext.Provider value={{ phone: WHATSAPP_PHONE, buildLink }}>
      {children}
    </WhatsAppContext.Provider>
  );
}

export function useWhatsApp() {
  return useContext(WhatsAppContext);
}
