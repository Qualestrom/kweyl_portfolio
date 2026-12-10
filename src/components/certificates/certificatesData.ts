export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  imageUrl: string;
  pdfUrl: string;
  verifyUrl: string;
}

export const FALLBACK_CERTIFICATES: CertificateItem[] = [
  {
    id: '1',
    title: 'CCNA: Switching, Routing, and Wireless',
    issuer: 'Cisco Networking Academy',
    date: '28 May 2025',
    imageUrl: '/assets/recovered/certificates/ccna_preview.webp',
    pdfUrl: '/assets/recovered/certificates/CCNA Switching Routing Wireless Essentials.pdf',
    verifyUrl: '',
  },
  {
    id: '2',
    title: 'Python Essentials 1',
    issuer: 'Cisco Networking Academy',
    date: '04 Aug 2026',
    imageUrl: '/assets/recovered/certificates/python_essentials_1_preview.webp',
    pdfUrl: '/assets/recovered/certificates/Python Essentials 1.pdf',
    verifyUrl: '',
  },
  {
    id: '3',
    title: 'Introduction to IoT and Digital Transformation',
    issuer: 'Cisco Networking Academy',
    date: '04 Aug 2026',
    imageUrl: '/assets/recovered/certificates/intro_iot_preview.webp',
    pdfUrl: '/assets/recovered/certificates/Introduction to IOT and Digital Transformation.pdf',
    verifyUrl: '',
  },
];
