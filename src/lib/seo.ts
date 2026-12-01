export function updatePageSeo(params: {
  title: string;
  description: string;
  ogImage?: string;
  jsonLd?: Record<string, unknown>;
}) {
  document.title = params.title;

  const setMeta = (selector: string, attr: string, key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', params.description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', params.title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', params.description);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', params.title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', params.description);

  if (params.ogImage) {
    const absImage = params.ogImage.startsWith('http')
      ? params.ogImage
      : `${window.location.origin}${params.ogImage}`;
    setMeta('meta[property="og:image"]', 'property', 'og:image', absImage);
  }

  if (params.jsonLd) {
    let script = document.getElementById('dynamic-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'dynamic-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(params.jsonLd);
  }
}
