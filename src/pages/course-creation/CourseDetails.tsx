import React, { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { RadioGroup, RadioGroupItem } from '@/components/RadioGroup';
import { Course_Category_Enum, Course_Coursestate_Enum } from '@/gql/graphql';
import { Label } from '@/components/Label';
import { Input } from '@/components/Input';
import { TextArea } from '@/components/TextArea';
import Dropzone, { FileItem } from '@/components/Dropzone';
import { Slider } from '@/components/Slider';
import { SUBJECTS_MINOR, SUBJECTS_RARE } from '@/types/subject';
import { useQuery } from '@apollo/client';
import { gql } from '@/gql';
import { getGradeLabel } from '@/Utility';
import { Typography } from '@/components/Typography';
import { InfoTooltipButton } from '@/components/Tooltip';
import { LFSubCourse } from '@/types/lernfair/Course';
import CenterLoadingSpinner from '@/components/CenterLoadingSpinner';
import CourseInstructors from '@/pages/course-creation/CourseInstructors';
import { Toggle } from '@/components/Toggle';
import { cn } from '@/lib/Tailwind';
import { useUserType } from '@/hooks/useApollo';
import { Alert } from '@/components/Alert';
import { IconInfoCircleFilled, IconLockFilled } from '@tabler/icons-react';

// Above this many grades the course creator is told that a narrower range works better
const MAX_RECOMMENDED_GRADES = 3;

const TAGS_QUERY = gql(`
    query GetCourseTags($category: String!) {
        courseTags(category: $category) {
            id
            name
        }
    }
`);

const SUBJECTS = ['Deutsch', 'Englisch', 'Mathematik', ...SUBJECTS_MINOR, ...SUBJECTS_RARE];

interface Props {
    subcourse: LFSubCourse;
    setSubcourse: Dispatch<SetStateAction<LFSubCourse>>;
    pickedPhoto: FileItem | null | undefined;
    setPickedPhoto: Dispatch<SetStateAction<FileItem | null | undefined>>;
    errors: string[];
}

const PREDEFINED_PARTICIPANTS = [5, 10, 20, 30, 40, 50, 100];

const CourseDetails: React.FC<Props> = ({ subcourse, setSubcourse, pickedPhoto, setPickedPhoto, errors }) => {
    const { t } = useTranslation();
    const userType = useUserType();

    // Once a course is approved, students can no longer change its content (title, description, image, category, subject/tags).
    // Homework help courses are the only exception.
    const isContentLocked =
        userType === 'student' &&
        (subcourse.course.courseState === Course_Coursestate_Enum.Allowed || subcourse.course.courseState === Course_Coursestate_Enum.Cancelled) &&
        subcourse.course.category !== Course_Category_Enum.HomeworkHelp;

    const [draftMaxParticipantCount, setDraftMaxParticipantCount] = useState<string>(
        subcourse.maxParticipants && PREDEFINED_PARTICIPANTS.includes(subcourse.maxParticipants) ? subcourse.maxParticipants.toString() : 'custom'
    );
    const [customMaxAttendees, setCustomMaxAttendees] = useState<number>(subcourse.maxParticipants ?? 100);

    const { data, loading: tagsLoading } = useQuery(TAGS_QUERY, { variables: { category: subcourse.course.category } });

    useEffect(() => {
        if (draftMaxParticipantCount === 'custom') {
            setSubcourse((s) => ({ ...s, maxParticipants: customMaxAttendees }));
        } else {
            setSubcourse((s) => ({ ...s, maxParticipants: parseInt(draftMaxParticipantCount, 10) }));
        }
    }, [draftMaxParticipantCount, customMaxAttendees, setSubcourse]);

    const gradeCount = subcourse.maxGrade! - subcourse.minGrade! + 1;

    return (
        <>
            <Typography variant="h5">{t('course.CourseDate.step.general')}</Typography>
            {isContentLocked && (
                <Alert variant="warning" icon={<IconLockFilled size={20} />} className="max-w-[520px]">
                    <span className="leading-[18px]">
                        <Trans
                            i18nKey="course.CourseDate.form.contentLockedAfterApproval"
                            components={{
                                mail: (
                                    <a className="underline" href="mailto:support@lern-fair.de">
                                        Support-Team
                                    </a>
                                ),
                            }}
                        />
                    </span>
                </Alert>
            )}
            {/*Don't allow homework help courses to change category, as they cannot change it back (hidden category)*/}
            {subcourse.course.category !== Course_Category_Enum.HomeworkHelp && (
                <div className="flex flex-col gap-2.5">
                    <Label htmlFor="courseCategory">{t('course.CourseDate.form.courseCategory')}</Label>
                    <RadioGroup
                        id="courseCategory"
                        disabled={isContentLocked}
                        value={subcourse.course.category}
                        onValueChange={(v) =>
                            setSubcourse((s) => ({ ...s, course: { ...s.course, category: v as Course_Category_Enum, tags: [], subject: '' } }))
                        }
                    >
                        <div className="flex sm:flex-row flex-col gap-5">
                            <div className="flex gap-x-2 items-center">
                                <RadioGroupItem size="sm" id="revision" value={Course_Category_Enum.Revision} />
                                <div className="inline-flex align-baseline gap-1.5">
                                    <Label htmlFor="revision">{t('course.CourseDate.form.revision')}</Label>
                                    <InfoTooltipButton className="size-4" tooltipContent={t('course.CourseDate.form.revisionTooltip')} />
                                </div>
                            </div>
                            <div className="flex gap-x-2 items-center">
                                <RadioGroupItem size="sm" id="language" value={Course_Category_Enum.Language} />
                                <div className="inline-flex align-baseline gap-1.5">
                                    <Label htmlFor="language">{t('course.CourseDate.form.language')}</Label>
                                    <InfoTooltipButton className="size-4" tooltipContent={t('course.CourseDate.form.languageTooltip')} />
                                </div>
                            </div>
                            <div className="flex gap-x-2 items-center">
                                <RadioGroupItem size="sm" id="focus" value={Course_Category_Enum.Focus} />
                                <div className="inline-flex align-baseline gap-1.5">
                                    <Label htmlFor="focus">{t('course.CourseDate.form.focus')}</Label>
                                    <InfoTooltipButton className="size-4" tooltipContent={t('course.CourseDate.form.focusTooltip')} />
                                </div>
                            </div>
                        </div>
                    </RadioGroup>
                </div>
            )}
            <div className="flex  flex-col gap-5">
                <div className="flex-1 flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="courseName" className="required">
                            {t('course.CourseDate.form.courseNameHeadline')}
                        </Label>
                        <Input
                            id="courseName"
                            value={subcourse.course.name}
                            placeholder={t('course.CourseDate.form.courseNamePlaceholder')}
                            onChange={(e) => setSubcourse((s) => ({ ...s, course: { ...s.course, name: e.target.value } }))}
                            disabled={isContentLocked}
                            className="w-full"
                            errorMessage={errors.includes('course-name') ? t('course.error.course-name') : undefined}
                            errorMessageClassName="error"
                            maxLength={85}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5 h-[80%] min-h-48">
                        <Label htmlFor="description" className="required">
                            {t('course.CourseDate.form.descriptionLabel')}
                        </Label>
                        <TextArea
                            id="description"
                            value={subcourse.course.description}
                            placeholder={t('course.CourseDate.form.descriptionPlaceholder')}
                            onChange={(e) => setSubcourse((s) => ({ ...s, course: { ...s.course, description: e.target.value } }))}
                            disabled={isContentLocked}
                            className="resize-none h-full flex-grow w-full"
                            errorMessage={errors.includes('description') ? t('course.error.description') : undefined}
                            errorMessageClassName="error"
                        />
                    </div>
                </div>
                <div className="flex-1 flex flex-col gap-8">
                    <div className="flex flex-col gap-2.5">
                        <div className="inline-flex align-baseline gap-1.5">
                            <Label>{t('course.CourseDate.step.attendees')}</Label>
                            <InfoTooltipButton className="size-4" tooltipContent={t('course.CourseDate.form.maxMembersTooltip')} />
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            {PREDEFINED_PARTICIPANTS.map((item) => (
                                <Toggle
                                    key={item}
                                    variant="primary"
                                    pressed={draftMaxParticipantCount === item.toString()}
                                    onPressedChange={() => setDraftMaxParticipantCount(item.toString())}
                                >
                                    {item}
                                </Toggle>
                            ))}
                            <Toggle
                                pressed={draftMaxParticipantCount === 'custom'}
                                variant="primary"
                                onPressedChange={() => setDraftMaxParticipantCount('custom')}
                            >
                                {t('course.CourseDate.form.customMembersCount')}
                            </Toggle>
                        </div>
                        {draftMaxParticipantCount === 'custom' && (
                            <div className="w-full flex items-center gap-2.5">
                                <Slider value={[customMaxAttendees]} onValueChange={(v) => setCustomMaxAttendees(v[0])} />
                                <span className="w-8 text-center">{customMaxAttendees}</span>
                            </div>
                        )}
                    </div>

                    {/*Subject selection for revision courses*/}
                    {subcourse.course.category === Course_Category_Enum.Revision && (
                        <div className="flex flex-col gap-2.5">
                            <div className="inline-flex align-baseline gap-1.5">
                                <Label className="required">{t('course.CourseDate.form.courseSubjectLabel')}</Label>
                                <InfoTooltipButton className="size-4" tooltipContent={t('course.CourseDate.form.courseSubjectTooltip')} />
                            </div>
                            <div className="flex gap-2.5 flex-wrap">
                                {SUBJECTS.map((s) => (
                                    <Toggle
                                        key={s}
                                        pressed={s === subcourse.course.subject}
                                        disabled={isContentLocked}
                                        variant="primary"
                                        onPressedChange={() => setSubcourse((sc) => ({ ...sc, course: { ...sc.course, subject: s } }))}
                                    >
                                        {t(`lernfair.subjects.${s}` as unknown as TemplateStringsArray)}
                                    </Toggle>
                                ))}
                            </div>
                            {errors.includes('subject') && (
                                <Typography variant="sm" className={cn('text-destructive text-[12px] px-1 min-h-5 leading-1 error')}>
                                    {t('course.error.subject')}
                                </Typography>
                            )}
                        </div>
                    )}

                    {/*Tag selection for non-revision courses*/}
                    {subcourse.course.category &&
                        subcourse.course.category !== Course_Category_Enum.Revision &&
                        subcourse.course.category !== Course_Category_Enum.HomeworkHelp && (
                            <div className="flex flex-col gap-2.5">
                                <div className="inline-flex align-baseline gap-1.5">
                                    <Label>{t('course.CourseDate.form.tagsLabel')}</Label>
                                    <InfoTooltipButton className="size-4" tooltipContent={t('course.CourseDate.form.tagsTooltip')} />
                                </div>
                                <div className="flex gap-2.5 flex-wrap">
                                    {tagsLoading && <CenterLoadingSpinner />}
                                    {data?.courseTags.map((tag) => (
                                        <Toggle
                                            key={tag.id}
                                            variant="primary"
                                            pressed={subcourse.course.tags?.some((x) => x.id === tag.id)}
                                            disabled={isContentLocked}
                                            onPressedChange={() => {
                                                if (subcourse.course.tags?.some((x) => x.id === tag.id)) {
                                                    setSubcourse((s) => ({
                                                        ...s,
                                                        course: { ...s.course, tags: subcourse.course.tags?.filter((t) => t.id !== tag.id) },
                                                    }));
                                                } else {
                                                    setSubcourse((s) => ({ ...s, course: { ...s.course, tags: [...subcourse.course.tags!, tag] } }));
                                                }
                                            }}
                                        >
                                            {tag.name}
                                        </Toggle>
                                    ))}
                                </div>
                            </div>
                        )}

                    {/*  Grade selection  */}
                    <div className="flex flex-col gap-2.5 max-w-[668px]">
                        <Label>{t('course.CourseDate.form.detailsContent')}</Label>
                        <Label htmlFor="gradeSlider">
                            {t('course.CourseDate.form.classRange', {
                                minRange: getGradeLabel(subcourse.minGrade!),
                                maxRange: getGradeLabel(subcourse.maxGrade!),
                            })}
                        </Label>
                        <Slider
                            id="gradeSlider"
                            min={1}
                            max={14}
                            value={[subcourse.minGrade!, subcourse.maxGrade!]}
                            onValueChange={(range) => setSubcourse((s) => ({ ...s, minGrade: range[0], maxGrade: range[1] }))}
                        />
                        {gradeCount > MAX_RECOMMENDED_GRADES && (
                            <Alert
                                variant="amber"
                                icon={<IconInfoCircleFilled size={20} />}
                                title={t('course.CourseDate.form.wideGradeRange.title')}
                                className="mt-2 w-full text-amber-800"
                            >
                                {t('course.CourseDate.form.wideGradeRange.description', { grades: gradeCount })}
                            </Alert>
                        )}
                        {errors.includes('grade-range') && (
                            <Typography variant="sm" className="text-red-500 error">
                                {t('course.error.grade-range')}
                            </Typography>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-5">
                <div className="flex flex-1 flex-col gap-2.5 max-w-[464px]">
                    <div className="inline-flex align-baseline gap-1.5">
                        <Label>{t('course.CourseDate.form.coursePhotoLabel')}</Label>
                        <InfoTooltipButton className="size-4" tooltipContent={t('course.CourseDate.form.coursePhotoTooltip')} />
                    </div>
                    <Dropzone
                        disabled={isContentLocked}
                        onUpload={(file) => setPickedPhoto && setPickedPhoto(file)}
                        file={pickedPhoto === undefined ? (subcourse.course.image?.default ? undefined : subcourse.course.image?.url) : pickedPhoto}
                    />
                </div>

                <div className="flex-1 max-w-[464px]">
                    <CourseInstructors subcourse={subcourse} setSubcourse={setSubcourse} />
                </div>
            </div>
        </>
    );
};

export default CourseDetails;
