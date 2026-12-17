import {
  Code2,
  Smartphone,
  Cpu,
  Cloud,
  Layers,
  ShieldCheck,
  Database,
  Zap,
  Settings,
  Globe,
  Lightbulb,
} from 'lucide-react';

const ICON_MAP = {
  code: Code2,
  mobile: Smartphone,
  ai: Cpu,
  cloud: Cloud,
  design: Layers,
  security: ShieldCheck,
  data: Database,
  api: Zap,
  integrations: Settings,
  web: Globe,
  consulting: Lightbulb,
  // Fallbacks for any previously saved emoji keys
  '💻': Code2,
  '📱': Smartphone,
  '🤖': Cpu,
  '☁️': Cloud,
  '🎨': Layers,
  '🛡️': ShieldCheck,
  '🧠': Database,
  '⚡': Zap,
  '⚙️': Settings,
  '🌐': Globe,
  '💡': Lightbulb,
};

export const SERVICE_ICON_OPTIONS = [
  { value: 'code', label: 'Custom Software Development' },
  { value: 'mobile', label: 'Web & Mobile Apps' },
  { value: 'ai', label: 'AI & Automation' },
  { value: 'cloud', label: 'Cloud & DevOps' },
  { value: 'design', label: 'UI/UX & Product Design' },
  { value: 'security', label: 'API, Security & QA' },
  { value: 'data', label: 'Data Engineering' },
  { value: 'api', label: 'High-Performance APIs' },
  { value: 'integrations', label: 'System Integrations' },
  { value: 'web', label: 'SaaS & Web Platforms' },
  { value: 'consulting', label: 'Technology Consulting' },
];

export default function ServiceIcon({ name, size = 22, strokeWidth = 1.8 }) {
  const Icon = ICON_MAP[name] || Code2;
  return <Icon size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}
