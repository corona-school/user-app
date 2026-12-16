import { useRef } from 'react';
import { DateTime } from 'luxon';
import { useTranslation } from 'react-i18next';
import { IconCalendarEvent, IconClock, IconRefreshDot, IconSchool, IconTargetArrow, IconUsersGroup } from '@tabler/icons-react';
import { cn } from '@/lib/Tailwind';
import { Course_Category_Enum } from '@/gql/graphql';
import { useScrollRestoration } from '@/hooks/useScrollRestoration';
import { CourseStatus, CourseStatusBadge } from './CourseStatusBadge';
import { CourseTag } from './CourseTag';
import { CourseCardDetail } from './CourseCardDetail';
import { CourseCardMenu, hasCourseCardMenuActions } from './CourseCardMenu';
import { formatGradeRange } from './courseCardHelpers';

export interface CourseCardProps {
    title: string;
    image?: string;
    // Status badges shown on top of the image
    statuses?: CourseStatus[];
    seatsLeft?: number;
    // ISO date of the next (or first) lecture
    start?: string;
    // Duration of the next lecture in minutes
    duration?: number;
    category?: Course_Category_Enum;
    // Subject and topic tags, shown next to the category
    tags?: string[];
    lectureCount?: number;
    // 1-based number of the next lecture. Only set once the course has started
    currentLecture?: number;
    participantsCount?: number;
    maxParticipants?: number;
    // Hides the free seats detail when there are none left (e.g. for pupils)
    hideZeroFreeSeats?: boolean;
    minGrade?: number;
    maxGrade?: number;
    instructors?: string[];
    onClick?: () => void;
    onDuplicate?: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
    // Enables scroll restoration when navigating back to the list
    scrollId?: string | number;
    className?: string;
}

export const CourseCard = ({
    title,
    image,
    statuses = [],
    seatsLeft,
    start,
    duration,
    category,
    tags = [],
    lectureCount,
    currentLecture,
    participantsCount,
    maxParticipants,
    hideZeroFreeSeats,
    minGrade,
    maxGrade,
    instructors = [],
    onClick,
    onDuplicate,
    onEdit,
    onDelete,
    scrollId,
    className,
}: CourseCardProps) => {
    const { t, i18n } = useTranslation();
    const rootRef = useRef<HTMLElement>(null);
    const rememberScroll = useScrollRestoration({ ref: rootRef, scrollGroup: 'subcourse', scrollId: `${scrollId}` });

    const hasStarted = currentLecture !== undefined;
    const startDate = start ? DateTime.fromISO(start).setLocale(i18n.language) : undefined;
    const endDate = startDate && duration ? startDate.plus({ minutes: duration }) : undefined;
    const freeSeats = maxParticipants !== undefined ? Math.max(maxParticipants - (participantsCount ?? 0), 0) : undefined;
    const showSeats = maxParticipants !== undefined && !(hasStarted && hideZeroFreeSeats && freeSeats === 0);
    const gradeRange = formatGradeRange(minGrade, maxGrade);
    const showMenu = hasCourseCardMenuActions({ onDuplicate, onEdit, onDelete });
    // Homework help always takes place at the same times, for all subjects and grades, with changing helpers
    const isHomeworkHelp = category === Course_Category_Enum.HomeworkHelp;
    const cardTags = isHomeworkHelp ? [t('courseCard.homeworkHelp.subjects')] : tags;

    const handleClick = () => {
        if (!onClick) return;
        if (scrollId !== undefined) rememberScroll();
        onClick();
    };

    return (
        <article
            ref={rootRef}
            role={onClick ? 'link' : undefined}
            tabIndex={onClick ? 0 : undefined}
            onClick={handleClick}
            onKeyDown={(e) => {
                if (e.key === 'Enter') handleClick();
            }}
            className={cn(
                'relative flex w-full max-w-[342px] shrink-0 flex-col gap-4 overflow-hidden rounded-xl bg-primary-lighter pb-6 text-primary shadow-[0px_3px_4px_0px_rgba(0,0,0,0.1)] md:w-[336px]',
                onClick &&
                    'cursor-pointer outline-none transition-[background-color,box-shadow] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 [@media(hover:hover)]:hover:bg-accent-medium [@media(hover:hover)]:hover:shadow-none [&:active:not(:has(button:active))]:bg-accent-dark [&:active:not(:has(button:active))]:shadow-none',
                className
            )}
        >
            <div className="relative h-[171px] w-full shrink-0 bg-primary-light md:h-[192px]">
                {image && <img src={image} alt="" className="absolute inset-0 size-full object-cover" />}
                <div className="absolute left-4 right-4 top-3 flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-col items-start gap-2">
                        {statuses.map((status) => (
                            <CourseStatusBadge key={status} status={status} seatsLeft={seatsLeft} className="min-h-[26px] py-1.5" />
                        ))}
                    </div>
                    {showMenu && <CourseCardMenu onDuplicate={onDuplicate} onEdit={onEdit} onDelete={onDelete} />}
                </div>
            </div>

            <div className="flex w-full flex-col gap-3 px-4 md:gap-4">
                {startDate && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <CourseCardDetail icon={IconCalendarEvent} emphasized>
                            {startDate.toLocaleString({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        </CourseCardDetail>
                        <CourseCardDetail icon={IconClock} emphasized>
                            {endDate
                                ? t('courseCard.timeRange', { start: startDate.toFormat('HH:mm'), end: endDate.toFormat('HH:mm') })
                                : t('courseCard.time', { start: startDate.toFormat('HH:mm') })}
                        </CourseCardDetail>
                    </div>
                )}

                {(category || cardTags.length > 0) && (
                    <div className="flex flex-wrap gap-1">
                        {category && <CourseTag variant="category">{t(`courseCard.category.${category}`)}</CourseTag>}
                        {cardTags.map((tag) => (
                            <CourseTag key={tag} variant="subject">
                                {tag}
                            </CourseTag>
                        ))}
                    </div>
                )}

                <h3 className="line-clamp-3 min-h-[66px] text-base font-semibold leading-[21.6px] tracking-[-0.08px] [overflow-wrap:anywhere]">{title}</h3>

                {isHomeworkHelp && (
                    <div className="flex flex-col gap-1 md:gap-2">
                        <CourseCardDetail icon={IconRefreshDot}>{t('courseCard.homeworkHelp.schedule')}</CourseCardDetail>
                        <CourseCardDetail icon={IconTargetArrow}>{t('courseCard.homeworkHelp.grades')}</CourseCardDetail>
                        <CourseCardDetail icon={IconSchool}>{t('courseCard.homeworkHelp.instructors')}</CourseCardDetail>
                    </div>
                )}
                {!isHomeworkHelp && (
                    <div className="flex flex-col gap-1 md:gap-2">
                        {(lectureCount !== undefined || showSeats) && (
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 md:gap-y-2">
                                {lectureCount !== undefined && (
                                    <CourseCardDetail icon={IconRefreshDot}>
                                        {hasStarted ? (
                                            <>
                                                {/* Shorter on mobile so it fits next to the seats */}
                                                <span className="md:hidden">
                                                    {t('courseCard.currentLectureShort', { current: currentLecture, count: lectureCount })}
                                                </span>
                                                <span className="hidden md:inline">
                                                    {t('courseCard.currentLecture', { current: currentLecture, count: lectureCount })}
                                                </span>
                                            </>
                                        ) : (
                                            t('courseCard.lectures', { count: lectureCount })
                                        )}
                                    </CourseCardDetail>
                                )}
                                {showSeats && (
                                    <CourseCardDetail icon={IconUsersGroup}>
                                        {hasStarted ? t('courseCard.freeSeats', { count: freeSeats }) : t('courseCard.seats', { count: maxParticipants })}
                                    </CourseCardDetail>
                                )}
                            </div>
                        )}
                        {gradeRange && <CourseCardDetail icon={IconTargetArrow}>{gradeRange}</CourseCardDetail>}
                        {instructors.length > 0 && (
                            <CourseCardDetail icon={IconSchool} truncate>
                                {instructors.join(', ')}
                            </CourseCardDetail>
                        )}
                    </div>
                )}
            </div>
        </article>
    );
};
