export default function GoogleMapEmbed({ address, title = 'Margey Labs Office Location' }) {
  const safeQuery = encodeURIComponent((address || '').replace(/!/g, ''));
  const embedSrc = `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${safeQuery}!6i16`;

  return (
    <iframe
      title={title}
      src={embedSrc}
      style={{ border: 0, width: '100%', height: '100%', minHeight: 'inherit', display: 'block' }}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  );
}
