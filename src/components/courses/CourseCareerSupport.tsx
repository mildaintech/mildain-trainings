// 'use client';

// import React, { useState, useEffect } from 'react';
// import { createPortal } from 'react-dom';
// import Image from 'next/image';
// import { Download } from 'lucide-react';
// import QuickInquiry from '@/components/shared/QuickInquiry';

// const BROCHURE_UNLOCK_KEY = 'mildain_brochure_unlocked';

// function toSeoSlug(value?: string): string {
//   return (value || '')
//     .toLowerCase()
//     .replace(/[^a-z0-9]+/g, '-')
//     .replace(/^-+|-+$/g, '');
// }

// function resolveMediaLabel(
//   alt?: string,
//   title?: string,
//   fallback?: string,
//   src?: string
// ): string {
//   const explicit = (alt || title || '').trim();
//   if (explicit) return explicit;
//   if (fallback && fallback.trim()) return fallback.trim();
//   if (src && !src.startsWith('data:')) {
//     const cleanPath = src.split('?')[0];
//     const filePart = cleanPath.split('/').pop() || '';
//     const baseName = filePart.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim();
//     if (baseName) return baseName;
//   }
//   return 'Mildain Trainings';
// }

// function resolveSafeImageSrc(src?: string, fallbackSlug?: string): string {
//   if (!src) return '';
//   if (src.startsWith('data:')) {
//     const slug = toSeoSlug(fallbackSlug) || 'career-support';
//     return `/uploads/${slug}.webp`;
//   }
//   return src;
// }

// function openPdfInNewTab(pdfUrl: string) {
//   if (!pdfUrl) return;

//   if (pdfUrl.startsWith('data:')) {
//     try {
//       const [meta, base64Data] = pdfUrl.split(',');
//       const mimeMatch = meta.match(/data:(.*?);/);
//       const mimeType = mimeMatch ? mimeMatch[1] : 'application/pdf';
//       const byteChars = atob(base64Data);
//       const byteNumbers = new Array(byteChars.length);
//       for (let i = 0; i < byteChars.length; i++) {
//         byteNumbers[i] = byteChars.charCodeAt(i);
//       }
//       const blob = new Blob([new Uint8Array(byteNumbers)], { type: mimeType });
//       const blobUrl = URL.createObjectURL(blob);
//       const opened = window.open(blobUrl, '_blank', 'noopener,noreferrer');
//       if (!opened) {
//         const link = document.createElement('a');
//         link.href = blobUrl;
//         link.target = '_blank';
//         link.rel = 'noopener noreferrer';
//         document.body.appendChild(link);
//         link.click();
//         document.body.removeChild(link);
//       }
//       setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
//       return;
//     } catch {}
//   }

//   const opened = window.open(pdfUrl, '_blank', 'noopener,noreferrer');
//   if (!opened) {
//     const link = document.createElement('a');
//     link.href = pdfUrl;
//     link.target = '_blank';
//     link.rel = 'noopener noreferrer';
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   }
// }

// export default function CourseCareerSupport({
//   course,
//   subcategoryData: initialSubcategoryData,
// }: {
//   course?: any;
//   subcategoryData?: any;
// }) {
//   const [mounted, setMounted] = useState(false);
//   const [fetchedSubcategoryData, setFetchedSubcategoryData] = useState<any>(null);
//   const [showBrochureModal, setShowBrochureModal] = useState(false);
//   const [brochureUnlocked, setBrochureUnlocked] = useState(false);

//   const hasServerSubcategory = initialSubcategoryData !== undefined;

//   useEffect(() => {
//     setMounted(true);
//     try {
//       if (window.localStorage.getItem(BROCHURE_UNLOCK_KEY) === '1') {
//         setBrochureUnlocked(true);
//       }
//     } catch {}
//   }, []);

//   useEffect(() => {
//     if (!showBrochureModal) return;

//     const prevOverflow = document.body.style.overflow;
//     document.body.style.overflow = 'hidden';

//     const handleKeyDown = (e: KeyboardEvent) => {
//       if (e.key === 'Escape') {
//         setShowBrochureModal(false);
//       }
//     };

//     window.addEventListener('keydown', handleKeyDown);
//     return () => {
//       document.body.style.overflow = prevOverflow;
//       window.removeEventListener('keydown', handleKeyDown);
//     };
//   }, [showBrochureModal]);

//   useEffect(() => {
//     if (hasServerSubcategory) return;
//     if (!course?.subcategory && !course?.slug) return;

//     let active = true;

//     fetch('/api/admin/subcategories')
//       .then((res) => res.json())
//       .then((data) => {
//         if (!active) return;
//         const subcategories = Array.isArray(data) ? data : data.data || [];
//         const subId =
//           typeof course.subcategory === 'string'
//             ? course.subcategory
//             : course.subcategory?._id || '';
//         const subTarget =
//           typeof course.subcategory === 'string'
//             ? course.subcategory.trim().toLowerCase()
//             : (course.subcategory?.name || '').trim().toLowerCase();
//         const slugTarget = (course.slug || '').trim().toLowerCase();

//         const matches = subcategories.filter((s: any) => {
//           const sName = (s.name || '').trim().toLowerCase();
//           const sSlug = (s.slug || '').trim().toLowerCase();
//           return (
//             (subTarget && (sName === subTarget || sSlug === subTarget)) ||
//             (subId && s._id === subId) ||
//             (slugTarget && (sSlug === slugTarget || sName === slugTarget))
//           );
//         });

//         const selectedSub =
//           matches.find(
//             (s: any) =>
//               (Array.isArray(s.careerSupportItems) && s.careerSupportItems.length > 0) ||
//               Boolean(s.careerSupportTitle?.trim()) ||
//               Boolean(s.careerSupportDescription?.trim())
//           ) ||
//           matches[0] ||
//           null;

//         setFetchedSubcategoryData(selectedSub);
//       })
//       .catch(() => {});

//     return () => {
//       active = false;
//     };
//   }, [hasServerSubcategory, course?.subcategory, course?.slug]);

//   if (!course) return null;

//   const subcategoryData = hasServerSubcategory ? initialSubcategoryData : fetchedSubcategoryData;

//   const supportItems =
//     Array.isArray(subcategoryData?.careerSupportItems) && subcategoryData.careerSupportItems.length > 0
//       ? subcategoryData.careerSupportItems
//       : course.careerSupportItems || [];

//   const title = subcategoryData?.careerSupportTitle?.trim() || course.careerSupportTitle || '';
//   const description =
//     subcategoryData?.careerSupportDescription?.trim() || course.careerSupportDescription || '';
//   const pdfUrl =
//     subcategoryData?.careerSupportBrochurePdf || course.careerSupportBrochurePdf || '';

//   const rawBgImage =
//     subcategoryData?.careerSupportBgImage ||
//     course.careerSupportBgImage ||
//     'https://plus.unsplash.com/premium_photo-1658506712625-62e671f7de91?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D';
//   const bgImage = resolveSafeImageSrc(rawBgImage, `${course.slug || title}-career-support-bg`);
//   const bgLabel = resolveMediaLabel(
//     subcategoryData?.careerSupportBgImageAlt || course.careerSupportBgImageAlt,
//     subcategoryData?.careerSupportBgImageTitle || course.careerSupportBgImageTitle,
//     `${title || course.title || 'Career Support'} Background`,
//     bgImage
//   );

//   if (!title && !description && supportItems.length === 0) return null;

//   const openBrochureTab = () => {
//     if (!pdfUrl) {
//       alert('Brochure PDF is not available.');
//       return;
//     }
//     openPdfInNewTab(pdfUrl);
//   };

//   const handleDownloadClick = (e: React.MouseEvent) => {
//     e.preventDefault();

//     if (!pdfUrl) {
//       alert('Brochure PDF is not available.');
//       return;
//     }

//     if (brochureUnlocked) {
//       openBrochureTab();
//       return;
//     }

//     setShowBrochureModal(true);
//   };

//   return (
//     <div className="w-full bg-background py-12 lg:py-20">
//       <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16">
//         <h2 className="mb-8">Career Support</h2>

//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
//           <div className="bg-btn-gradient rounded-xl p-8 md:p-12 text-primary-foreground relative overflow-hidden flex flex-col justify-between min-h-[400px] shadow-lg">
//             {bgImage && (
//               <div className="absolute inset-0 z-0">
//                 <Image
//                   src={bgImage}
//                   alt={bgLabel}
//                   title={bgLabel}
//                   fill
//                   unoptimized={bgImage.startsWith('/uploads/') || bgImage.startsWith('http')}
//                   className="object-cover opacity-90 mix-blend-normal"
//                 />
//               </div>
//             )}

//             <div className="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/90 to-primary/95 z-0" />

//             <div className="relative z-10 space-y-6">
//               <h3 className="text-primary-foreground font-bold leading-tight mb-0">{title}</h3>
//               <p className="text-primary-foreground/90 text-[17px] md:text-[18px] leading-relaxed whitespace-pre-wrap mb-0">
//                 {description}
//               </p>
//             </div>

//             <div className="relative z-10 pt-8 mt-auto">
//               <button
//                 type="button"
//                 onClick={handleDownloadClick}
//                 className="relative overflow-hidden group bg-background hover:bg-background/90 text-foreground font-bold px-6 py-3.5 rounded-md flex items-center justify-center gap-2 transition-all w-max shadow-md cursor-pointer"
//               >
//                 <span className="relative z-10 flex items-center gap-2">
//                   <Download size={18} strokeWidth={2.5} />
//                   <span>Download Brochure</span>
//                 </span>
//                 <span className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
//               </button>
//             </div>
//           </div>

//           {supportItems.length > 0 && (
//             <div className="flex flex-col justify-center gap-4 md:gap-6">
//               {supportItems.map((item: any, idx: number) => {
//                 const itemSrc = resolveSafeImageSrc(
//                   item.image,
//                   item.imageAlt || item.imageTitle || item.title || `career-support-${idx + 1}`
//                 );
//                 const itemLabel = resolveMediaLabel(
//                   item.imageAlt,
//                   item.imageTitle,
//                   item.title || 'Career Support Item',
//                   itemSrc
//                 );

//                 return (
//                   <div key={idx} className="flex items-center gap-5 md:gap-6">
//                     <div className="relative w-[120px] md:w-[140px] h-[70px] md:h-[80px] rounded-lg overflow-hidden shrink-0 bg-muted shadow-sm flex items-center justify-center">
//                       {itemSrc ? (
//                         <Image
//                           src={itemSrc}
//                           alt={itemLabel}
//                           title={itemLabel}
//                           fill
//                           unoptimized={itemSrc.startsWith('/uploads/') || itemSrc.startsWith('http')}
//                           className="object-cover"
//                         />
//                       ) : (
//                         <span className="text-muted-foreground text-xs">No Image</span>
//                       )}
//                     </div>
//                     <span className="text-[17px] md:text-[19px] font-medium text-foreground">
//                       {item.title}
//                     </span>
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </div>
//       </div>

//       {mounted &&
//         showBrochureModal &&
//         createPortal(
//           <div
//             className="fixed inset-0 z-[9999] flex items-start justify-center pt-14 sm:items-center sm:pt-4 bg-white/15 dark:bg-black/45 backdrop-blur-[2px] p-4 overflow-y-auto"
//             onClick={() => setShowBrochureModal(false)}
//           >
//             <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
//               <QuickInquiry
//                 title="Download Career Support Brochure"
//                 subtitle="Fill in your details below to view and download the brochure immediately."
//                 submitLabel="Submit & View Brochure"
//                 inquiryType={course.title ? `${course.title} - Brochure Download` : 'Brochure Download'}
//                 source="Career Support Brochure Modal"
//                 courseName={course.title || ''}
//                 onClose={() => setShowBrochureModal(false)}
//                 onSuccess={() => {
//                   setBrochureUnlocked(true);
//                   try {
//                     window.localStorage.setItem(BROCHURE_UNLOCK_KEY, '1');
//                   } catch {}
//                   setShowBrochureModal(false);
//                   openBrochureTab();
//                 }}
//               />
//             </div>
//           </div>,
//           document.body
//         )}
//     </div>
//   );
// }

'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { Download } from 'lucide-react';
import QuickInquiry from '@/components/shared/QuickInquiry';

const BROCHURE_UNLOCK_KEY = 'mildain_brochure_unlocked';

function toSeoSlug(value?: string): string {
  return (value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildBrochureFilename(courseTitle?: string, courseSlug?: string, pdfUrl?: string): string {
  const baseSlug = toSeoSlug(courseSlug || courseTitle) || 'mildain-program';
  let ext = 'pdf';

  if (pdfUrl?.startsWith('data:')) {
    const mimeMatch = pdfUrl.match(/data:([^;]+);/);
    const mime = (mimeMatch?.[1] || '').toLowerCase();
    if (mime.includes('pdf')) ext = 'pdf';
    else if (mime.includes('msword') || mime.includes('wordprocessingml')) ext = 'docx';
  } else if (pdfUrl) {
    const clean = pdfUrl.split('?')[0];
    const extMatch = clean.match(/\.([a-z0-9]+)$/i);
    if (extMatch?.[1]) ext = extMatch[1].toLowerCase();
  }

  return `${baseSlug}-career-support-brochure.${ext}`;
}

function resolveMediaLabel(
  alt?: string,
  title?: string,
  fallback?: string,
  src?: string
): string {
  const explicit = (alt || title || '').trim();
  if (explicit) return explicit;
  if (fallback && fallback.trim()) return fallback.trim();
  if (src && !src.startsWith('data:')) {
    const cleanPath = src.split('?')[0];
    const filePart = cleanPath.split('/').pop() || '';
    const baseName = filePart.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim();
    if (baseName) return baseName;
  }
  return 'Mildain Trainings';
}

function resolveSafeImageSrc(src?: string): string {
  if (!src) return '';
  return src.trim();
}

function openOrDownloadBrochure(pdfUrl: string, filename: string) {
  if (!pdfUrl) return;

  if (pdfUrl.startsWith('data:')) {
    try {
      const [meta, base64Data] = pdfUrl.split(',');
      const mimeMatch = meta.match(/data:(.*?);/);
      const mimeType = mimeMatch ? mimeMatch[1] : 'application/pdf';
      const byteChars = atob(base64Data);
      const byteNumbers = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteNumbers[i] = byteChars.charCodeAt(i);
      }
      const blob = new Blob([new Uint8Array(byteNumbers)], { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.open(blobUrl, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      return;
    } catch {}
  }

  const opened = window.open(pdfUrl, '_blank', 'noopener,noreferrer');
  if (!opened) {
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = filename;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export default function CourseCareerSupport({
  course,
  subcategoryData: initialSubcategoryData,
}: {
  course?: any;
  subcategoryData?: any;
}) {
  const [mounted, setMounted] = useState(false);
  const [fetchedSubcategoryData, setFetchedSubcategoryData] = useState<any>(null);
  const [showBrochureModal, setShowBrochureModal] = useState(false);
  const [brochureUnlocked, setBrochureUnlocked] = useState(false);

  const hasServerSubcategory = initialSubcategoryData !== undefined;

  useEffect(() => {
    setMounted(true);
    try {
      if (window.localStorage.getItem(BROCHURE_UNLOCK_KEY) === '1') {
        setBrochureUnlocked(true);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!showBrochureModal) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowBrochureModal(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showBrochureModal]);

  useEffect(() => {
    if (hasServerSubcategory) return;
    if (!course?.subcategory && !course?.slug) return;

    let active = true;

    fetch('/api/admin/subcategories')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const subcategories = Array.isArray(data) ? data : data.data || [];
        const subId =
          typeof course.subcategory === 'string'
            ? course.subcategory
            : course.subcategory?._id || '';
        const subTarget =
          typeof course.subcategory === 'string'
            ? course.subcategory.trim().toLowerCase()
            : (course.subcategory?.name || '').trim().toLowerCase();
        const slugTarget = (course.slug || '').trim().toLowerCase();

        const matches = subcategories.filter((s: any) => {
          const sName = (s.name || '').trim().toLowerCase();
          const sSlug = (s.slug || '').trim().toLowerCase();
          return (
            (subTarget && (sName === subTarget || sSlug === subTarget)) ||
            (subId && s._id === subId) ||
            (slugTarget && (sSlug === slugTarget || sName === slugTarget))
          );
        });

        const selectedSub =
          matches.find(
            (s: any) =>
              (Array.isArray(s.careerSupportItems) && s.careerSupportItems.length > 0) ||
              Boolean(s.careerSupportTitle?.trim()) ||
              Boolean(s.careerSupportDescription?.trim())
          ) ||
          matches[0] ||
          null;

        setFetchedSubcategoryData(selectedSub);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [hasServerSubcategory, course?.subcategory, course?.slug]);

  if (!course) return null;

  const subcategoryData = hasServerSubcategory ? initialSubcategoryData : fetchedSubcategoryData;

  const supportItems =
    Array.isArray(subcategoryData?.careerSupportItems) && subcategoryData.careerSupportItems.length > 0
      ? subcategoryData.careerSupportItems
      : course.careerSupportItems || [];

  const title = subcategoryData?.careerSupportTitle?.trim() || course.careerSupportTitle || '';
  const description =
    subcategoryData?.careerSupportDescription?.trim() || course.careerSupportDescription || '';
  const pdfUrl =
    subcategoryData?.careerSupportBrochurePdf || course.careerSupportBrochurePdf || '';

  const brochureFilename = buildBrochureFilename(course.title, course.slug, pdfUrl);

  const rawBgImage =
    subcategoryData?.careerSupportBgImage ||
    course.careerSupportBgImage ||
    'https://plus.unsplash.com/premium_photo-1658506712625-62e671f7de91?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D';
  const bgImage = resolveSafeImageSrc(rawBgImage);
  const bgLabel = resolveMediaLabel(
    subcategoryData?.careerSupportBgImageAlt || course.careerSupportBgImageAlt,
    subcategoryData?.careerSupportBgImageTitle || course.careerSupportBgImageTitle,
    `${title || course.title || 'Career Support'} Background`,
    bgImage
  );

  if (!title && !description && supportItems.length === 0) return null;

  const openBrochureTab = () => {
    if (!pdfUrl) {
      alert('Brochure PDF is not available.');
      return;
    }
    openOrDownloadBrochure(pdfUrl, brochureFilename);
  };

  const handleDownloadClick = (e: React.MouseEvent) => {
    e.preventDefault();

    if (!pdfUrl) {
      alert('Brochure PDF is not available.');
      return;
    }

    if (brochureUnlocked) {
      openBrochureTab();
      return;
    }

    setShowBrochureModal(true);
  };

  return (
    <div className="w-full bg-background py-12 lg:py-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16">
        <h2 className="mb-8">Career Support</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          <div className="bg-btn-gradient rounded-xl p-8 md:p-12 text-primary-foreground relative overflow-hidden flex flex-col justify-between min-h-[400px] shadow-lg">
            {bgImage && (
              <div className="absolute inset-0 z-0">
                <Image
                  src={bgImage}
                  alt={bgLabel}
                  title={bgLabel}
                  fill
                  unoptimized={
                    bgImage.startsWith('data:') ||
                    bgImage.startsWith('/uploads/') ||
                    bgImage.startsWith('http')
                  }
                  className="object-cover opacity-90 mix-blend-normal"
                />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/90 to-primary/95 z-0" />

            <div className="relative z-10 space-y-6">
              <h3 className="text-primary-foreground font-bold leading-tight mb-0">{title}</h3>
              <p className="text-primary-foreground/90 text-[17px] md:text-[18px] leading-relaxed whitespace-pre-wrap mb-0">
                {description}
              </p>
            </div>

            <div className="relative z-10 pt-8 mt-auto">
              <button
                type="button"
                onClick={handleDownloadClick}
                className="relative overflow-hidden group bg-background hover:bg-background/90 text-foreground font-bold px-6 py-3.5 rounded-md flex items-center justify-center gap-2 transition-all w-max shadow-md cursor-pointer"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <Download size={18} strokeWidth={2.5} />
                  <span>Download Brochure</span>
                </span>
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
              </button>
            </div>
          </div>

          {supportItems.length > 0 && (
            <div className="flex flex-col justify-center gap-4 md:gap-6">
              {supportItems.map((item: any, idx: number) => {
                const itemSrc = resolveSafeImageSrc(item.image);
                const itemLabel = resolveMediaLabel(
                  item.imageAlt,
                  item.imageTitle,
                  item.title || 'Career Support Item',
                  itemSrc
                );

                return (
                  <div key={idx} className="flex items-center gap-5 md:gap-6">
                    <div className="relative w-[120px] md:w-[140px] h-[70px] md:h-[80px] rounded-lg overflow-hidden shrink-0 bg-muted shadow-sm flex items-center justify-center">
                      {itemSrc ? (
                        <Image
                          src={itemSrc}
                          alt={itemLabel}
                          title={itemLabel}
                          fill
                          unoptimized={
                            itemSrc.startsWith('data:') ||
                            itemSrc.startsWith('/uploads/') ||
                            itemSrc.startsWith('http')
                          }
                          className="object-cover"
                        />
                      ) : (
                        <span className="text-muted-foreground text-xs">No Image</span>
                      )}
                    </div>
                    <span className="text-[17px] md:text-[19px] font-medium text-foreground">
                      {item.title}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {mounted &&
        showBrochureModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-start justify-center pt-14 sm:items-center sm:pt-4 bg-white/15 dark:bg-black/45 backdrop-blur-[2px] p-4 overflow-y-auto"
            onClick={() => setShowBrochureModal(false)}
          >
            <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
              <QuickInquiry
                title="Download Career Support Brochure"
                subtitle="Fill in your details below to view and download the brochure immediately."
                submitLabel="Submit & View Brochure"
                inquiryType={course.title ? `${course.title} - Brochure Download` : 'Brochure Download'}
                source="Career Support Brochure Modal"
                courseName={course.title || ''}
                onClose={() => setShowBrochureModal(false)}
                onSuccess={() => {
                  setBrochureUnlocked(true);
                  try {
                    window.localStorage.setItem(BROCHURE_UNLOCK_KEY, '1');
                  } catch {}
                  setShowBrochureModal(false);
                  openBrochureTab();
                }}
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}