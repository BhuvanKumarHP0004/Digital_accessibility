import React from "react";
import { Shield, BookOpen, Users, MapPin } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer
      aria-labelledby="footer-heading"
      className="mt-20 bg-softfill dark:bg-softfill-dark border-t-2 border-borderfriendly dark:border-borderfriendly-dark py-12 text-ink dark:text-ink-dark"
    >
      <h2 id="footer-heading" className="sr-only">
        Project and Institutional Information
      </h2>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          {/* Column 1: Academic & Institution */}
          <div className="space-y-3">
            <h3 className="font-fraunces text-xl font-bold flex items-center gap-2 text-ink dark:text-ink-dark">
              <BookOpen className="w-5 h-5 text-peepal-500" aria-hidden="true" />
              Academic Community Project
            </h3>
            <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-light">
              <strong>Department of Artificial Intelligence & Machine Learning</strong><br />
              Navkis College of Engineering, Hassan – 573201<br />
              Visvesvaraya Technological University (VTU)<br />
              Course: Community Project (1BCP308) | Academic Year: 2026–2027<br />
              <strong>Project Guide:</strong> Ms. T. R. Usha, Assistant Professor
            </p>
          </div>

          {/* Column 2: Student Project Team */}
          <div className="space-y-3">
            <h3 className="font-fraunces text-xl font-bold flex items-center gap-2 text-ink dark:text-ink-dark">
              <Users className="w-5 h-5 text-peepal-500" aria-hidden="true" />
              Development Team
            </h3>
            <ul className="text-sm space-y-1.5 text-ink-muted dark:text-ink-light font-medium">
              <li>• Bhuvan Kumar H P (4YG25AI011)</li>
              <li>• Kushal Gowda M (4YG25AI029)</li>
              <li>• Vishwas H R (4YG25AI060)</li>
              <li>• Vismay Gowda (4YG25AI061)</li>
            </ul>
          </div>

          {/* Column 3: Legal Mandates & Civic Ethics */}
          <div className="space-y-3">
            <h3 className="font-fraunces text-xl font-bold flex items-center gap-2 text-ink dark:text-ink-dark">
              <Shield className="w-5 h-5 text-peepal-500" aria-hidden="true" />
              Civic Rights & Privacy Policy
            </h3>
            <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-light">
              Compliant with <strong>RPwD Act 2016 Sections 42 & 46</strong>, 
              <strong> Constitution of India Article 21</strong>, and 
              <strong> GIGW 3.0 / WCAG 2.2 AA</strong> standards.
              All on-device interactions actively mask Aadhaar numbers and OTPs before processing.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-borderfriendly dark:border-borderfriendly-dark flex flex-col sm:flex-row items-center justify-between text-sm text-ink-muted dark:text-ink-light gap-4">
          <p>
            © 2026–2027 Digital Accessibility and Evaluation of Public Websites. Universal Design for Civic Inclusion.
          </p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-peepal-500" aria-hidden="true" />
              Hassan, Karnataka
            </span>
            <span className="font-medium">Deterministic Scoring: score-v1</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
