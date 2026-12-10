import { Box, Stack } from 'native-base';
import { SubcourseCard, SubcourseCardData } from '@/components/course/SubcourseCard';
import HSection from '../../widgets/HSection';

type Props = {
    courseGroups: SubcourseCardData[][];
    titles: string[];
};

/**
 *
 * @prop {Array<Array<Subcourse>>} courseGroups - Multiple course groups to be rendered vertically separated on one page,
 * with one course group being an array of courses in this matrix
 * @prop {Array<string>} titles - Titles for each course group, to be placed at the same index here as the course group
 * in courseGroups
 */
const Subcourses: React.FC<Props> = ({ courseGroups, titles }) => {
    const renderCourseGroup = (subcourses: SubcourseCardData[], title: string, index: number) => {
        return (
            <Box key={index}>
                <HSection scrollable title={title}>
                    {subcourses.map((subcourse) => (
                        <SubcourseCard key={subcourse.id} subcourse={subcourse} />
                    ))}
                </HSection>
            </Box>
        );
    };

    return (
        <Stack space={5}>
            {courseGroups.map((courseGroup, index) => {
                if (courseGroup.length === 0) return null;
                return renderCourseGroup(courseGroup, titles[index], index);
            })}
        </Stack>
    );
};

export default Subcourses;
