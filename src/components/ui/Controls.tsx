import {
  forwardRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  type ReactNode,
} from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  icon?: ReactNode
  /** Stretch to the full width of its container (mobile-friendly CTAs). */
  block?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-[0_4px_12px_rgba(109,40,217,0.18)] hover:from-violet-700 hover:to-indigo-700 hover:shadow-[0_6px_16px_rgba(109,40,217,0.25)] active:scale-[0.98] disabled:from-violet-300 disabled:to-indigo-300 disabled:shadow-none',

  secondary:
    'border border-violet-200 bg-white text-violet-700 shadow-sm hover:border-violet-300 hover:bg-violet-50 hover:text-violet-800 active:scale-[0.98]',

  ghost:
    'text-ink-600 hover:bg-violet-50 hover:text-violet-700 active:scale-[0.98]',

  danger:
    'bg-rose-600 text-white shadow-[0_4px_12px_rgba(225,29,72,0.15)] hover:bg-rose-700 active:bg-rose-800 active:scale-[0.98]',

  success:
    'bg-emerald-600 text-white shadow-[0_4px_12px_rgba(5,150,105,0.15)] hover:bg-emerald-700 active:bg-emerald-800 active:scale-[0.98]',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 rounded-lg px-3 text-[13px]',
  md: 'h-10 rounded-xl px-4 text-sm',
  lg: 'h-11 rounded-xl px-5 text-sm',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, icon, block, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60',
        block ? 'w-full' : 'w-fit',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...rest}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : (
        icon
      )}
      {children}
    </button>
  )
})

interface FieldShellProps {
  label: string
  htmlFor?: string
  hint?: string
  required?: boolean
  children: ReactNode
}

export function Field({ label, htmlFor, hint, required, children }: FieldShellProps) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={htmlFor}
        className="block text-[13px] font-semibold leading-5 text-ink-700"
      >
        {label}{' '}
        {required && (
          <span className="font-medium text-rose-500" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {children}

      {hint && (
        <p className="text-xs leading-5 text-ink-500">
          {hint}
        </p>
      )}
    </div>
  )
}

const controlClasses =
  'w-full rounded-xl border border-violet-100 bg-white px-3.5 text-sm text-ink-800 placeholder:text-ink-400 shadow-[0_2px_8px_rgba(30,41,59,0.025)] outline-none transition-all duration-200 hover:border-violet-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...rest }, ref) {
    return (
      <input
        ref={ref}
        className={cn(controlClasses, 'h-11', className)}
        {...rest}
      />
    )
  },
)

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...rest }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        controlClasses,
        'min-h-[6.5rem] py-3 leading-relaxed',
        className,
      )}
      {...rest}
    />
  )
})

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(function Select({ className, children, ...rest }, ref) {
  return (
    <div className={cn('relative', className)}>
      <select
        ref={ref}
        className={cn(
          controlClasses,
          'h-11 w-full appearance-none pr-10',
          'bg-[url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%237c3aed%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat',
        )}
        {...rest}
      >
        {children}
      </select>
    </div>
  )
})