import { EXPERIENCES, PROFILE, SITE_META, SOCIAL_LINKS, TECH_STACK } from '../data/portfolio';

/** Data terstruktur schema.org untuk mesin pencari, disusun dari data yang tampil di halaman. */
export function buildSiteSchema(siteUrl: string) {
  const currentJob = EXPERIENCES.find((item) => item.current);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}#website`,
        name: SITE_META.siteName,
        url: siteUrl,
        inLanguage: SITE_META.lang,
      },
      {
        '@type': 'ProfilePage',
        isPartOf: { '@id': `${siteUrl}#website` },
        url: siteUrl,
        inLanguage: SITE_META.lang,
        mainEntity: {
          '@type': 'Person',
          '@id': `${siteUrl}#person`,
          name: PROFILE.name,
          alternateName: PROFILE.nickname,
          url: siteUrl,
          description: PROFILE.bioParagraphs[0],
          jobTitle: currentJob?.role,
          worksFor: currentJob && { '@type': 'Organization', name: currentJob.company },
          address: { '@type': 'PostalAddress', ...PROFILE.address },
          knowsAbout: TECH_STACK,
          sameAs: SOCIAL_LINKS.filter((link) => link.external).map((link) => link.href),
        },
      },
    ],
  };
}
