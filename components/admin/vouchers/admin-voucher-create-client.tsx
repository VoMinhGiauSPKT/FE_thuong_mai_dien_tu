'use client';

import * as React from 'react';
import {
  VoucherForm,
  type SimpleEventOption,
} from '@/components/shared/voucher-form';
import { categoriesService } from '@/services/categories.service';
import { eventsService } from '@/services/events.service';
import type { Category } from '@/types/category';

export function AdminVoucherCreateClient() {
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [events, setEvents] = React.useState<SimpleEventOption[]>([]);

  React.useEffect(() => {
    let ignore = false;
    void Promise.all([
      categoriesService.getPublicCategories(),
      eventsService.getAdminEvents({ page: 1, perPage: 100 }),
    ])
      .then(([cats, evRes]) => {
        if (!ignore) {
          setCategories(cats);
          setEvents(evRes.data.map((ev) => ({ id: ev.id, title: ev.title })));
        }
      })
      .catch(() => {
        // Non-blocking
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <VoucherForm
      mode="PLATFORM"
      backHref="/admin/vouchers"
      platformEvents={events}
      categories={categories}
    />
  );
}
