import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/Tailwind';
import { CourseStatus, CourseStatusBadge } from './CourseStatusBadge';

const STEPS: { key: 'draft' | 'submitted' | 'published' | 'live'; status: CourseStatus }[] = [
    { key: 'draft', status: 'draft' },
    { key: 'submitted', status: 'submitted' },
    { key: 'published', status: 'seatsAvailable' },
    { key: 'live', status: 'live' },
];

/**
 * Explains helpers what the status badges on their course cards mean, shown while they have no courses yet
 */
export const CourseGuide = ({ className }: { className?: string }) => {
    const { t } = useTranslation();
    return (
        <section
            className={cn(
                'flex w-full max-w-[342px] flex-col gap-6 rounded-xl bg-primary-lighter p-4 text-primary md:w-[688px] md:max-w-none md:gap-8 md:p-6',
                className
            )}
        >
            <div className="flex flex-col gap-2">
                <h2 className="text-lg font-semibold leading-[26px] tracking-[-0.1px]">{t('courseList.guide.title')}</h2>
                <p className="text-subtle">{t('courseList.guide.description')}</p>
            </div>
            <ol className="flex flex-col gap-6">
                {STEPS.map(({ key, status }, index) => (
                    <li key={key} className="flex items-start gap-4">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-subtle leading-3">{index + 1}</span>
                        <div className="flex flex-1 flex-col gap-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base font-semibold leading-[21.6px] tracking-[-0.08px]">{t(`courseList.guide.steps.${key}.title`)}</h3>
                                <CourseStatusBadge status={status} />
                            </div>
                            <p className="text-subtle">{t(`courseList.guide.steps.${key}.description`)}</p>
                        </div>
                    </li>
                ))}
            </ol>
            <p className="text-subtle">{t('courseList.guide.actions')}</p>
        </section>
    );
};
