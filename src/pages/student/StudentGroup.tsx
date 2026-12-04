import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@apollo/client';
import { useMatomo } from '@jonkoops/matomo-tracker-react';
import { IconLockFilled } from '@tabler/icons-react';
import { gql } from '@/gql';
import { Course_Category_Enum, Course_Coursestate_Enum, Subcourse } from '@/gql/graphql';
import WithNavigation from '@/components/WithNavigation';
import NotificationAlert from '@/components/notifications/NotificationAlert';
import AsNavigationItem from '@/components/AsNavigationItem';
import CenterLoadingSpinner from '@/components/CenterLoadingSpinner';
import SwitchLanguageButton from '@/components/SwitchLanguageButton';
import { Breadcrumb } from '@/components/Breadcrumb';
import { Typography } from '@/components/Typography';
import { Alert } from '@/components/Alert';
import { Tabs, TabsList, TabsTrigger } from '@/components/Panels';
import { SubcourseCard, SubcourseCardData } from '@/components/course/SubcourseCard';
import { CreateCourseCard } from '@/components/course/CreateCourseCard';
import { CourseGuide } from '@/components/course/CourseGuide';
import { COURSE_CATEGORY_FILTERS, CourseCategoryFilter } from '@/components/course/CourseCategoryFilter';
import { CourseSubjectFilter } from '@/components/course/CourseSubjectFilter';
import { getCourseStatuses } from '@/components/course/courseCardHelpers';
import { DuplicateCourseModal } from '@/modals/DuplicateCourseModal';
import { DeleteCourseModal } from '@/modals/DeleteCourseModal';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useCourseListFilters } from '@/hooks/useCourseListFilters';
import { CreateCourseError } from '../CreateCourse';

const COURSE_INFO_URL = 'https://www.lern-fair.de/helfer/gruppen-kurse';

const myCoursesQuery = gql(`
    query StudentCourseOverview {
        me {
            student {
                canCreateCourse {
                    allowed
                    reason
                }
                subcoursesMentoring {
                    id
                    published
                    cancelled
                    participantsCount
                    maxParticipants
                    minGrade
                    maxGrade
                    allowChatContactParticipants
                    allowChatContactProspects
                    groupChatType
                    joinAfterStart
                    canEdit {
                        allowed
                    }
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
                        id
                        courseState
                        name
                        description
                        image {
                            url
                        }
                        category
                        outline
                        allowContact
                        subject
                        tags {
                            id
                            name
                        }
                    }
                }
                subcoursesInstructing {
                    id
                    published
                    cancelled
                    participantsCount
                    maxParticipants
                    minGrade
                    maxGrade
                    allowChatContactParticipants
                    allowChatContactProspects
                    groupChatType
                    joinAfterStart
                    canEdit {
                        allowed
                    }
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
                        id
                        courseState
                        name
                        description
                        image {
                            url
                        }
                        category
                        outline
                        allowContact
                        subject
                        tags {
                            id
                            name
                        }
                    }
                }
            }
        }
    }
`);

const allCoursesQuery = gql(`
    query StudentSubcoursesForUser($categories: [course_category_enum!], $subjects: [course_subject_enum!]) {
        subcoursesForUser(categories: $categories, subjects: $subjects) {
            total
            subjectCounts {
                subject
                count
            }
            subcourses(take: 50) {
                id
                published
                cancelled
                minGrade
                maxGrade
                participantsCount
                maxParticipants
                joinAfterStart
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
                    courseState
                    image {
                        url
                    }
                    category
                    subject
                    tags {
                        name
                    }
                }
            }
        }
    }
`);

const COURSE_FILTERS = ['all', 'mine'] as const;

const isOver = (subcourse: SubcourseCardData) => ['ended', 'cancelled', 'denied'].includes(getCourseStatuses(subcourse)[0]);
const startOf = (subcourse: SubcourseCardData) => new Date((subcourse.nextLecture ?? subcourse.firstLecture)?.start ?? 0).getTime();

const StudentGroup = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { trackEvent } = useMatomo();
    usePageTitle('Helfer Gruppe');

    const {
        tab: courseFilter,
        setTab: setCourseFilter,
        category: categoryFilter,
        setCategory: setCategoryFilter,
        subjects: subjectFilters,
        setSubjects: setSubjectFilters,
    } = useCourseListFilters(COURSE_FILTERS);
    const [courseToDuplicate, setCourseToDuplicate] = useState<Subcourse>();
    const [courseToDelete, setCourseToDelete] = useState<Subcourse>();

    const { data: myData } = useQuery(myCoursesQuery);
    const { data: currentAllData, previousData: previousAllData } = useQuery(allCoursesQuery, {
        variables: {
            categories: COURSE_CATEGORY_FILTERS[categoryFilter],
            subjects: subjectFilters.length ? subjectFilters : undefined,
        },
        skip: courseFilter !== 'all',
    });
    // Keep showing the previous results while the filters are being applied
    const allData = currentAllData ?? previousAllData;

    const student = myData?.me.student;
    const myCourses = useMemo(() => {
        const courses = [...(student?.subcoursesInstructing ?? []), ...(student?.subcoursesMentoring ?? [])].filter(
            (subcourse, index, all) => all.findIndex((it) => it.id === subcourse.id) === index
        );
        // Upcoming courses and drafts first (soonest first), then the past ones (latest first)
        const current = courses.filter((it) => !isOver(it)).sort((a, b) => startOf(a) - startOf(b));
        const past = courses.filter(isOver).sort((a, b) => startOf(b) - startOf(a));
        return [...current, ...past];
    }, [student]);

    const location = useLocation();
    const locationState = location.state as { errors?: CreateCourseError[]; wasEdited?: boolean } | null;
    const hasCreationErrors = (locationState?.errors?.length ?? 0) > 0;
    const showSuccess = !!locationState?.errors && !locationState.errors.some((error) => error === 'course' || error === 'subcourse');

    const handleOnCourseFilterChange = (value: string) => setCourseFilter(value as typeof courseFilter);

    const handleOnCreateCourse = () => {
        trackEvent({
            category: 'matching',
            action: 'click-event',
            name: 'Helfer Matching Gruppen – Kurs erstellen',
            documentTitle: 'Matching Gruppen Lernunterstützung Kurs erstellen',
        });
        navigate('/create-course');
    };

    // The menu actions of a course the helper instructs or mentors
    const getActions = (id: number) => {
        const subcourse = myCourses.find((it) => it.id === id);
        if (!subcourse) return {};
        const { courseState, category } = subcourse.course;
        return {
            onDuplicate: category !== Course_Category_Enum.HomeworkHelp ? () => setCourseToDuplicate(subcourse as Subcourse) : undefined,
            onEdit:
                subcourse.canEdit.allowed && courseState !== Course_Coursestate_Enum.Denied
                    ? () => navigate('/edit-course', { state: { subcourseId: subcourse.id } })
                    : undefined,
            onDelete: courseState === Course_Coursestate_Enum.Created ? () => setCourseToDelete(subcourse as Subcourse) : undefined,
        };
    };

    const isLoading = !myData || (courseFilter === 'all' && !allData);

    return (
        <AsNavigationItem path="group">
            <WithNavigation
                headerTitle={t('matching.group.helper.header')}
                headerLeft={
                    <div className="flex items-center">
                        <SwitchLanguageButton />
                        <NotificationAlert />
                    </div>
                }
            >
                <div className="mx-auto mb-4 flex w-full max-w-[1040px] flex-col">
                    <Breadcrumb />
                    {isLoading && <CenterLoadingSpinner />}
                    {!isLoading && (
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                                <Typography variant="h2" as="h1">
                                    {t('matching.group.helper.header')}
                                </Typography>
                                {!student?.canCreateCourse.allowed && (
                                    <div className="flex w-fit items-center gap-2 rounded-xl bg-indigo-50 p-2 text-primary">
                                        <IconLockFilled aria-hidden size={20} className="shrink-0" />
                                        <Typography variant="sm" className="text-subtle">
                                            {t('matching.group.helper.notInstructor')}{' '}
                                            <a href={COURSE_INFO_URL} target="_blank" rel="noreferrer" className="font-medium underline">
                                                {t('matching.group.helper.moreInfo')}
                                            </a>
                                        </Typography>
                                    </div>
                                )}
                            </div>

                            {showSuccess && (
                                <Alert variant="success">
                                    {locationState?.wasEdited
                                        ? t('matching.group.helper.alert.successfulEditing')
                                        : t('matching.group.helper.alert.successfulCreation')}
                                </Alert>
                            )}
                            {hasCreationErrors &&
                                locationState?.errors?.map((error) => (
                                    <Alert key={error} variant="destructive">
                                        {t(`course.error.${error}`)}
                                    </Alert>
                                ))}

                            <div className="flex flex-col gap-2">
                                <Tabs value={courseFilter} onValueChange={handleOnCourseFilterChange}>
                                    <TabsList className="h-10 w-[349px] max-w-full rounded-md bg-primary-lighter p-1">
                                        {COURSE_FILTERS.map((filter) => (
                                            <TabsTrigger
                                                key={filter}
                                                value={filter}
                                                className="h-8 flex-1 rounded-[3px] px-3 py-1.5 data-[state=active]:shadow-none"
                                            >
                                                {t(`matching.group.helper.filter.${filter}`)}
                                            </TabsTrigger>
                                        ))}
                                    </TabsList>
                                </Tabs>
                                {courseFilter === 'all' && allData && (
                                    <>
                                        <CourseCategoryFilter value={categoryFilter} onChange={setCategoryFilter} />
                                        {/* German courses all share the same subject, so filtering by it doesn't help */}
                                        {categoryFilter !== 'language' && (
                                            <CourseSubjectFilter
                                                subjectCounts={allData.subcoursesForUser.subjectCounts}
                                                value={subjectFilters}
                                                onChange={setSubjectFilters}
                                            />
                                        )}
                                    </>
                                )}
                            </div>

                            {courseFilter === 'all' && allData && (
                                <div className="flex flex-col gap-2">
                                    <Typography className="text-detail font-medium leading-[18px]">
                                        {t('matching.group.helper.count.all', { count: allData.subcoursesForUser.total })}
                                    </Typography>
                                    {allData.subcoursesForUser.subcourses.length === 0 && (
                                        <Typography className="text-subtle">{t('courseList.empty')}</Typography>
                                    )}
                                    <div className="flex flex-wrap justify-center gap-4 md:justify-start">
                                        {allData.subcoursesForUser.subcourses.map((subcourse) => (
                                            <SubcourseCard key={subcourse.id} subcourse={subcourse} {...getActions(subcourse.id)} />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {courseFilter === 'mine' && (
                                <div className="flex flex-col gap-2">
                                    <Typography className="text-detail font-medium leading-[18px]">
                                        {t('matching.group.helper.count.mine', { count: myCourses.length })}
                                    </Typography>
                                    <div className="flex flex-wrap justify-center gap-4 md:justify-start">
                                        {/* On mobile the cards come first, on desktop the create card leads the row */}
                                        <CreateCourseCard
                                            onClick={handleOnCreateCourse}
                                            className={myCourses.length > 0 ? 'order-last md:order-first' : undefined}
                                        />
                                        {myCourses.length === 0 && <CourseGuide />}
                                        {myCourses.map((subcourse) => (
                                            <SubcourseCard key={subcourse.id} subcourse={subcourse} {...getActions(subcourse.id)} />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <DeleteCourseModal isOpen={!!courseToDelete} onOpenChange={(isOpen) => !isOpen && setCourseToDelete(undefined)} subcourse={courseToDelete} />
                <DuplicateCourseModal
                    isOpen={!!courseToDuplicate}
                    onOpenChange={(isOpen) => !isOpen && setCourseToDuplicate(undefined)}
                    subcourse={courseToDuplicate}
                />
            </WithNavigation>
        </AsNavigationItem>
    );
};

export default StudentGroup;
