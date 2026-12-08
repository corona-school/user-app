import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useMutation, useQuery } from '@apollo/client';
import { toast } from 'sonner';
import { IconInfoCircleFilled, IconLockFilled } from '@tabler/icons-react';
import { gql } from '@/gql';
import { Learning_Offer_Constraints_Enum } from '@/gql/graphql';
import WithNavigation from '@/components/WithNavigation';
import NotificationAlert from '@/components/notifications/NotificationAlert';
import AsNavigationItem from '@/components/AsNavigationItem';
import CenterLoadingSpinner from '@/components/CenterLoadingSpinner';
import SwitchLanguageButton from '@/components/SwitchLanguageButton';
import { Breadcrumb } from '@/components/Breadcrumb';
import { Typography } from '@/components/Typography';
import { Tabs, TabsList, TabsTrigger } from '@/components/Panels';
import { SubcourseCard } from '@/components/course/SubcourseCard';
import { COURSE_CATEGORY_FILTERS, CourseCategoryFilter } from '@/components/course/CourseCategoryFilter';
import { CourseSubjectFilter } from '@/components/course/CourseSubjectFilter';
import { formatGradeRange } from '@/components/course/courseCardHelpers';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useCourseListFilters } from '@/hooks/useCourseListFilters';
import { EditGradeModal } from '@/modals/EditGradeModal';

const query = gql(`
    query PupilSubcourseOverview($categories: [course_category_enum!], $subjects: [course_subject_enum!], $grade: Int, $onlyKnown: Boolean) {
        me {
            pupil {
                gradeAsInt
                learningOfferConstraints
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

const updateGradeMutation = gql(`
    mutation PupilGroupUpdateGrade($grade: Int!) {
        meUpdate(update: { pupil: { gradeAsInt: $grade } })
    }
`);

const COURSE_FILTERS = ['all', 'myGrade', 'joined'] as const;

const PupilGroup = () => {
    const { t } = useTranslation();
    usePageTitle('Schüler Gruppe');

    const {
        tab: courseFilter,
        setTab: setCourseFilter,
        category: categoryFilter,
        setCategory: setCategoryFilter,
        subjects: subjectFilters,
        setSubjects: setSubjectFilters,
    } = useCourseListFilters(COURSE_FILTERS);
    const [grade, setGrade] = useState<number>();
    const [isEditGradeOpen, setIsEditGradeOpen] = useState(false);
    const [updateGrade] = useMutation(updateGradeMutation);

    // Pupils only join a few courses, so filtering them doesn't help
    const showFilters = courseFilter !== 'joined';

    const { data: currentData, previousData } = useQuery(query, {
        variables: {
            categories: showFilters ? COURSE_CATEGORY_FILTERS[categoryFilter] : undefined,
            subjects: showFilters && subjectFilters.length ? subjectFilters : undefined,
            grade: courseFilter === 'myGrade' ? grade : undefined,
            onlyKnown: courseFilter === 'joined' || undefined,
        },
        onCompleted: (data) => setGrade(data.me.pupil?.gradeAsInt ?? undefined),
    });
    // Keep showing the previous results while the filters are being applied
    const data = currentData ?? previousData;

    const enrollmentLimit = data?.me.pupil?.canJoinSubcourses.limit;
    const onlyDazCourses = !!data?.me.pupil?.learningOfferConstraints.includes(Learning_Offer_Constraints_Enum.OnlyDazCourses);
    const subcourses = data?.subcoursesForUser.subcourses ?? [];

    const handleOnGradeChange = async (newGrade: number) => {
        if (newGrade === grade) return;
        try {
            await updateGrade({ variables: { grade: newGrade } });
            // Changing the grade variable refetches the courses for the new grade
            setGrade(newGrade);
        } catch (error) {
            toast.error(t('error'));
        }
    };

    const handleOnCourseFilterChange = (value: string) => setCourseFilter(value as typeof courseFilter);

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
                    <div className="mb-4 flex w-full max-w-[1040px] flex-col">
                        <Breadcrumb />
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-col gap-4">
                                <div className="flex flex-col justify-between gap-2 md:flex-row md:flex-wrap md:items-start">
                                    <Typography variant="h2" as="h1" className="md:shrink-0">
                                        {t('matching.group.pupil.header')}
                                    </Typography>
                                    {(!!enrollmentLimit || onlyDazCourses) && (
                                        <div className="flex flex-col gap-1 md:items-end">
                                            {!!enrollmentLimit && (
                                                <div className="flex w-fit items-center gap-2 rounded-xl bg-amber-100 p-2 text-primary">
                                                    <IconInfoCircleFilled aria-hidden size={20} className="shrink-0" />
                                                    <Typography variant="sm" className="text-subtle">
                                                        {t('matching.group.pupil.enrollmentLimit', { count: enrollmentLimit })}
                                                    </Typography>
                                                </div>
                                            )}
                                            {onlyDazCourses && (
                                                <div className="flex w-fit items-center gap-2 rounded-xl bg-indigo-50 p-2 text-primary">
                                                    <IconLockFilled aria-hidden size={20} className="shrink-0" />
                                                    <Typography variant="sm" className="text-subtle">
                                                        {t('matching.group.pupil.onlyDazCourses')}
                                                    </Typography>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-col gap-2">
                                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
                                        <Tabs value={courseFilter} onValueChange={handleOnCourseFilterChange}>
                                            <TabsList className="h-10 w-[369px] max-w-full justify-between rounded-md bg-primary-lighter p-1">
                                                {COURSE_FILTERS.map((filter) => (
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
                                                    components={[
                                                        <span className="font-semibold" />,
                                                        <button type="button" onClick={() => setIsEditGradeOpen(true)} className="underline" />,
                                                    ]}
                                                />
                                            </Typography>
                                        )}
                                    </div>
                                    {showFilters && <CourseCategoryFilter value={categoryFilter} onChange={setCategoryFilter} />}
                                    {/* German courses all share the same subject, so filtering by it doesn't help */}
                                    {showFilters && categoryFilter !== 'language' && (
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
                {grade && <EditGradeModal grade={grade} isOpen={isEditGradeOpen} onOpenChange={setIsEditGradeOpen} onSave={handleOnGradeChange} />}
            </WithNavigation>
        </AsNavigationItem>
    );
};

export default PupilGroup;
