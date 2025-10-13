import { FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 text-2xl font-bold text-primary", className)}>
      <FileText className="h-7 w-7" />
      <span className='font-headline'>ResumeFlow AI</span>
    </div>
  );
}
