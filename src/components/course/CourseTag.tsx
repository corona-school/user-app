import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/Tailwind';

const courseTagVariants = cva('inline-flex h-6 w-fit shrink-0 items-center justify-center whitespace-nowrap text-subtle leading-2 font-normal', {
    variants: {
        variant: {
            /** Course category, e.g. "Nachhilfe-Kurs" */
            category: 'rounded-md bg-primary px-2 text-white',
            /** Subject or topic, e.g. "Mathe" */
            subject: 'rounded-[4px] bg-white px-[7px] text-primary',
        },
    },
    defaultVariants: {
        variant: 'subject',
    },
});

interface CourseTagProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof courseTagVariants> {}

export const CourseTag = ({ variant, className, ...props }: CourseTagProps) => {
    return <span className={cn(courseTagVariants({ variant }), className)} {...props} />;
};
