import { DateTime } from 'luxon';
import { useTranslation } from 'react-i18next';
import { BaseModalProps, Modal, ModalTitle } from '@/components/Modal';
import { Button } from '@/components/Button';
import { HOLIDAY_APPOINTMENTS_UNTIL } from '@/config';

const holidayAppointmentsUntil = HOLIDAY_APPOINTMENTS_UNTIL ? DateTime.fromISO(HOLIDAY_APPOINTMENTS_UNTIL) : null;

export const isHolidayAppointmentsNoticeActive = () => !!holidayAppointmentsUntil?.isValid && DateTime.now() < holidayAppointmentsUntil;

export const HolidayAppointmentsModal = ({ isOpen, onOpenChange }: BaseModalProps) => {
    const { t, i18n } = useTranslation();
    const date = holidayAppointmentsUntil?.setLocale(i18n.language).toLocaleString({ day: 'numeric', month: 'long' });

    return (
        <Modal size="sm" isOpen={isOpen} onOpenChange={onOpenChange} className="rounded-md border-gray-300 text-primary">
            <div className="flex flex-col items-center gap-10">
                <div className="flex w-full flex-col items-center gap-4">
                    <ModalTitle className="text-center text-xl leading-[32px] tracking-[-0.125px]">
                        {t('registration.steps.bookAppointment.holidayNotice.title')}
                    </ModalTitle>
                    <span aria-hidden className="text-[64px] leading-[64px]">
                        🎄
                    </span>
                    <p className="w-full whitespace-pre-line text-base leading-[24px] md:text-center">
                        {t('registration.steps.bookAppointment.holidayNotice.description', { date })}
                    </p>
                </div>
                <Button className="w-full md:w-auto" onClick={() => onOpenChange(false)}>
                    {t('registration.steps.bookAppointment.holidayNotice.button')}
                </Button>
            </div>
        </Modal>
    );
};
