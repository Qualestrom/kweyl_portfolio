import React from 'react';
import { motion } from 'framer-motion';
import CertificatesCarousel from '../components/CertificatesCarousel';

interface CertificationsSectionProps {
  isAdmin?: boolean;
}

export default function CertificationsSection({ isAdmin }: CertificationsSectionProps) {
  return (
    <section className="section-viewport" id="certifications-section">
      <div className="section-content max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-10 lg:py-8 my-auto flex flex-col justify-center items-center">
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
