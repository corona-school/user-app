import { IconCheck } from '@tabler/icons-react';
import { cva } from 'class-variance-authority';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/Tailwind';

export type CourseStatus =
    // Course creation (only visible to students)
    | 'draft'
    | 'submitted'
    | 'denied'
    | 'onHold'
    // Course online
    | 'seatsAvailable'
    | 'fewSeatsLeft'
    | 'oneSeatLeft'
    | 'full'
    | 'ended'
    | 'registrationClosed'
    | 'cancelled'
    | 'live'
    // Course participation (Only visible to pupils)
    | 'joined'
    | 'onWaitinglist';

const courseStatusBadgeVariants = cva(
    // Long labels (e.g. in other languages) wrap instead of overflowing the card
    'inline-flex min-h-6 w-fit max-w-full shrink-0 items-center gap-1 rounded-md px-2 py-[5px] text-detail font-medium uppercase leading-[14px] tracking-[0.48px]',
    {
        variants: {
            status: {
                draft: 'bg-blue-500 text-white',
                submitted: 'bg-yellow-500 text-white',
                denied: 'bg-rose-500 text-white',
                onHold: 'bg-orange-500 text-white',
                seatsAvailable: 'bg-white text-primary',
                fewSeatsLeft: 'bg-white text-primary',
                oneSeatLeft: 'bg-white text-primary',
                full: 'bg-white text-primary',
                ended: 'bg-white text-primary',
                registrationClosed: 'bg-white text-primary',
                cancelled: 'bg-red-500 text-white',
                live: 'bg-primary text-green-200',
                joined: 'bg-green-500 text-white',
                onWaitinglist: 'bg-orange-500 text-white',
            },
        },
    }
);

const dotColor: Partial<Record<CourseStatus, string>> = {
    seatsAvailable: 'bg-green-500',
    fewSeatsLeft: 'bg-amber-400',
    oneSeatLeft: 'bg-orange-400',
    full: 'bg-orange-600',
};

const StatusIcon = ({ status }: { status: CourseStatus }) => {
    if (dotColor[status]) {
        return <span aria-hidden className={cn('size-2 shrink-0 rounded-full', dotColor[status])} />;
    }
    if (status === 'registrationClosed') {
        return <span aria-hidden className="size-2 shrink-0 rounded-[2px] bg-primary" />;
    }
    if (status === 'live') {
        return (
            <span aria-hidden className="relative grid size-[9px] shrink-0 place-items-center">
                <span className="absolute inset-0 rounded-full bg-green-200 mix-blend-overlay" />
                <span className="relative size-[3px] rounded-full bg-green-500" />
            </span>
        );
    }
    if (status === 'joined' || status === 'onWaitinglist') {
        return <IconCheck aria-hidden size={10} className="shrink-0 ![stroke-width:4.8]" />;
    }
    return null;
};

interface CourseStatusBadgeProps {
    status: CourseStatus;
    seatsLeft?: number;
    className?: string;
}

export const CourseStatusBadge = ({ status, seatsLeft, className }: CourseStatusBadgeProps) => {
    const { t } = useTranslation();
    return (
        <span className={cn(courseStatusBadgeVariants({ status }), className)}>
            <StatusIcon status={status} />
            {t(`courseCard.status.${status}`, { count: seatsLeft ?? 0 })}
        </span>
    );
};
