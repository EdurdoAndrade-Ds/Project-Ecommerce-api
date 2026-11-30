#!/usr/bin/env node
/**
 * Extrai os tokens de frontend/tailwind.config.js (via resolveConfig) e calcula o
 * contraste dos pares texto/fundo usados nos componentes. Saída: docs/figma-staging/tokens.json
 * Uso: node tools/figma-staging/tokens.mjs
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { DOCS_DIR, FRONTEND } from './lib.mjs';

const req = createRequire(path.join(FRONTEND, 'package.json'));
const resolveConfig = req('tailwindcss/resolveConfig');
const cfgModule = await import(pathToFileURL(path.join(FRONTEND, 'tailwind.config.js')).href);
const theme = resolveConfig(cfgModule.default).theme;

const flat = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([k, v]) => {
    const name = k === 'DEFAULT' ? prefix : prefix ? `${prefix}-${k}` : k;
    return typeof v === 'object' ? flat(v, name) : [[name, v]];
  });

/** Cores do config do projeto (extend.colors) + as do tailwind usadas nos componentes. */
const custom = Object.fromEntries(flat(cfgModule.default.theme.extend.colors));
const slate = { 'slate-100': theme.colors.slate[100], 'slate-200': theme.colors.slate[200], 'slate-400': theme.colors.slate[400] };

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100;
};
const all = { ...custom, white: '#FFFFFF', ...slate };
const hex = (n) => all[n].toUpperCase();

/** Pares realmente usados no código (arquivo em `onde`). `grande` = texto grande/negrito (limite 3:1). */
const PARES = [
  ['ink', 'canvas', 'Texto principal sobre o fundo da página', 'index.css (body)'],
  ['ink', 'surface', 'Texto principal em cards, modais, header', 'Card, Modal, Drawer'],
  ['ink-muted', 'surface', 'Texto de apoio em cards', 'ProductCard, Modal (descrição)'],
  ['ink-muted', 'canvas', 'Texto de apoio sobre o fundo', 'CatalogPage, OrdersPage'],
  ['ink-subtle', 'surface', 'Placeholder, preço riscado, preço de produto esgotado, ícones', 'InputField, ProductCard'],
  ['ink-subtle', 'canvas', 'Placeholder em fundo da página', 'InputField'],
  ['primary', 'surface', 'Link/aba ativa "Catálogo", "Criar conta"', 'Header, AuthModal'],
  ['white', 'primary', 'Botão primário', 'Button primary'],
  ['white', 'primary-hover', 'Botão primário (hover)', 'Button primary'],
  ['white', 'danger', 'Botão de perigo', 'Button danger'],
  ['white', 'danger-hover', 'Botão de perigo (hover)', 'Button danger'],
  ['success-text', 'success-soft', 'Pill Disponível/Pago', 'StatusPill success'],
  ['warning-text', 'warning-soft', 'Pill Últimas unidades/Aguardando pagamento', 'StatusPill warning'],
  ['danger-text', 'danger-soft', 'Pill Esgotado/Cancelado', 'StatusPill danger'],
  ['primary-hover', 'primary-soft', 'Pill de desconto (−10%)', 'StatusPill info'],
  ['ink-muted', 'slate-100', 'Pill neutra', 'StatusPill neutral'],
  ['ink', 'primary-soft', 'Título do alerta informativo', 'AlertBanner info'],
  ['ink-muted', 'primary-soft', 'Texto do alerta informativo', 'AlertBanner info'],
  ['ink-muted', 'warning-soft', 'Texto do alerta de atenção', 'AlertBanner warning'],
  ['ink-muted', 'danger-soft', 'Texto do alerta de erro', 'AlertBanner error'],
  ['ink-muted', 'success-soft', 'Texto do alerta de sucesso', 'AlertBanner success'],
  ['danger-text', 'surface', 'Erro inline em campos e carrinho', 'InputField, CartLine'],
  ['danger-text', 'canvas', 'Botão "Cancelar" (ghost) sobre o fundo', 'OrdersPage'],
  ['slate-400', 'slate-100', 'Botão desabilitado (isento de WCAG 1.4.3, registrado por transparência)', 'index.css .btn:disabled'],
].map(([texto, fundo, uso, onde, grande]) => {
  const r = ratio(hex(texto), hex(fundo));
  return {
    texto: `${texto} ${hex(texto)}`, fundo: `${fundo} ${hex(fundo)}`, uso, onde, razao: r,
    AA_texto_normal: r >= 4.5, AA_texto_grande: r >= 3,
  };
});

const tokens = {
  $descricao: 'Tokens extraídos de frontend/tailwind.config.js e frontend/src/index.css. Formato: grupo > nome > valor.',
  cores: Object.fromEntries(Object.keys(custom).map((n) => [n, hex(n)])),
  coresTailwindUsadas: Object.fromEntries(Object.entries(slate).map(([n, v]) => [n, v.toUpperCase()])),
  tipografia: {
    familia: { sans: theme.fontFamily.sans.join(', '), arquivo: '@fontsource-variable/inter (auto-hospedada)' },
    recursos: { precos: 'font-variant-numeric: tabular-nums (classe .price)', features: "'cv11', 'ss01'" },
    escala: {
      display: { tamanho: '32px', linhaAltura: '40px', peso: 600 },
      titulo1: { tamanho: '28px', linhaAltura: '36px', peso: 600 },
      titulo2: { tamanho: '20px', linhaAltura: '28px', peso: 600 },
      titulo3: { tamanho: '17px', linhaAltura: '24px', peso: 600 },
      corpo: { tamanho: '15px', linhaAltura: '24px', peso: 400 },
      apoio: { tamanho: '14px', linhaAltura: '20px', peso: 400 },
      preco: { tamanho: '24px', linhaAltura: '32px', peso: 600, extra: 'tabular-nums' },
    },
  },
  espacamento: {
    $nota: 'Grade de 8pt documentada em /design-system; 4px só para ajustes finos. Valores do Tailwind em rem (1 = 4px).',
    escala: { 4: '4px', 8: '8px', 16: '16px', 24: '24px', 32: '32px', 48: '48px', 64: '64px' },
    grid: { colunas: 12, margem: '80px (xl) · 32px (sm) · 16px', gutter: '24px', larguraMaxima: cfgModule.default.theme.extend.maxWidth.page },
    alvoMinimoToque: '44px (botão md 48px, sm/icon 44px)',
  },
  raios: { ...cfgModule.default.theme.extend.borderRadius },
  sombras: { ...cfgModule.default.theme.extend.boxShadow },
  foco: { contorno: '2px solid #2563EB', afastamento: '2px', seletor: ':focus-visible' },
  animacoes: { ...cfgModule.default.theme.extend.animation, $nota: 'prefers-reduced-motion reduz tudo a 0,01ms (index.css)' },
  breakpoints: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px' },
  contraste: {
    $metodo: 'Razão WCAG 2.x (luminância relativa). Limite AA: 4,5:1 texto normal; 3:1 texto grande.',
    pares: PARES,
  },
};

fs.mkdirSync(DOCS_DIR, { recursive: true });
fs.writeFileSync(path.join(DOCS_DIR, 'tokens.json'), JSON.stringify(tokens, null, 2) + '\n');
const falhas = PARES.filter((p) => !p.AA_texto_normal);
console.log(`tokens.json gerado: ${Object.keys(custom).length} cores, ${PARES.length} pares de contraste.`);
falhas.forEach((p) => console.log(`  abaixo de 4,5:1 → ${p.texto} sobre ${p.fundo}: ${p.razao} (${p.uso})`));
