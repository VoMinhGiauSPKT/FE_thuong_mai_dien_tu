'use client';

import { Check, Copy, Share2 } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const SHARE_CHANNELS = [
  { key: 'facebook', label: 'Facebook', medium: 'social', color: '#1877F2' },
  { key: 'tiktok', label: 'TikTok', medium: 'social', color: '#0F172A' },
  { key: 'zalo', label: 'Zalo', medium: 'social', color: '#0068FF' },
  { key: 'instagram', label: 'Instagram', medium: 'social', color: '#E1306C' },
  { key: 'youtube', label: 'YouTube', medium: 'video', color: '#EF4444' },
  { key: 'google', label: 'Google Ads', medium: 'cpc', color: '#10B981' },
] as const;

export function EventUtmShareButton({ slug }: { slug: string }) {
  const [open, setOpen] = React.useState(false);
  const [campaign, setCampaign] = React.useState('');
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  function buildShareUrl(source: string, medium: string): string {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '';
    const params = new URLSearchParams({
      utm_source: source,
      utm_medium: medium,
    });
    const trimmedCampaign = campaign.trim();
    if (trimmedCampaign) {
      params.set('utm_campaign', trimmedCampaign);
    }
    return `${origin}/events/${encodeURIComponent(slug)}?${params.toString()}`;
  }

  async function handleCopy(source: string, medium: string, label: string) {
    const url = buildShareUrl(source, medium);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(source);
      toast.success(`Đã sao chép link chia sẻ ${label}`);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === source ? null : current));
      }, 1800);
    } catch {
      toast.error('Không thể sao chép tự động, vui lòng copy thủ công');
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button type="button" variant="outline" size="sm" />}>
        <Share2 className="size-4" />
        Link UTM
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Tạo link chia sẻ UTM</DialogTitle>
          <DialogDescription>
            Gắn sẵn mã nguồn để theo dõi lượt truy cập theo từng mạng xã hội
            trên Dashboard.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="utm-campaign-input">
              Tên chiến dịch (tùy chọn)
            </Label>
            <Input
              id="utm-campaign-input"
              value={campaign}
              onChange={(e) => setCampaign(e.target.value)}
              placeholder="VD: flash_sale_thang_12"
              maxLength={80}
            />
          </div>

          <div className="space-y-2">
            {SHARE_CHANNELS.map((channel) => {
              const url = buildShareUrl(channel.key, channel.medium);
              const isCopied = copiedKey === channel.key;

              return (
                <div
                  key={channel.key}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: channel.color }}
                      />
                      <span className="text-xs font-semibold text-foreground">
                        {channel.label}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                      {url}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant={isCopied ? 'secondary' : 'outline'}
                    size="xs"
                    onClick={() =>
                      void handleCopy(
                        channel.key,
                        channel.medium,
                        channel.label,
                      )
                    }
                  >
                    {isCopied ? (
                      <>
                        <Check className="size-3.5 text-emerald-600" />
                        Đã chép
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        Sao chép
                      </>
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
