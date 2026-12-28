'use client';

import {
  Calendar,
  CheckCircle2,
  Clock3,
  LayoutGrid,
  Loader2,
  MessageSquareWarning,
  RefreshCw,
  Reply,
  RotateCcw,
  Search,
  Tag,
  User,
} from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import {
  ComplaintImageBox,
  ComplaintRepliesSection,
  ComplaintStatusBadge,
  ComplaintTierBadges,
} from '@/components/shared/complaint-shared';
import { PaginationBar } from '@/components/shared/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { SessionExpiredError } from '@/lib/api';
import {
  DEFAULT_PAGE_SIZE,
  MAX_COMPLAINT_REPLY_LENGTH,
  SEARCH_DEBOUNCE_MS,
} from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import { categoriesService } from '@/services/categories.service';
import { complaintsService } from '@/services/complaints.service';
import type { Category } from '@/types/category';
import type {
  OrganizerComplaint,
  OrganizerComplaintHandlingFilter,
} from '@/types/complaint';

type HandlingTabValue = 'ALL' | OrganizerComplaintHandlingFilter;

const HANDLING_TABS: readonly {
  value: HandlingTabValue;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { value: 'ALL', label: 'Tất cả', icon: LayoutGrid },
  { value: 'pending', label: 'Chờ xử lý', icon: Clock3 },
  { value: 'resolved', label: 'Đã xử lý', icon: CheckCircle2 },
];

function OrganizerComplaintCard({
  complaint,
  onReplied,
}: {
  complaint: OrganizerComplaint;
  onReplied: () => void;
}) {
  const [replyOpen, setReplyOpen] = React.useState(false);
  const [replyText, setReplyText] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const replyInputId = `org-reply-${complaint.id}`;

  async function handleSubmitReply(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) {
      toast.error('Vui lòng nhập nội dung phản hồi cho khách hàng');
      return;
    }

    setSubmitting(true);
    try {
      const res = await complaintsService.replyOrganizerComplaint(complaint.id, {
        reply: trimmed,
      });
      toast.success(res.message);
      setReplyOpen(false);
      setReplyText('');
      onReplied();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể gửi phản hồi xử lý khiếu nại',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-3.5 p-4 sm:p-5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <User className="size-4 shrink-0 text-primary" />
                {complaint.complainer?.fullName ?? 'Người tham dự'}
              </span>
              <span className="text-xs text-muted-foreground">
                · {formatDateTime(complaint.createdAt)}
              </span>
            </div>

            {complaint.event ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {complaint.event.category ? (
                  <Badge variant="outline">
                    <Tag className="size-3 shrink-0" />
                    {complaint.event.category.name}
                  </Badge>
                ) : null}
                <Badge variant="outline" className="max-w-full">
                  <Calendar className="size-3 shrink-0" />
                  <span className="truncate" title={complaint.event.title}>
                    {complaint.event.title}
                  </span>
                </Badge>
              </div>
            ) : null}
          </div>

          <ComplaintStatusBadge target="ORGANIZER" status={complaint.status} />
        </div>

        <ComplaintTierBadges attendedTiers={complaint.attendedTiers} />

        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-foreground sm:text-base">
            {complaint.title}
          </h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
            {complaint.content}
          </p>
        </div>

        {complaint.imageUrl ? (
          <ComplaintImageBox imageUrl={complaint.imageUrl} />
        ) : null}

        {complaint.status === 'RESOLVED' ? (
          <ComplaintRepliesSection
            target="ORGANIZER"
            status={complaint.status}
            organizerReply={complaint.organizerReply}
            organizerRepliedAt={complaint.organizerRepliedAt}
            showPendingPlaceholder
            viewer="organizer"
          />
        ) : replyOpen ? (
          <form
            onSubmit={handleSubmitReply}
            className="space-y-3 rounded-lg border border-border bg-muted/20 p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={replyInputId} className="text-xs font-medium">
                Phản hồi xử lý cho khách hàng{' '}
                <span className="text-destructive">*</span>
              </Label>
              <span className="text-xs text-muted-foreground">
                {replyText.length}/{MAX_COMPLAINT_REPLY_LENGTH}
              </span>
            </div>

            <Textarea
              id={replyInputId}
              rows={3}
              value={replyText}
              disabled={submitting}
              maxLength={MAX_COMPLAINT_REPLY_LENGTH}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Ví dụ: BTC đã tiếp nhận, tiến hành đổi ghế mới và vệ sinh lại khu vực sự kiện..."
              className="bg-background"
            />

            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="bg-white hover:bg-muted"
                disabled={submitting}
                onClick={() => {
                  setReplyOpen(false);
                  setReplyText('');
                }}
              >
                Hủy
              </Button>
              <Button type="submit" size="sm" disabled={submitting}>
                {submitting ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : null}
                Gửi phản hồi &amp; Chốt xử lý
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex justify-end border-t border-border/60 pt-3">
            <Button
              type="button"
              size="sm"
              onClick={() => setReplyOpen(true)}
            >
              <Reply className="size-4" />
              Phản hồi xử lý
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function OrganizerComplaintsClient() {
  const [search, setSearch] = React.useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const [categoryId, setCategoryId] = React.useState<number | undefined>(
    undefined,
  );
  const [activeTab, setActiveTab] = React.useState<HandlingTabValue>('ALL');
  const [page, setPage] = React.useState(1);
  const [perPage, setPerPage] = React.useState(DEFAULT_PAGE_SIZE);
  const [reloadTick, setReloadTick] = React.useState(0);

  const [categories, setCategories] = React.useState<Category[]>([]);
  const [items, setItems] = React.useState<OrganizerComplaint[]>([]);
  const [meta, setMeta] = React.useState({
    total: 0,
    page: 1,
    perPage: DEFAULT_PAGE_SIZE,
    pageCount: 1,
  });
  const [loading, setLoading] = React.useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handlingStatus = activeTab === 'ALL' ? undefined : activeTab;

  React.useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        const list = await categoriesService.getPublicCategories();
        if (!ignore) {
          setCategories(list.filter((cat) => cat.isActive));
        }
      } catch {
        // Vẫn hiển thị danh sách ngay cả khi tải danh mục thất bại
      }
    }

    void loadCategories();

    return () => {
      ignore = true;
    };
  }, []);

  React.useEffect(() => {
    let ignore = false;

    async function loadComplaints() {
      setLoading(true);
      setError(null);
      try {
        const res = await complaintsService.getOrganizerComplaints({
          page,
          perPage,
          search: debouncedSearch || undefined,
          categoryId,
          handlingStatus,
        });
        if (!ignore) {
          setItems(res.data);
          setMeta(res.meta);
          setHasLoadedOnce(true);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách khiếu nại';
        setError(msg);
        toast.error(msg);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadComplaints();

    return () => {
      ignore = true;
    };
  }, [page, perPage, debouncedSearch, categoryId, handlingStatus, reloadTick]);

  const selectedCategoryLabel =
    categoryId !== undefined
      ? (categories.find((cat) => cat.id === categoryId)?.name ??
        `Danh mục #${categoryId}`)
      : 'Tất cả danh mục';

  const hasFilter = Boolean(
    debouncedSearch || categoryId !== undefined || activeTab !== 'ALL',
  );

  const resetAllFilters = () => {
    setSearch('');
    setCategoryId(undefined);
    setActiveTab('ALL');
    setPage(1);
  };

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <MessageSquareWarning className="size-5 shrink-0 text-primary" />
          Khiếu nại
        </h1>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm khách, sự kiện, nội dung..."
              className="pl-9"
            />
          </div>

          <Select
            value={categoryId !== undefined ? String(categoryId) : 'ALL'}
            onValueChange={(val) => {
              const resolved = val ?? 'ALL';
              setCategoryId(resolved === 'ALL' ? undefined : Number(resolved));
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-52">
              <SelectValue className="truncate">
                {selectedCategoryLabel}
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="ALL">Tất cả danh mục</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={String(cat.id)}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full sm:w-auto"
            disabled={loading}
            onClick={() => setReloadTick((prev) => prev + 1)}
          >
            <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
        </div>
      </div>

      {loading && !hasLoadedOnce ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <Tabs
            value={activeTab}
            onValueChange={(value) => {
              const matched = HANDLING_TABS.find((tab) => tab.value === value);
              if (matched) {
                setActiveTab(matched.value);
                setPage(1);
              }
            }}
          >
            <TabsList>
              {HANDLING_TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <TabsTrigger key={tab.value} value={tab.value}>
                    <Icon />
                    {tab.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>

          {error ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                <p className="text-sm font-medium text-destructive">{error}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setReloadTick((prev) => prev + 1)}
                >
                  <RotateCcw className="size-4" />
                  Thử lại
                </Button>
              </CardContent>
            </Card>
          ) : items.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center gap-2.5 py-12 text-center">
                <MessageSquareWarning className="size-9 text-muted-foreground/60" />
                <p className="text-sm font-semibold text-foreground">
                  {hasFilter
                    ? 'Không có khiếu nại nào khớp với bộ lọc'
                    : 'Chưa có khiếu nại nào gửi tới Nhà tổ chức'}
                </p>
                {hasFilter ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={resetAllFilters}
                  >
                    Xóa bộ lọc
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          ) : (
            <div
              className={
                loading
                  ? 'space-y-3 opacity-70 transition-opacity'
                  : 'space-y-3'
              }
            >
              {items.map((complaint) => (
                <OrganizerComplaintCard
                  key={`${complaint.id}-${complaint.status}-${complaint.updatedAt}`}
                  complaint={complaint}
                  onReplied={() => setReloadTick((prev) => prev + 1)}
                />
              ))}

              <PaginationBar
                page={meta.page}
                pageCount={meta.pageCount}
                total={meta.total}
                itemLabel="khiếu nại"
                loading={loading}
                alwaysShow
                perPage={perPage}
                onPerPageChange={(nextPerPage) => {
                  setPerPage(nextPerPage);
                  setPage(1);
                }}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
