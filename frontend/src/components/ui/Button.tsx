import { useState, type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  children: ReactNode;
}

const Button = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  children,
  className = '',
  disabled,
  onClick,
  ...props
}: ButtonProps) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!prefersReducedMotion && variant === 'primary') {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const id = Date.now();
      
      setRipples((prev) => [...prev, { x, y, id }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 600);
    }

    if (onClick) {
      onClick(e);
    }
  };

  const baseStyles = 'font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2 relative overflow-hidden';

  const variantStyles = {
    primary: 'bg-[#FF6A3D] text-white hover:bg-[#FF8C61] disabled:bg-[#FF6A3D]/50',
    secondary: 'bg-gray-100 dark:bg-[#1E1F26] text-white hover:bg-gray-200 dark:hover:bg-[#2A2D3A] disabled:bg-gray-100 dark:bg-[#1E1F26]/50',
    ghost: 'bg-transparent text-gray-500 dark:text-[#A1A1AA] hover:bg-gray-100 dark:hover:bg-[#2A2D3A] hover:text-gray-900 dark:hover:text-white disabled:text-gray-500 dark:text-[#A1A1AA]/50',
    danger: 'bg-[#FF6A6A] text-white hover:bg-[#FF8C8C] disabled:bg-[#FF6A6A]/50',
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <motion.button
      whileHover={!disabled && !isLoading && !prefersReducedMotion ? { scale: 1.02 } : {}}
      whileTap={!disabled && !isLoading && !prefersReducedMotion ? { scale: 0.98 } : {}}
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      disabled={disabled || isLoading}
      onClick={handleClick}
      {...props}
    >
      {/* Ripple effect */}
      {!prefersReducedMotion && ripples.map((ripple) => (
        <motion.span
          key={ripple.id}
          initial={{ scale: 0, opacity: 0.5 }}
          animate={{ scale: 4, opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="absolute w-5 h-5 bg-white rounded-full pointer-events-none"
          style={{
            left: ripple.x - 10,
            top: ripple.y - 10,
          }}
        />
      ))}
      
      {isLoading ? (
        <>
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Loading...</span>
        </>
      ) : (
        children
      )}
    </motion.button>
  );
};

export default Button;
