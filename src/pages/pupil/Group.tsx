import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import { IconInfoCircleFilled } from '@tabler/icons-react';
import { gql } from '@/gql';
import { Course_Subject_Enum } from '@/gql/graphql';
import WithNavigation from '@/components/WithNavigation';
import NotificationAlert from '@/components/notifications/NotificationAlert';
import AsNavigationItem from '@/components/AsNavigationItem';
import CenterLoadingSpinner from '@/components/CenterLoadingSpinner';
import SwitchLanguageButton from '@/components/SwitchLanguageButton';
import { Breadcrumb } from '@/components/Breadcrumb';
import { Typography } from '@/components/Typography';
import { Tabs, TabsList, TabsTrigger } from '@/components/Panels';
import { SubcourseCard } from '@/components/course/SubcourseCard';
import { COURSE_CATEGORY_FILTERS, CourseCategoryFilter, CourseCategoryFilterValue } from '@/components/course/CourseCategoryFilter';
import { CourseSubjectFilter } from '@/components/course/CourseSubjectFilter';
import { formatGradeRange } from '@/components/course/courseCardHelpers';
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

const PupilGroup = () => {
    const { t } = useTranslation();
    usePageTitle('Schüler Gruppe');

    const [courseFilter, setCourseFilter] = useState<CourseFilter>('all');
    const [categoryFilter, setCategoryFilter] = useState<CourseCategoryFilterValue>('all');
    const [subjectFilters, setSubjectFilters] = useState<Course_Subject_Enum[]>([]);
    const [grade, setGrade] = useState<number>();

    const { data: currentData, previousData } = useQuery(query, {
        variables: {
            categories: COURSE_CATEGORY_FILTERS[categoryFilter],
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

    const handleOnCourseFilterChange = (value: string) => {
        setCourseFilter(value as CourseFilter);
        setCategoryFilter('all');
        setSubjectFilters([]);
    };

    const handleOnCategoryFilterChange = (value: CourseCategoryFilterValue) => {
        setCategoryFilter(value);
        setSubjectFilters([]);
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
                                    <CourseCategoryFilter value={categoryFilter} onChange={handleOnCategoryFilterChange} />
                                    {/* German courses all share the same subject, so filtering by it doesn't help */}
                                    {categoryFilter !== 'language' && (
                                        <CourseSubjectFilter
                                            subjectCounts={data.subcoursesForUser.subjectCounts}
                                            value={subjectFilters}
                                            onChange={setSubjectFilters}
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <Typography className="text-detail font-medium leading-[18px]">
                                    {t(`matching.group.pupil.count.${courseFilter}`, { count: data.subcoursesForUser.total })}
                                </Typography>
                                {subcourses.length === 0 && <Typography className="text-subtle">{t('courseList.empty')}</Typography>}
                                <div className="flex flex-wrap justify-center gap-4 md:justify-start">
                                    {subcourses.map((subcourse) => (
                                        <SubcourseCard key={subcourse.id} subcourse={subcourse} hideZeroFreeSeats />
                                    ))}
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
