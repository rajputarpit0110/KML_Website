import * as LucideIcons from 'lucide-react';

export default function DynamicIcon({ name = 'Cpu', className = 'w-6 h-6' }) {
  const IconComponent = LucideIcons[name] || LucideIcons.Cpu;
  return <IconComponent className={className} aria-hidden="true" />;
}
