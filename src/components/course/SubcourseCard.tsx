import { useNavigate } from 'react-router-dom';
import { Course_Category_Enum, Course_Coursestate_Enum, Course_Subject_Enum } from '@/gql/graphql';
import { CourseCard } from './CourseCard';
import { getCourseStatuses, getCourseSubjectLabel, getCurrentLecture, getSeatsLeft } from './courseCardHelpers';

type Lecture = { start: string; duration: number };

export interface SubcourseCardData {
    id: number;
    published: boolean;
    cancelled: boolean;
    joinAfterStart?: boolean;
    participantsCount: number;
    maxParticipants: number;
    minGrade?: number | null;
    maxGrade?: number | null;
    isParticipant?: boolean;
    isOnWaitingList?: boolean;
    instructors?: { firstname: string; lastname: string }[];
    firstLecture?: Lecture | null;
    nextLecture?: Lecture | null;
    lectures: Lecture[];
    course: {
        name: string;
        image?: { url: string } | null;
        category: Course_Category_Enum;
        subject?: Course_Subject_Enum | null;
        tags?: { name: string }[];
        courseState: Course_Coursestate_Enum;
    };
}

interface SubcourseCardProps {
    subcourse: SubcourseCardData;
    // Pupils don't see the free seats once there are none left
    hideZeroFreeSeats?: boolean;
    // Called before navigating to the course page, e.g. to track the click
    onClick?: () => void;
    onDuplicate?: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
}

/**
 * CourseCard filled from a subcourse, linking to its course page
 */
export const SubcourseCard = ({ subcourse, hideZeroFreeSeats, onClick, onDuplicate, onEdit, onDelete }: SubcourseCardProps) => {
    const navigate = useNavigate();
    const { course } = subcourse;
    const subjectLabel = getCourseSubjectLabel(course.subject);
    const lecture = subcourse.nextLecture ?? subcourse.firstLecture;

    return (
        <CourseCard
            scrollId={subcourse.id}
            title={course.name}
            image={course.image?.url ?? undefined}
            statuses={getCourseStatuses(subcourse)}
            seatsLeft={getSeatsLeft(subcourse)}
            start={lecture?.start}
            duration={lecture?.duration}
            category={course.category}
            tags={[...(subjectLabel ? [subjectLabel] : []), ...(course.tags ?? []).map((tag) => tag.name)]}
            lectureCount={subcourse.lectures.length}
            currentLecture={getCurrentLecture(subcourse.lectures)}
            participantsCount={subcourse.participantsCount}
            maxParticipants={subcourse.maxParticipants}
            hideZeroFreeSeats={hideZeroFreeSeats}
            minGrade={subcourse.minGrade ?? undefined}
            maxGrade={subcourse.maxGrade ?? undefined}
            instructors={(subcourse.instructors ?? []).map((instructor) => `${instructor.firstname} ${instructor.lastname}`)}
            onClick={() => {
                onClick?.();
                navigate(`/single-course/${subcourse.id}`);
            }}
            onDuplicate={onDuplicate}
            onEdit={onEdit}
            onDelete={onDelete}
        />
    );
};
