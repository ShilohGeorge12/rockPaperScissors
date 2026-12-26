interface ImageCaptionProps {
  src: string;
  caption: string;
  color: 'border-accent-rock' | 'border-accent-paper' | 'border-accent-scissors';
}

export function ImageCaption({ src, caption, color }: ImageCaptionProps) {
  return (
    <div className='flex flex-col items-center justify-center gap-4'>
      <div className={`${color} border-[20px] rounded-[50%] p-6 bg-white/80`}>
        <img src={src} title={caption} alt={caption} className='w-14' />
      </div>
      <p className='text-base' style={{ color: 'var(--text-primary)' }}>{caption}</p>
    </div>
  );
}
