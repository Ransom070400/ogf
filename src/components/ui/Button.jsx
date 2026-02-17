import { motion } from 'framer-motion';
import { classNames } from '@/utils/helpers';

const variants = {
  primary: 'bg-accent text-surface-0 font-semibold shadow-glow hover:shadow-glow-lg',
  secondary: 'glass glass-hover text-txt-1',
  ghost: 'text-txt-2 hover:text-txt-1 hover:bg-white/[0.04]',
  danger: 'bg-danger/10 text-danger border border-danger/20 hover:bg-danger/20',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3.5 text-base rounded-2xl gap-2.5',
};

export default function Button({
  children, variant = 'primary', size = 'md', icon, iconRight,
  className = '', disabled, loading, ...props
}) {
  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.02 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      disabled={disabled || loading}
      className={classNames(
        'inline-flex items-center justify-center font-body font-medium transition-all duration-200 cursor-pointer',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current/20 border-t-current rounded-full animate-spin" />
      ) : icon ? icon : null}
      {children}
      {iconRight && !loading ? iconRight : null}
    </motion.button>
  );
}
