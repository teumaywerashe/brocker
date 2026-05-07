interface MapEmbedProps {
  latitude: number;
  longitude: number;
  title?: string;
}

export default function MapEmbed({ latitude, longitude, title }: MapEmbedProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;

  if (!apiKey) {
    return (
      <div className="w-full h-64 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 text-sm">
        Map unavailable (no API key configured)
      </div>
    );
  }

  const src = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${latitude},${longitude}&zoom=15`;

  return (
    <iframe
      title={title ?? 'Property location'}
      src={src}
      width="100%"
      height="300"
      className="rounded-xl border border-gray-200"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  );
}
