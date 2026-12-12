import Image from 'next/image';

const artwork = {
  marketing: {
    src: '/images/courses/social-media-marketing.webp',
    alt: 'Editorial collage of social media imagery, a portrait and engagement graphics',
  },
  etsy: {
    src: '/images/courses/etsy-experiment.webp',
    alt: 'Editorial collage of a small shop, handmade products and packaging',
  },
};

export function CourseArt({ id }: { id: keyof typeof artwork }) {
  const { src, alt } = artwork[id];

  return (
    <Image
      src={src}
      alt={alt}
      width={1600}
      height={1000}
      sizes="(min-width: 1080px) 506px, (min-width: 768px) calc(50vw - 34px), calc(100vw - 42px)"
      quality={90}
      className="block aspect-[16/10] w-full shrink-0 object-cover"
    />
  );
}
