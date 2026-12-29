import fs from 'fs';
import path from 'path';
import { UPLOADS_ROOT } from '../middleware/uploadMiddleware.js';

const COLOUR_HEX_MAP = {
  Black: '#1E293B',
  White: '#E2E8F0',
  Silver: '#94A3B8',
  Grey: '#64748B',
  Blue: '#2563EB',
  Navy: '#1E3A8A',
  Red: '#DC2626',
  Green: '#10B981',
  Yellow: '#D97706',
  Brown: '#92400E',
  Pink: '#DB2777',
  Purple: '#7C3AED',
  Orange: '#EA580C',
  'Multi-colour': '#4F46E5',
};

/**
 * Maps each item category to an inline vector glyph so seeded demo records
 * render sharp, distinct local studio previews without external image URLs.
 */
function getCategoryVectorPath(category) {
  switch (category) {
    case 'Electronics':
      return '<rect x="150" y="95" width="180" height="125" rx="14" fill="none" stroke="#4F46E5" stroke-width="8"/><circle cx="240" cy="157" r="24" fill="#EEF2FF" stroke="#4F46E5" stroke-width="6"/><path d="M190 245h100" stroke="#4F46E5" stroke-width="8" stroke-linecap="round"/>';
    case 'ID Cards & Documents':
      return '<rect x="145" y="105" width="190" height="120" rx="12" fill="#FFFFFF" stroke="#2563EB" stroke-width="7"/><circle cx="195" cy="155" r="20" fill="#DBEAFE"/><path d="M235 145h75M235 170h60M175 198h130" stroke="#2563EB" stroke-width="7" stroke-linecap="round"/>';
    case 'Books & Notes':
      return '<path d="M155 100h75c10 0 10 12 10 12v115s0-8-10-8h-75V100zM325 100h-75c-10 0-10 12-10 12v115s0-8 10-8h75V100z" fill="#FFFFFF" stroke="#4F46E5" stroke-width="7" stroke-linejoin="round"/><path d="M175 135h40M175 160h36M265 135h40M265 160h36" stroke="#94A3B8" stroke-width="6" stroke-linecap="round"/>';
    case 'Keys & Wallets':
      return '<circle cx="195" cy="155" r="34" fill="#FFFFFF" stroke="#4F46E5" stroke-width="8"/><circle cx="195" cy="155" r="10" fill="#4F46E5"/><path d="M229 155h95M280 155v26M308 155v20" stroke="#4F46E5" stroke-width="8" stroke-linecap="round"/>';
    case 'Accessories & Wearables':
      return '<circle cx="240" cy="160" r="46" fill="#FFFFFF" stroke="#4F46E5" stroke-width="8"/><path d="M216 95h48l6 24h-60l6-24zM210 201h60l-6 24h-48l-6-24z" fill="#EEF2FF" stroke="#4F46E5" stroke-width="6" stroke-linejoin="round"/><path d="M240 138v22l15 10" stroke="#10B981" stroke-width="7" stroke-linecap="round"/>';
    case 'Bags & Luggage':
      return '<rect x="170" y="110" width="140" height="130" rx="24" fill="#FFFFFF" stroke="#2563EB" stroke-width="7"/><path d="M210 110V94c0-10 8-16 18-16h24c10 0 18 6 18 16v16" fill="none" stroke="#2563EB" stroke-width="7"/><rect x="196" y="162" width="88" height="48" rx="10" fill="#EFF6FF" stroke="#2563EB" stroke-width="5"/>';
    case 'Sports & Lab Gear':
      return '<rect x="206" y="96" width="68" height="138" rx="18" fill="#FFFFFF" stroke="#10B981" stroke-width="7"/><path d="M222 96V82h36v14M206 142h68" stroke="#10B981" stroke-width="7" stroke-linecap="round"/><circle cx="240" cy="182" r="14" fill="#D1FAE5"/>';
    default:
      return '<polygon points="240,95 298,128 298,195 240,228 182,195 182,128" fill="#FFFFFF" stroke="#4F46E5" stroke-width="7" stroke-linejoin="round"/><circle cx="240" cy="162" r="16" fill="#10B981"/>';
  }
}

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Writes clean, locally hosted SVG studio item thumbnails under `/uploads/demo/`
 * and returns the public relative URL path stored in MongoDB.
 */
export function generateDemoItemImage(item, index) {
  const demoDir = path.join(UPLOADS_ROOT, 'demo');
  if (!fs.existsSync(demoDir)) {
    fs.mkdirSync(demoDir, { recursive: true });
  }

  const filename = `demo-item-${String(index + 1).padStart(2, '0')}.svg`;
  const filePath = path.join(demoDir, filename);

  const badgeBg = item.type === 'lost' ? '#FEE2E2' : '#D1FAE5';
  const badgeText = item.type === 'lost' ? '#B91C1C' : '#047857';
  const swatchColor = COLOUR_HEX_MAP[item.colour] || '#4F46E5';
  const shortTitle = item.title.length > 34 ? `${item.title.slice(0, 32)}...` : item.title;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="340" viewBox="0 0 480 340">
  <defs>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E8F0" stroke-width="0.8"/>
    </pattern>
  </defs>
  <rect width="480" height="340" fill="#F8FAFC"/>
  <rect width="480" height="340" fill="url(#grid)"/>
  <rect x="24" y="20" width="112" height="28" rx="14" fill="${badgeBg}"/>
  <text x="80" y="39" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="${badgeText}" text-anchor="middle">${item.type.toUpperCase()} REPORT</text>
  <circle cx="432" cy="34" r="10" fill="${swatchColor}" stroke="#CBD5E1" stroke-width="2"/>
  <text x="412" y="38" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="600" fill="#475569" text-anchor="end">${escapeXml(item.colour)}</text>
  <g>${getCategoryVectorPath(item.category)}</g>
  <rect x="24" y="258" width="432" height="62" rx="12" fill="#FFFFFF" stroke="#E2E8F0"/>
  <text x="40" y="284" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="700" fill="#0F172A">${escapeXml(shortTitle)}</text>
  <text x="40" y="305" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="#64748B">${escapeXml(item.category)} • ${escapeXml(item.location)}</text>
</svg>`;

  fs.writeFileSync(filePath, svg, 'utf8');
  return `/uploads/demo/${filename}`;
}
