import { useTranslation } from 'react-i18next';
import { Course_Category_Enum } from '@/gql/graphql';
import { Toggle } from '@/components/Toggle';

export type CourseCategoryFilterValue = 'all' | 'focus' | 'language' | 'revision' | 'homework_help';

/** The categories each pill sends to subcoursesForUser */
export const COURSE_CATEGORY_FILTERS: Record<CourseCategoryFilterValue, Course_Category_Enum[] | undefined> = {
    all: undefined,
    focus: [Course_Category_Enum.Focus],
    language: [Course_Category_Enum.Language],
    revision: [Course_Category_Enum.Revision],
    homework_help: [Course_Category_Enum.HomeworkHelp],
};

interface CourseCategoryFilterProps {
    value: CourseCategoryFilterValue;
    onChange: (value: CourseCategoryFilterValue) => void;
}

/**
 * Single choice pills to filter the course list by category. Scrolls horizontally on mobile
 */
export const CourseCategoryFilter = ({ value, onChange }: CourseCategoryFilterProps) => {
    const { t } = useTranslation();
    return (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 md:mx-0 md:px-0">
            {(Object.keys(COURSE_CATEGORY_FILTERS) as CourseCategoryFilterValue[]).map((category) => (
                <Toggle key={category} variant="pill" size="xl" pressed={value === category} onPressedChange={() => onChange(category)}>
                    {t(`courseList.category.${category}`)}
                </Toggle>
            ))}
        </div>
    );
};
