import * as React from 'react';
import * as TogglePrimitive from '@radix-ui/react-toggle';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/Tailwind';

const toggleVariants = cva(
    'group inline-flex items-center justify-center rounded-md text-form font-medium transition-colors hover:bg-muted hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground',
    {
        variants: {
            variant: {
                default: 'hover:bg-accent hover:text-accent-foreground',
                outline: 'border border-input data-[state=on]:border-primary-light bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground',
                'outline-primary': 'border border-primary text-primary bg-transparent hover:bg-accent hover:text-accent-foreground',
                'outline-primary-green':
                    'border border-primary-light text-primary bg-transparent hover:bg-primary-lighter hover:border-accent-dark hover:text-accent-foreground data-[state=on]:bg-green-50 data-[state=on]:border-green-500',
                'outline-accent':
                    'border border-primary-light text-primary bg-transparent hover:bg-primary-lighter hover:border-accent-dark hover:text-accent-foreground data-[state=on]:bg-accent data-[state=on]:border-primary-light',
                white: 'bg-white data-[state=on]:border-primary',
                primary:
                    'border border-gray-300 text-primary bg-transparent hover:bg-accent hover:text-accent-foreground data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:border-primary',
                'white-primary':
                    'text-primary bg-white border border-white hover:text-primary hover:bg-accent-dark hover:border-primary-lighter data-[state=on]:border-primary-light data-[state=on]:bg-accent-dark data-[state=on]:text-primary transition-colors duration-300',
                pill: 'shrink-0 whitespace-nowrap rounded-full border border-accent-dark bg-white text-primary hover:bg-primary-lighter hover:text-primary data-[state=on]:border-primary-light data-[state=on]:bg-primary-lighter data-[state=on]:text-primary',
                filter: 'shrink-0 gap-1 whitespace-nowrap border border-accent-dark bg-white text-primary hover:bg-primary-lighter hover:text-primary data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-white',
            },
            size: {
                xs: 'h-7 px-2',
                default: 'h-9 px-3',
                sm: 'h-8 px-2',
                lg: 'h-10 px-3',
                xl: 'h-10 px-4',
                '2xl': 'w-[280px] h-[100px] text-medium gap-[10px]',
            },
        },
        defaultVariants: {
            variant: 'default',
            size: 'default',
        },
    }
);

export type ToggleVariants = VariantProps<typeof toggleVariants>;

const Toggle = React.forwardRef<React.ElementRef<typeof TogglePrimitive.Root>, React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root> & ToggleVariants>(
    ({ className, variant, size, ...props }, ref) => <TogglePrimitive.Root ref={ref} className={cn(toggleVariants({ variant, size, className }))} {...props} />
);

export { Toggle, toggleVariants };
