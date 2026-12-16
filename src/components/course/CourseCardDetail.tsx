import { type Icon as TablerIcon } from '@tabler/icons-react';
import { cn } from '@/lib/Tailwind';

interface CourseCardDetailProps {
    icon: TablerIcon;
    children: React.ReactNode;
    // Medium weight text, used for the schedule row
    emphasized?: boolean;
    // Truncate the text with an ellipsis instead of wrapping
    truncate?: boolean;
    className?: string;
}

export const CourseCardDetail = ({ icon: Icon, children, emphasized, truncate, className }: CourseCardDetailProps) => {
    return (
        <div className={cn('flex min-w-0 items-center gap-1 text-primary', className)}>
            <Icon aria-hidden className="shrink-0" size={20} />
            {/* Bigger on mobile, where the card is read on its own */}
            <span
                className={cn(
                    'text-base leading-[24px] md:text-subtle',
                    emphasized ? 'font-medium md:font-medium md:leading-[20px]' : 'font-normal md:leading-[18px]',
                    truncate && 'truncate'
                )}
            >
                {children}
            </span>
        </div>
    );
};
