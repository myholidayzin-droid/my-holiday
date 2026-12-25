import React, { useState } from 'react';
import { Award, ShieldCheck, CheckCircle2, Sparkles, X, ZoomIn, Calendar } from 'lucide-react';

interface AwardImageItem {
  id: string;
  src: string;
  title: string;
  caption: string;
}

const AWARD_IMAGES: AwardImageItem[] = [
  {
    id: 'combo',
    src: '/assets/images/awards/award-trophy-certificate.jpg',
    title: 'Karnataka Awards 2026 Trophy & Certificate',
    caption: 'National Excellence Council Trophy & Framed Certificate of Excellence presented to MY HOLIDAY'
  },
  {
    id: 'certificate',
    src: '/assets/images/awards/certificate-of-excellence.jpg',
    title: 'Certificate of Excellence (28/11/2026)',
    caption: 'Signed by Dr. T N Suresh Kumar (ISRO Space Scientist Retd.) & Mr. Vinaykumar Narayanaswamy (CEO)'
  },
  {
    id: 'trophy',
    src: '/assets/images/awards/karnataka-award-trophy.jpg',
    title: 'National Excellence Council Trophy',
    caption: 'Karnataka Excellence Award for Vacation Ownership & Holiday Membership Services'
  }
];

export const AwardsRecognition: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<AwardImageItem | null>(null);

  return (
    <section id="awards-recognition-section" className="py-16 sm:py-20 bg-gradient-to-b from-white via-amber-50/30 to-neutral-100 border-t border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-amber-100 text-amber-900 rounded-full text-xs font-bold uppercase tracking-wider border border-amber-300">
            <Award className="w-4 h-4 text-amber-700" />
            <span>National Recognition & Excellence</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
            Karnataka Excellence Award 2026
          </h2>

          <p className="text-sm sm:text-base text-neutral-600 font-light">
            Honored by the <strong className="text-neutral-900 font-semibold">National Excellence Council</strong> for redefining family holidays through guaranteed getaways, premium resort experiences, and flexible travel privileges.
          </p>
        </div>

        {/* Showcase Card */}
        <div className="mt-10 bg-white rounded-3xl border border-amber-200/80 shadow-xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Visual Gallery of Award & Certificate */}
            <div className="lg:col-span-7 p-5 sm:p-8 bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Main Featured Photo */}
                <button
                  type="button"
                  onClick={() => setSelectedImage(AWARD_IMAGES[0])}
                  className="sm:col-span-2 relative group rounded-2xl overflow-hidden border border-white/15 bg-black/30 aspect-[16/10] cursor-pointer text-left"
                >
                  <img
                    src={AWARD_IMAGES[0].src}
                    alt={AWARD_IMAGES[0].title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 opacity-90 group-hover:opacity-100">
                    <ZoomIn className="w-3.5 h-3.5 text-amber-300" />
                    <span>Click to Enlarge</span>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4">
                    <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                      Official Presentation · 28 Nov 2026
                    </div>
                    <div className="text-sm font-bold text-white mt-0.5">
                      {AWARD_IMAGES[0].title}
                    </div>
                  </div>
                </button>

                {/* Certificate Close-up */}
                <button
                  type="button"
                  onClick={() => setSelectedImage(AWARD_IMAGES[1])}
                  className="relative group rounded-2xl overflow-hidden border border-white/15 bg-black/30 aspect-[4/3] cursor-pointer text-left"
                >
                  <img
                    src={AWARD_IMAGES[1].src}
                    alt={AWARD_IMAGES[1].title}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                  <div className="absolute top-2.5 right-2.5 bg-black/60 text-white p-1.5 rounded-full">
                    <ZoomIn className="w-3.5 h-3.5 text-amber-300" />
                  </div>
                  <div className="absolute bottom-2.5 left-3 right-3">
                    <div className="text-xs font-bold text-white">Certificate of Excellence</div>
                    <div className="text-[10px] text-amber-200">NEC | KA | 2026 | 26</div>
                  </div>
                </button>

                {/* Trophy Close-up */}
                <button
                  type="button"
                  onClick={() => setSelectedImage(AWARD_IMAGES[2])}
                  className="relative group rounded-2xl overflow-hidden border border-white/15 bg-black/30 aspect-[4/3] cursor-pointer text-left"
                >
                  <img
                    src={AWARD_IMAGES[2].src}
                    alt={AWARD_IMAGES[2].title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                  <div className="absolute top-2.5 right-2.5 bg-black/60 text-white p-1.5 rounded-full">
                    <ZoomIn className="w-3.5 h-3.5 text-amber-300" />
                  </div>
                  <div className="absolute bottom-2.5 left-3 right-3">
                    <div className="text-xs font-bold text-white">Karnataka Awards 2026 Trophy</div>
                    <div className="text-[10px] text-amber-200">National Excellence Council</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Right: Official Citation & Verification Details */}
            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-[#15803D] text-xs font-bold border border-emerald-200">
                    <ShieldCheck className="w-4 h-4" />
                    Verified Awardee
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500">
                    <Calendar className="w-3.5 h-3.5 text-amber-600" />
                    Dated: 28/11/2026
                  </span>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
                    National Excellence Council · Certificate of Excellence
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-neutral-900 mt-1 leading-snug">
                    Karnataka Excellence Award for Vacation Ownership & Holiday Membership Services
                  </h3>
                </div>

                <blockquote className="p-4 rounded-xl bg-amber-50/70 border-l-4 border-amber-500 text-xs sm:text-sm text-neutral-700 italic leading-relaxed">
                  "Redefining Family Holidays Through Guaranteed Getaways, Premium Resort Experiences and Flexible Travel Privileges. Your exceptional contribution has set a benchmark of excellence."
                </blockquote>

                <div className="space-y-2 pt-1 text-xs text-neutral-700">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <span>
                      <strong>Conferred By:</strong> National Excellence Council (NEC | KA | 2026 | 26)
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <span>
                      <strong>Signatories:</strong> Dr. T N Suresh Kumar (ISRO Space Scientist Retd.) & Mr. Vinaykumar Narayanaswamy (CEO)
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <span>
                      <strong>Presented By:</strong> Arasu, Aura Media, Southern Mail & Pride India Awards
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 flex items-center justify-between gap-3">
                <div className="text-[11px] text-neutral-500 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Click any award photo to inspect full certificate</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedImage(AWARD_IMAGES[1])}
                  className="px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold transition-colors shrink-0 cursor-pointer"
                >
                  View Certificate
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl border border-neutral-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-[#0F172A] text-white flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold">{selectedImage.title}</h4>
                <p className="text-[11px] text-neutral-300">{selectedImage.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-neutral-950 flex items-center justify-center max-h-[78vh] overflow-hidden">
              <img
                src={selectedImage.src}
                alt={selectedImage.title}
                className="max-h-[78vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
