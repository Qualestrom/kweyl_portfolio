import React from 'react';
import { motion } from 'framer-motion';
import CertificatesCarousel from '../components/CertificatesCarousel';

interface CertificationsSectionProps {
  isAdmin?: boolean;
}

export default function CertificationsSection({ isAdmin }: CertificationsSectionProps) {
  return (
    <section className="section-viewport overflow-y-auto lg:overflow-hidden" id="certifications-section">
      <div className="section-content w-full min-h-full flex flex-col justify-start lg:justify-center items-center px-4 sm:px-8 lg:pl-[190px] xl:pl-[240px] lg:pr-8 xl:pr-14 max-w-[1480px] pt-8 sm:pt-14 pb-24 sm:pb-28 lg:py-0 my-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full my-auto"
        >
          <CertificatesCarousel isAdmin={isAdmin} />
        </motion.div>
      </div>
    </section>
  );
}
