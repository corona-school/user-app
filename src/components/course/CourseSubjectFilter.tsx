import { useMemo } from 'react';
import { IconCheck } from '@tabler/icons-react';
import { Course_Subject_Enum } from '@/gql/graphql';
import { Toggle } from '@/components/Toggle';
import { getSubjectLabel } from './courseCardHelpers';

interface CourseSubjectFilterProps {
    // Number of courses per subject, as returned by subcoursesForUser
    subjectCounts: { subject: Course_Subject_Enum; count: number }[];
    value: Course_Subject_Enum[];
    onChange: (value: Course_Subject_Enum[]) => void;
}

/**
 * Multiple choice subject badges with their course count. Scrolls horizontally on mobile, wraps on desktop
 */
export const CourseSubjectFilter = ({ subjectCounts, value, onChange }: CourseSubjectFilterProps) => {
    const subjects = useMemo(
        () =>
            subjectCounts
                .map(({ subject, count }) => ({ subject, count, label: getSubjectLabel(subject) }))
                .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
        [subjectCounts]
    );

    if (!subjects.length) return null;

    const toggle = (subject: Course_Subject_Enum) => onChange(value.includes(subject) ? value.filter((it) => it !== subject) : [...value, subject]);

    return (
        <div className="-mx-4 flex gap-1 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            {subjects.map(({ subject, count, label }) => {
                const isSelected = value.includes(subject);
                return (
                    <Toggle key={subject} variant="filter" size="xs" pressed={isSelected} onPressedChange={() => toggle(subject)}>
                        {isSelected && <IconCheck aria-hidden size={16} className="tabler-icon-thick" />}
                        {label}
                        <span className="text-primary-light">{count}</span>
                    </Toggle>
                );
            })}
        </div>
    );
};
