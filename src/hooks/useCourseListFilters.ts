import { useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Course_Subject_Enum } from '@/gql/graphql';
import { COURSE_CATEGORY_FILTERS, CourseCategoryFilterValue } from '@/components/course/CourseCategoryFilter';

const SUBJECTS = Object.values(Course_Subject_Enum) as string[];

/**
 * Whether the subject filter is shown for a category. Not for all topics, where the list would be too long to be useful,
 * and not for German courses, as they all share the same subject.
 */
export const hasSubjectFilter = (category: CourseCategoryFilterValue) => category !== 'all' && category !== 'language';

/**
 * The tab, category and subjects of a course list, kept in the URL (e.g. `?tab=mine&category=revision&subjects=Mathematik`)
 * so they are restored when the user comes back from a course page, reloads or opens a shared link.
 * Default values are left out of the URL. Changing a filter replaces the history entry, so going back skips the filter changes.
 */
export const useCourseListFilters = <Tab extends string>(tabs: readonly Tab[]) => {
    const [searchParams, setSearchParams] = useSearchParams();

    const tabParam = searchParams.get('tab');
    const tab = tabs.find((it) => it === tabParam) ?? tabs[0];
    const categoryParam = searchParams.get('category');
    const category: CourseCategoryFilterValue =
        categoryParam && categoryParam in COURSE_CATEGORY_FILTERS ? (categoryParam as CourseCategoryFilterValue) : 'all';
    // Ignored without a subject filter, e.g. when it's left over in a shared link
    const subjects = !hasSubjectFilter(category)
        ? []
        : ((searchParams.get('subjects')?.split(',') ?? []).filter((it) => SUBJECTS.includes(it)) as Course_Subject_Enum[]);

    const update = (next: { tab: Tab; category: CourseCategoryFilterValue; subjects: Course_Subject_Enum[] }) => {
        const params = new URLSearchParams(searchParams);
        const set = (key: string, value: string | undefined) => (value ? params.set(key, value) : params.delete(key));
        set('tab', next.tab !== tabs[0] ? next.tab : undefined);
        set('category', next.category !== 'all' ? next.category : undefined);
        set('subjects', next.subjects.length ? next.subjects.join(',') : undefined);
        setSearchParams(params, { replace: true });
    };

    return {
        tab,
        category,
        subjects,
        // A different tab or category starts with no subjects selected, as their subjects differ
        setTab: (value: Tab) => update({ tab: value, category: 'all', subjects: [] }),
        setCategory: (value: CourseCategoryFilterValue) => update({ tab, category: value, subjects: [] }),
        setSubjects: (value: Course_Subject_Enum[]) => update({ tab, category, subjects: value }),
    };
};

type SubjectCounts = { subject: Course_Subject_Enum; count: number }[];

/**
 * The subject counts for the subject filter. While new results load, the list keeps showing the previous ones,
 * but their subjects belong to the previous tab or category, so those are only reused when just the selected subjects changed.
 * @param filtersKey The filters the subjects depend on, e.g. the tab and category
 * @param current The subject counts of the current query, undefined while it loads
 */
export const useSubjectCounts = (filtersKey: string, current: SubjectCounts | undefined) => {
    const loaded = useRef<{ filtersKey: string; subjectCounts: SubjectCounts }>();
    if (current) loaded.current = { filtersKey, subjectCounts: current };
    return loaded.current?.filtersKey === filtersKey ? loaded.current.subjectCounts : [];
};
