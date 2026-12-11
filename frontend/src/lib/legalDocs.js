export const LEGAL_DOCS = {
  privacy: {
    key: 'privacy',
    path: '/privacy-policy',
    badge: 'Legal · Privacy',
    title: 'Privacy Policy',
    pageTitle: 'Privacy Policy — Thumbly',
    metaDescription:
      'Read Thumbly’s Privacy Policy explaining zero browser storage, YouTube URL handling, aggregate usage metrics, and third-party services.',
    sections: [
      {
        heading: 'Information We Handle',
        body: 'Thumbly does not require account registration, sign-in, or personal profile information to preview or download YouTube thumbnails. Submitted YouTube URLs are processed solely to fetch publicly available thumbnail metadata and image sizes.',
      },
      {
        heading: 'No Browser Storage',
        body: 'Thumbly does not save any data in your browser’s localStorage or sessionStorage. Your recent searches (up to 5 links) exist only in temporary page memory while your tab is open and disappear automatically when you refresh or close the page.',
      },
      {
        heading: 'Aggregate Usage Metrics & Third-Party Services',
        body: 'We record anonymous, aggregate daily totals (page visits, thumbnail searches, and downloads) to monitor service health and improve performance. Thumbnail images and metadata are retrieved from YouTube public endpoints. If advertising partners such as Google AdSense are enabled on this site, those partners may use cookies in accordance with their own privacy policies.',
      },
      {
        heading: 'Your Choices',
        body: 'You may clear browser storage or disable third-party cookies through your browser settings at any time without blocking core thumbnail downloads.',
      },
    ],
  },
  terms: {
    key: 'terms',
    path: '/terms',
    badge: 'Legal · Terms',
    title: 'Terms of Service',
    pageTitle: 'Terms of Service — Thumbly',
    metaDescription:
      'Read Thumbly’s Terms of Service covering service scope, acceptable use, intellectual property rights, and availability disclaimers.',
    sections: [
      {
        heading: 'Service Scope',
        body: 'Thumbly is a free online utility that helps creators, designers, and researchers preview and download publicly accessible YouTube video thumbnails in JPG, PNG, WebP, or ZIP formats. Thumbly is an independent tool and is not affiliated with, endorsed by, or sponsored by YouTube or Google LLC.',
      },
      {
        heading: 'Acceptable Use & Intellectual Property',
        body: 'Downloading a thumbnail image does not grant copyright ownership or permission to reuse it commercially or publicly. All video thumbnails remain the intellectual property of their respective creators and rights holders. You are solely responsible for ensuring your use complies with applicable copyright laws and YouTube’s Terms of Service.',
      },
      {
        heading: 'Availability & Disclaimer',
        body: 'Thumbly is provided on an "as-is" and "as-available" basis without warranties of any kind. Available thumbnail resolutions depend entirely on what YouTube serves for a given public video.',
      },
    ],
  },
  dmca: {
    key: 'dmca',
    path: '/dmca',
    badge: 'Legal · Copyright',
    title: 'DMCA & Copyright Notice',
    pageTitle: 'DMCA & Copyright Notice — Thumbly',
    metaDescription:
      'Read Thumbly’s DMCA & Copyright Notice detailing no media hosting, creator copyright ownership, and official takedown steps.',
    sections: [
      {
        heading: 'No Media Hosting',
        body: 'Thumbly does not permanently host, archive, or re-publish YouTube videos or thumbnail image files on its servers. All thumbnail previews are fetched dynamically on demand from YouTube’s public image infrastructure.',
      },
      {
        heading: 'Copyright Ownership',
        body: 'All YouTube video titles, channel names, and thumbnail graphics belong exclusively to their original creators or copyright owners. Users must obtain permission or rely on applicable fair-use rights before republishing any downloaded artwork.',
      },
      {
        heading: 'Takedown Requests',
        body: 'Because thumbnail images originate directly from YouTube, removing or updating a thumbnail on YouTube automatically updates or removes it from Thumbly. Rights holders seeking removal of copyrighted YouTube media should submit a copyright takedown notice directly through YouTube’s official Copyright Management process. For concerns regarding site-authored blog articles on Thumbly, please contact the site administrator.',
      },
    ],
  },
}
