import { useTranslation } from 'react-i18next';
import { IconPlus } from '@tabler/icons-react';
import { cn } from '@/lib/Tailwind';

interface CreateCourseCardProps {
    onClick: () => void;
    className?: string;
}

/**
 * Dashed placeholder card in the course list that starts creating a new course
 */
export const CreateCourseCard = ({ onClick, className }: CreateCourseCardProps) => {
    const { t } = useTranslation();
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                'group flex h-[176px] w-full max-w-[342px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary-light px-4 py-3 text-center text-primary transition-colors md:h-[466px] md:w-[336px]',
                'hover:border-transparent hover:bg-primary-lighter active:border-transparent active:bg-accent-dark',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                className
            )}
        >
            <span className="flex size-[53px] items-center justify-center rounded-full bg-primary-lighter transition-colors group-hover:bg-primary group-hover:text-white group-active:bg-primary group-active:text-white">
                <IconPlus aria-hidden size={32} />
            </span>
            <span className="text-base font-semibold leading-[21.6px] tracking-[-0.08px] md:text-lg md:leading-[26px] md:tracking-[-0.1px]">
                {t('courseList.create.title')}
            </span>
            <span className="max-w-[215px] text-subtle text-gray-600 md:max-w-[250px] md:text-base md:leading-[24px]">
                {t('courseList.create.description')}
            </span>
        </button>
    );
};
