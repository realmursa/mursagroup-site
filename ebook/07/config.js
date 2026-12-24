/* ============================================================
   CONFIGURAÇÃO DA PÁGINA DE VENDAS
   Este é o único arquivo que você precisa editar.
   Salve e envie junto com o index.html. Detalhes no LEIA-ME.md
   ============================================================ */
window.CONFIG = {
  // 1) Link de compra (já configurado: Kiwify)
  checkoutUrl: "https://pay.kiwify.com.br/3F2NUyY",
  // 2) Preço exibido na página. Deve ser igual ao valor cadastrado na plataforma de pagamento.
  price: "R$ 19,90",
  // 3) Opcionais
  oldPrice: "",            // só preencha se for um preço realmente praticado antes. Ex.: "R$ 47,00"
  installments: "",        // Ex.: "ou 3x de R$ 6,90"
  guaranteeDays: 7,        // deve ser igual à garantia configurada na plataforma
  deliveryNote: "O guia é digital. O acesso chega por e-mail depois da confirmação do pagamento e fica com você para sempre.",
  whatsapp: "",            // Ex.: "5511999999999" (com 55 + DDD). Deixe vazio para esconder
  whatsappMessage: "Olá! Tenho uma dúvida sobre o guia Pare de Pagar Para Trabalhar.",
  sellerName: ""           // sem uso no momento (o rodapé padrão da Mursa Group não tem espaço para ele)
};
