export const COMPANY = {
  name: 'SM Corporation & IT Solution',
  shortName: 'SM Corporation',
  primaryTagline: 'Powering Progress. Connecting the Future.',
  secondaryTagline: 'Your Trusted Partner in Electrical & IT Solutions.',
  motto: 'Quality You Trust. Service You Deserve. Technology You Need.',
  partnerStatus: 'Authorized ABB Business Partner',
  address: '23/5 Zigatola, Dhaka-1209, Bangladesh',
  phone: '+880 1714 847154',
  phoneHref: 'tel:+8801714847154',
  email: 'skshanto940@gmail.com',
  emailHref: 'mailto:skshanto940@gmail.com',
  logoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_1.11.37_PM_61c9c7df.jpeg',
  profilePdfUrl: '/assets/aistudio/Your_Trusted_Partner_in_Electrical_028dde92.pdf',
  images: {
    abbFamily: '/assets/company/abb-breaker-family.jpg',
    abbMccb: '/assets/company/abb-mccb.jpg',
    industrialPanel: '/assets/company/industrial-panel.jpg',
    automationCabinet: '/assets/company/automation-cabinet.jpg',
    itServerRack: '/assets/company/it-server-rack.jpg',
    engineerDiagnostics: '/assets/company/engineer-diagnostics.jpg',
    fieldSupport: '/assets/company/field-support.jpg',
    partnership: '/assets/company/partnership.jpg',
  },
  identityRows: [
    { category: 'Company Name', description: 'SM Corporation & IT Solution' },
    { category: 'Business Category', description: 'Electrical, Industrial Automation & IT Solutions' },
    { category: 'Special Brand', description: 'ABB (Authorized Business Partner)' },
    { category: 'Business Coverage', description: 'Nationwide — Bangladesh' },
    { category: 'Core Commitment', description: 'Quality, Reliability & Customer Satisfaction' },
    { category: 'Service Approach', description: 'Professional Support & On-Call Service' },
    { category: 'Brand Positioning', description: 'Trusted Technology & Electrical Solutions Partner' },
  ],
  overview: [
    'SM Corporation & IT Solution is a dynamic and customer-focused business organization dedicated to providing comprehensive electrical products, industrial automation solutions, ABB electrical equipment, and advanced Information Technology (IT) services across Bangladesh.',
    'We specialize in supplying high-quality electrical products and delivering reliable technical solutions to meet the diverse requirements of industrial, commercial, institutional, and residential projects. Our business focuses on combining world-class technology, product excellence, professional expertise, and dependable customer service to create long-term value for our clients.',
    'As an authorized ABB business partner, we supply genuine ABB circuit breakers, Air Circuit Breakers (ACB), Vacuum Circuit Breakers (VCB), magnetic contactors, motor protection devices, switchgear, control components, and industrial automation products. Beyond electrical supply, we deliver practical IT infrastructure and networking solutions that improve operational efficiency.',
  ],
  promise:
    'Delivering trusted products, innovative solutions, and professional services that empower businesses, industries, and communities to move forward with confidence.',
  vision:
    'To become one of Bangladesh’s most trusted and leading providers of electrical, industrial automation, and IT solutions by delivering world-class products, innovative technologies, and exceptional customer service—contributing to a smarter, safer, and more sustainable future.',
  missionPoints: [
    {
      index: '01',
      title: 'Genuine Quality Products',
      detail: 'Supplying authentic ABB electrical products and trusted technology solutions.',
    },
    {
      index: '02',
      title: 'Customer Satisfaction',
      detail: 'Understanding customer requirements and delivering solutions that meet their needs.',
    },
    {
      index: '03',
      title: 'Nationwide Distribution',
      detail: 'Making quality electrical and IT products accessible across Bangladesh.',
    },
    {
      index: '04',
      title: 'Professional Services',
      detail: 'Providing technical assistance, consultation, and dependable after-sales support.',
    },
    {
      index: '05',
      title: 'Innovation & Technology',
      detail: 'Introducing modern electrical, automation, and IT solutions to support business growth.',
    },
    {
      index: '06',
      title: 'Long-Term Relationships',
      detail: 'Building lasting partnerships with customers, suppliers, and associates through honesty and transparency.',
    },
    {
      index: '07',
      title: 'Continuous Improvement',
      detail: 'Maintaining high standards of quality, efficiency, and service excellence.',
    },
  ],
  coreValues: [
    {
      title: 'Quality & Reliability',
      description: 'We prioritize genuine products, dependable solutions, and consistent quality.',
      image: '/assets/company/abb-mccb.jpg',
    },
    {
      title: 'Customer Satisfaction',
      description: 'Our customers are our priority. We strive to exceed their expectations.',
      image: '/assets/company/automation-cabinet.jpg',
    },
    {
      title: 'Innovation & Excellence',
      description: 'We embrace modern technology and innovative solutions.',
      image: '/assets/company/partnership.jpg',
    },
    {
      title: 'Integrity & Trust',
      description: 'We conduct our business with honesty, transparency, and responsibility.',
      image: '/assets/company/engineer-diagnostics.jpg',
    },
    {
      title: 'Commitment & Support',
      description: 'We provide professional assistance and reliable after-sales service.',
      image: '/assets/company/field-support.jpg',
    },
  ],
  businessAreas: [
    {
      number: '01',
      title: 'ABB Electrical Products',
      category: 'ABB Electrical' as const,
      description:
        'Supply of genuine ABB electrical equipment including MCB, MCCB, ACB, VCB, magnetic contactors, relays, switchgear, and motor protection devices.',
      image: '/assets/company/abb-breaker-family.jpg',
      highlights: 'Circuit Breakers · Switchgear · Motor Protection · Control Components',
    },
    {
      number: '02',
      title: 'Industrial Automation',
      category: 'Industrial Automation' as const,
      description:
        'Automation equipment, PLC control panels, VFD drive integration, HMI monitoring cabinets, and turnkey industrial electrical solutions.',
      image: '/assets/company/industrial-panel.jpg',
      highlights: 'PLC Systems · VFD Drives · Control Cabinets · Process Panels',
    },
    {
      number: '03',
      title: 'Information Technology Solutions',
      category: 'IT Solutions' as const,
      description:
        'IT infrastructure, enterprise networking, server rack deployments, structured cabling, computer hardware, and ongoing business IT support.',
      image: '/assets/company/it-server-rack.jpg',
      highlights: 'Networking · Servers · Structured Cabling · Business Hardware',
    },
    {
      number: '04',
      title: 'Technical Support & After-Sales',
      category: 'Switchgear & Panels' as const,
      description:
        'Professional product guidance, engineering diagnostics, on-call support, installation coordination, and customer-focused after-sales service.',
      image: '/assets/company/field-support.jpg',
      highlights: 'Diagnostics · Installation Coordination · On-Call Service',
    },
  ],
} as const;
