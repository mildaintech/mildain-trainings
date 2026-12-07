'use client';

import { useEffect, useState } from 'react';
import DiwaliBanner from '../Promo/DiwaliBanner';
import NewYearBanner from '../Promo/NewYearBanner';
import XmasBanner from '../Promo/XmasBanner';
import DefaultBanner from '../Promo/DefaultBanner';

const OFFER_CACHE_KEY = 'active_promo_offer_v1';

export default function PromoBanner() {
  const [isVisible, setIsVisible] = useState(true);
  const [showBanner, setShowBanner] = useState(false);
  const [offer, setOffer] = useState<any>(null);

  useEffect(() => {
    try {
      const cached = sessionStorage.getItem(OFFER_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && !parsed.error) {
          setOffer(parsed);
          setShowBanner(true);
        }
      }
    } catch {}

    fetch('/api/coupons/active')
      .then(res => res.json())
      .then(data => {
        if (data && !data.error) {
          setOffer(data);
          setShowBanner(true);
          try {
            sessionStorage.setItem(OFFER_CACHE_KEY, JSON.stringify(data));
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  if (!isVisible || !offer) return null;

  switch (offer.themeType) {
    case 'diwali':
      return <DiwaliBanner offer={offer} showBanner={showBanner} setIsVisible={setIsVisible} />;
    case 'newyear':
      return <NewYearBanner offer={offer} showBanner={showBanner} setIsVisible={setIsVisible} />;
    case 'xmas':
      return <XmasBanner offer={offer} showBanner={showBanner} setIsVisible={setIsVisible} />;
    default:
      return <DefaultBanner offer={offer} showBanner={showBanner} setIsVisible={setIsVisible} />;
  }
}