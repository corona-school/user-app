import { Button } from '@/components/Button';
import { BaseModalProps, Modal, ModalFooter, ModalHeader, ModalTitle } from '@/components/Modal';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GradeSelector } from '@/components/GradeSelector';

interface EditGradeModalProps extends BaseModalProps {
    grade: number;
    onSave: (grade: number) => void;
}

export function EditGradeModal({ grade, onOpenChange, isOpen, onSave }: EditGradeModalProps) {
    const [selectedGrade, setSelectedGrade] = useState(grade);
    const { t } = useTranslation();

    // Start from the current grade each time the modal opens, so a cancelled choice isn't kept
    useEffect(() => {
        if (isOpen) setSelectedGrade(grade);
    }, [isOpen, grade]);

    const handleOnSave = async () => {
        onSave(selectedGrade);
        onOpenChange(false);
    };
    return (
        <Modal onOpenChange={onOpenChange} isOpen={isOpen} size="lg">
            <ModalHeader>
                <ModalTitle>{t('profile.SchoolClass.single.header')}</ModalTitle>
            </ModalHeader>
            <div className="flex justify-center">
                <GradeSelector
                    className="flex flex-wrap justify-center max-w-[576px]"
                    grade={selectedGrade}
                    onGradeChange={setSelectedGrade}
                    toggleConfig={{
                        variant: 'outline-accent',
                        className: 'justify-center w-auto font-semibold h-[40px] px-4',
                    }}
                />
            </div>
            <ModalFooter>
                <Button className="w-full lg:w-fit" variant="outline" onClick={() => onOpenChange(false)}>
                    {t('cancel')}
                </Button>
                <Button className="w-full lg:w-fit" onClick={handleOnSave}>
                    {t('select')}
                </Button>
            </ModalFooter>
        </Modal>
    );
}
