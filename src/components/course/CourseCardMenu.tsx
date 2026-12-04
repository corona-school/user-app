import { IconCopyPlus, IconDots, IconPencil, IconTrash } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/Dropdown';

export interface CourseCardMenuProps {
    onDuplicate?: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
}

export const hasCourseCardMenuActions = ({ onDuplicate, onEdit, onDelete }: CourseCardMenuProps) => !!(onDuplicate || onEdit || onDelete);

export const CourseCardMenu = ({ onDuplicate, onEdit, onDelete }: CourseCardMenuProps) => {
    const { t } = useTranslation();

    return (
        // Prevent clicks inside the menu from triggering the card's onClick
        <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                    <Button variant="none" className="size-9 rounded-full bg-black/20 p-0 text-white backdrop-blur-[2px] hover:bg-black/40 active:bg-black/60">
                        <IconDots size={20} className="tabler-icon-thick" />
                        <span className="sr-only">{t('course.actions.menu')}</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    {onDuplicate && (
                        <DropdownMenuItem onClick={onDuplicate}>
                            <IconCopyPlus />
                            {t('courseCard.actions.duplicate')}
                        </DropdownMenuItem>
                    )}
                    {onEdit && (
                        <DropdownMenuItem onClick={onEdit}>
                            <IconPencil />
                            {t('courseCard.actions.edit')}
                        </DropdownMenuItem>
                    )}
                    {onDelete && (
                        <DropdownMenuItem className="text-destructive focus:bg-destructive-lighter focus:text-destructive" onClick={onDelete}>
                            <IconTrash />
                            {t('courseCard.actions.delete')}
                        </DropdownMenuItem>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
};
