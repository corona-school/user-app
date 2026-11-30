import i18next from 'i18next';
import { Course_Coursestate_Enum, Course_Subject_Enum } from '@/gql/graphql';
import { TRAINEE_GRADE } from '@/Utility';
import { courseSubjectToSubject } from '@/types/subject';
import { CourseStatus } from './CourseStatusBadge';

// Seat count at or below which the course is shown as "only a few seats left"
const FEW_SEATS_THRESHOLD = 5;

type Lecture = { start: string; duration: number };

interface SubcourseLike {
    published?: boolean;
    cancelled?: boolean;
    joinAfterStart?: boolean;
    participantsCount?: number;
    maxParticipants?: number;
    lectures?: Lecture[];
    // pupils-only
    isParticipant?: boolean;
    // pupils-only
    isOnWaitingList?: boolean;
    course: { courseState?: Course_Coursestate_Enum };
}

const lectureEnd = (lecture: Lecture) => new Date(lecture.start).getTime() + lecture.duration * 60_000;

const sortLectures = (lectures: Lecture[] = []) => [...lectures].sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());

/**
 * Returns the 1-based number of the lecture that is ongoing or comes next,
 * or undefined if the course has not started yet (or has no lectures).
 */
export const getCurrentLecture = (lectures?: Lecture[], now = Date.now()): number | undefined => {
    const sorted = sortLectures(lectures);
    if (!sorted.length || new Date(sorted[0].start).getTime() > now) return undefined;
    const next = sorted.findIndex((lecture) => lectureEnd(lecture) > now);
    return next === -1 ? sorted.length : next + 1;
};

export const getSeatsLeft = ({ participantsCount = 0, maxParticipants = 0 }: SubcourseLike) => Math.max(maxParticipants - participantsCount, 0);

/** Derives the status badges of a course. Pupils see their registration state instead of the seat availability. */
export const getCourseStatuses = (subcourse: SubcourseLike, now = Date.now()): CourseStatus[] => {
    const { published, cancelled, joinAfterStart, course } = subcourse;

    if (!published) {
        switch (course.courseState) {
            case Course_Coursestate_Enum.Submitted:
                return ['submitted'];
            case Course_Coursestate_Enum.Denied:
                return ['denied'];
            default:
                return ['draft'];
        }
    }

    if (cancelled) return ['cancelled'];

    const lectures = sortLectures(subcourse.lectures);
    if (lectures.length && lectures.every((lecture) => lectureEnd(lecture) <= now)) return ['ended'];

    const statuses: CourseStatus[] = [];
    const hasStarted = lectures.length > 0 && new Date(lectures[0].start).getTime() <= now;
    const seatsLeft = getSeatsLeft(subcourse);

    if (subcourse.isParticipant) statuses.push('joined');
    else if (subcourse.isOnWaitingList) statuses.push('onWaitinglist');
    else if (hasStarted && !joinAfterStart) statuses.push('registrationClosed');
    else if (seatsLeft === 0) statuses.push('full');
    else if (seatsLeft === 1) statuses.push('oneSeatLeft');
    else if (seatsLeft <= FEW_SEATS_THRESHOLD) statuses.push('fewSeatsLeft');
    else statuses.push('seatsAvailable');

    const isLive = lectures.some((lecture) => new Date(lecture.start).getTime() <= now && now < lectureEnd(lecture));
    if (isLive) statuses.push('live');

    return statuses;
};

export const getSubjectLabel = (courseSubject: Course_Subject_Enum): string => {
    const subject = courseSubjectToSubject(courseSubject) ?? courseSubject;
    return i18next.t(`lernfair.subjects.${subject}`);
};

export const getCourseSubjectLabel = (courseSubject?: Course_Subject_Enum | null): string | undefined => {
    // German courses already show the "Deutsch-Kurs" category tag, the subject is not needed in this case
    if (!courseSubject || courseSubject === Course_Subject_Enum.DeutschAlsZweitsprache) return undefined;
    return getSubjectLabel(courseSubject);
};

/** e.g. "8. bis 10. Klasse, in Ausbildung" */
export const formatGradeRange = (minGrade?: number, maxGrade?: number): string | undefined => {
    if (!minGrade || !maxGrade) return undefined;

    const includesTrainees = maxGrade >= TRAINEE_GRADE;
    const lastSchoolGrade = Math.min(maxGrade, TRAINEE_GRADE - 1);
    const trainees = i18next.t('inTraining');

    if (minGrade >= TRAINEE_GRADE) return trainees;

    const schoolGrades =
        minGrade === lastSchoolGrade
            ? i18next.t('courseCard.grade', { grade: minGrade })
            : i18next.t('courseCard.gradeRange', { min: minGrade, max: lastSchoolGrade });

    return includesTrainees ? `${schoolGrades}, ${trainees}` : schoolGrades;
};
