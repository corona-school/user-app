import { useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import { IconCheck, IconInfoCircleFilled } from '@tabler/icons-react';
import { gql } from '@/gql';
import { Course_Category_Enum, Course_Subject_Enum } from '@/gql/graphql';
import WithNavigation from '@/components/WithNavigation';
import NotificationAlert from '@/components/notifications/NotificationAlert';
import AsNavigationItem from '@/components/AsNavigationItem';
import CenterLoadingSpinner from '@/components/CenterLoadingSpinner';
import SwitchLanguageButton from '@/components/SwitchLanguageButton';
import { Breadcrumb } from '@/components/Breadcrumb';
import { Typography } from '@/components/Typography';
import { Tabs, TabsList, TabsTrigger } from '@/components/Panels';
import { CourseCard } from '@/components/course/CourseCard';
import { Toggle } from '@/components/Toggle';
import {
    formatGradeRange,
    getCourseStatuses,
    getCourseSubjectLabel,
    getCurrentLecture,
    getSeatsLeft,
    getSubjectLabel,
} from '@/components/course/courseCardHelpers';
import { usePageTitle } from '@/hooks/usePageTitle';

const query = gql(`
    query PupilSubcourseOverview($categories: [course_category_enum!], $subjects: [course_subject_enum!], $grade: Int, $onlyKnown: Boolean) {
        me {
            pupil {
                gradeAsInt
                canJoinSubcourses {
                    allowed
                    reason
                    limit
                }
            }
        }
        subcoursesForUser(categories: $categories, subjects: $subjects, grade: $grade, onlyKnown: $onlyKnown) {
            total
            subjectCounts {
                subject
                count
            }
            subcourses(take: 50) {
                id
                minGrade
                maxGrade
                cancelled
                published
                isParticipant
                isOnWaitingList
                joinAfterStart
                maxParticipants
                participantsCount
                instructors {
                    firstname
                    lastname
                }
                firstLecture {
                    start
                    duration
                }
                nextLecture {
                    start
                    duration
                }
                lectures {
                    start
                    duration
                }
                course {
                    name
                    image {
                        url
                    }
                    category
                    subject
                    tags {
                        name
                    }
                    courseState
                }
            }
        }
    }
`);

type CourseFilter = 'all' | 'myGrade' | 'joined';
type CategoryFilter = 'all' | 'focus' | 'language' | 'revision' | 'homework_help';

const CATEGORY_FILTERS: Record<CategoryFilter, Course_Category_Enum[] | undefined> = {
    all: undefined,
    focus: [Course_Category_Enum.Focus],
    language: [Course_Category_Enum.Language],
    revision: [Course_Category_Enum.Revision],
    homework_help: [Course_Category_Enum.HomeworkHelp],
};

const PupilGroup = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    usePageTitle('Schüler Gruppe');

    const [courseFilter, setCourseFilter] = useState<CourseFilter>('all');
    const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
    const [subjectFilters, setSubjectFilters] = useState<Course_Subject_Enum[]>([]);
    const [grade, setGrade] = useState<number>();

    const { data: currentData, previousData } = useQuery(query, {
        variables: {
            categories: CATEGORY_FILTERS[categoryFilter],
            subjects: subjectFilters.length ? subjectFilters : undefined,
            grade: courseFilter === 'myGrade' ? grade : undefined,
            onlyKnown: courseFilter === 'joined' || undefined,
        },
        onCompleted: (data) => setGrade(data.me.pupil?.gradeAsInt ?? undefined),
    });
    // Keep showing the previous results while the filters are being applied
    const data = currentData ?? previousData;

    const enrollmentLimit = data?.me.pupil?.canJoinSubcourses.limit;
    const subcourses = data?.subcoursesForUser.subcourses ?? [];
    const subjects = useMemo(
        () =>
            (data?.subcoursesForUser.subjectCounts ?? [])
                .map(({ subject, count }) => ({ subject, count, label: getSubjectLabel(subject) }))
                .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
        [data]
    );

    const handleOnCourseFilterChange = (value: string) => {
        setCourseFilter(value as CourseFilter);
        setCategoryFilter('all');
        setSubjectFilters([]);
    };

    const handleOnCategoryFilterChange = (value: CategoryFilter) => {
        setCategoryFilter(value);
        setSubjectFilters([]);
    };

    const toggleSubjectFilter = (subject: Course_Subject_Enum) => {
        setSubjectFilters((prev) => (prev.includes(subject) ? prev.filter((it) => it !== subject) : [...prev, subject]));
    };

    return (
        <AsNavigationItem path="group">
            <WithNavigation
                headerTitle={t('matching.group.pupil.header')}
                headerLeft={
                    <div className="flex items-center">
                        <SwitchLanguageButton />
                        <NotificationAlert />
                    </div>
                }
            >
                {!data && <CenterLoadingSpinner />}
                {data && (
                    <div className="mx-auto mb-4 flex w-full max-w-[1040px] flex-col">
                        <Breadcrumb />
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-col gap-4">
                                <div className="flex flex-col justify-between gap-2 md:flex-row md:items-start">
                                    <Typography variant="h2" as="h1">
                                        {t('matching.group.pupil.header')}
                                    </Typography>
                                    {!!enrollmentLimit && (
                                        <div className="flex w-fit items-center gap-2 rounded-xl bg-amber-100 p-2 text-primary">
                                            <IconInfoCircleFilled aria-hidden size={20} className="shrink-0" />
                                            <Typography variant="sm" className="text-subtle">
                                                {t('matching.group.pupil.enrollmentLimit', { count: enrollmentLimit })}
                                            </Typography>
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-col gap-2">
                                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
                                        <Tabs value={courseFilter} onValueChange={handleOnCourseFilterChange}>
                                            <TabsList className="h-10 w-[369px] max-w-full justify-between rounded-md bg-primary-lighter p-1">
                                                {(['all', 'myGrade', 'joined'] as const).map((filter) => (
                                                    <TabsTrigger
                                                        key={filter}
                                                        value={filter}
                                                        className="h-8 rounded-[3px] px-3 py-1.5 first:flex-1 data-[state=active]:shadow-none"
                                                    >
                                                        {t(`matching.group.pupil.filter.${filter}`)}
                                                    </TabsTrigger>
                                                ))}
                                            </TabsList>
                                        </Tabs>
                                        {courseFilter === 'myGrade' && grade && (
                                            <Typography className="text-subtle leading-6">
                                                <Trans
                                                    i18nKey="matching.group.pupil.grade"
                                                    values={{ grade: formatGradeRange(grade, grade) }}
                                                    components={[<span className="font-semibold" />, <Link to="/change-setting/class" className="underline" />]}
                                                />
                                            </Typography>
                                        )}
                                    </div>
                                    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 md:mx-0 md:px-0">
                                        {(Object.keys(CATEGORY_FILTERS) as CategoryFilter[]).map((category) => (
                                            <Toggle
                                                key={category}
                                                variant="pill"
                                                size="xl"
                                                pressed={categoryFilter === category}
                                                onPressedChange={() => handleOnCategoryFilterChange(category)}
                                            >
                                                {t(`matching.group.pupil.category.${category}`)}
                                            </Toggle>
                                        ))}
                                    </div>
                                    {/* German courses all share the same subject, so filtering by it doesn't help */}
                                    {categoryFilter !== 'language' && subjects.length > 0 && (
                                        <div className="-mx-4 flex gap-1 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
                                            {subjects.map(({ subject, count, label }) => (
                                                <Toggle
                                                    key={subject}
                                                    variant="filter"
                                                    size="xs"
                                                    pressed={subjectFilters.includes(subject)}
                                                    onPressedChange={() => toggleSubjectFilter(subject)}
                                                >
                                                    {subjectFilters.includes(subject) && <IconCheck aria-hidden size={16} className="tabler-icon-thick" />}
                                                    {label}
                                                    <span className="text-primary-light">{count}</span>
                                                </Toggle>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <Typography className="text-detail font-medium leading-[18px]">
                                    {t(`matching.group.pupil.count.${courseFilter}`, { count: data.subcoursesForUser.total })}
                                </Typography>
                                {subcourses.length === 0 && <Typography className="text-subtle">{t('matching.group.pupil.empty')}</Typography>}
                                <div className="flex flex-wrap justify-center gap-4 md:justify-start">
                                    {subcourses.map((subcourse) => {
                                        const subjectLabel = getCourseSubjectLabel(subcourse.course.subject);
                                        return (
                                            <CourseCard
                                                key={subcourse.id}
                                                scrollId={subcourse.id}
                                                title={subcourse.course.name}
                                                image={subcourse.course.image?.url ?? undefined}
                                                statuses={getCourseStatuses(subcourse)}
                                                seatsLeft={getSeatsLeft(subcourse)}
                                                start={subcourse.nextLecture?.start ?? subcourse.firstLecture?.start}
                                                duration={subcourse.nextLecture?.duration ?? subcourse.firstLecture?.duration}
                                                category={subcourse.course.category}
                                                tags={[...(subjectLabel ? [subjectLabel] : []), ...subcourse.course.tags.map((tag) => tag.name)]}
                                                lectureCount={subcourse.lectures.length}
                                                currentLecture={getCurrentLecture(subcourse.lectures)}
                                                participantsCount={subcourse.participantsCount}
                                                maxParticipants={subcourse.maxParticipants}
                                                hideZeroFreeSeats
                                                minGrade={subcourse.minGrade ?? undefined}
                                                maxGrade={subcourse.maxGrade ?? undefined}
                                                instructors={subcourse.instructors.map((instructor) => `${instructor.firstname} ${instructor.lastname}`)}
                                                onClick={() => navigate(`/single-course/${subcourse.id}`)}
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </WithNavigation>
        </AsNavigationItem>
    );
};

export default PupilGroup;
