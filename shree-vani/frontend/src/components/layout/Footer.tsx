import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, ExternalLink, MapPin } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer
      aria-labelledby="footer-heading"
      className="mt-20 bg-warm-light dark:bg-softfill-dark border-t-2 border-borderfriendly dark:border-borderfriendly-dark py-10 text-ink dark:text-ink-dark"
    >
      <h2 id="footer-heading" className="sr-only">
        Project and institutional information
      </h2>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
          {/* Column 1: Academic & Institution */}
          <div className="space-y-3">
            <h3 className="font-fraunces text-lg font-bold flex items-center gap-2 text-ink dark:text-ink-dark">
              <BookOpen className="w-5 h-5 text-peepal-500" aria-hidden="true" />
              Academic community project
            </h3>
            <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-light">
              <strong>Department of AI &amp; Machine Learning</strong><br />
              Navkis College of Engineering, Hassan – 573201<br />
              Visvesvaraya Technological University (VTU)<br />
              Course: Community Project (1BCP308) | Academic Year: 2026–2027<br />
              <strong>Project Guide:</strong> Ms. T. R. Usha, Assistant Professor
            </p>
          </div>

          {/* Column 2: Links & References */}
          <div className="space-y-3">
            <h3 className="font-fraunces text-lg font-bold flex items-center gap-2 text-ink dark:text-ink-dark">
              <ExternalLink className="w-5 h-5 text-peepal-500" aria-hidden="true" />
              Resources &amp; references
            </h3>
            <ul className="text-sm space-y-1.5 text-ink-muted dark:text-ink-light">
              <li>
                <Link to="/about" className="font-semibold text-peepal-500 hover:text-peepal-700 dark:text-peepal-100">
                  About this project
                </Link>
              </li>
              <li>
                <a
                  href="https://www.w3.org/WAI/WCAG22/quickref/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink inline-flex items-center gap-1"
                >
                  WCAG 2.2 Quick Reference
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://guidelines.india.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink inline-flex items-center gap-1"
                >
                  GIGW 3.0 Guidelines
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://legislative.gov.in/actsofparliamentfromtheyear/rights-persons-disabilities-act-2016"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink inline-flex items-center gap-1"
                >
                  RPwD Act 2016
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-borderfriendly dark:border-borderfriendly-dark flex flex-col sm:flex-row items-center justify-between text-sm text-ink-muted dark:text-ink-light gap-4">
          <p>
            © 2026–2027 Digital Accessibility and Evaluation of Public Websites.
          </p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-peepal-500" aria-hidden="true" />
              Hassan, Karnataka
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
