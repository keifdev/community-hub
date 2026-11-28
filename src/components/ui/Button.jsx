export default function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const baseStyles = 'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 cursor-pointer border border-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0'
  const variants = {
    primary: 'bg-accent text-[#10261F] shadow-sm hover:bg-accent-light hover:-translate-y-0.5',
    accent: 'bg-white/15 text-white ring-1 ring-white/15 hover:bg-white/25',
    success: 'bg-emerald-500 text-white hover:bg-emerald-400',
    danger: 'bg-rose-500 text-white hover:bg-rose-400',
    outline: 'bg-white/5 text-white border-white/20 hover:bg-white/10',
  }
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  }
  return (
    <button className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  )
}