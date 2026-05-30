import { WishlistStatus, type WishlistItem } from '@finmind/shared-types';
import { MoreVertical, CheckCircle, Pencil, Archive, XCircle, Trash2, Clock } from 'lucide-react';
import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover/popover';
import { cn } from '@/lib/cn';
import { useCountdown } from '@/hooks/use-countdown';
import { Button } from '@/components/ui/button/button';
import { Input } from '@/components/ui/input/input';

interface WishlistRowProps {
  item: WishlistItem;
  isActiveTab: boolean;
  onUpdateStatus: (id: string, status: WishlistStatus) => void;
  onDelete: (id: string) => void;
  onEditSave?: (id: string, data: { title: string; price: number }) => void;
}

export function WishlistRow({ item, isActiveTab, onUpdateStatus, onDelete, onEditSave }: WishlistRowProps) {
  const { hours, minutes, seconds, isExpired } = useCountdown(item.coolingOffExpiresAt);
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(item.title);
  const [editPrice, setEditPrice] = useState(item.price);

  const isInactive =
    item.status === WishlistStatus.COMPLETED ||
    item.status === WishlistStatus.CANCELED ||
    item.status === WishlistStatus.ARCHIVED;

  const canComplete =
    (item.status === WishlistStatus.ACTIVE_AVAILABLE ||
      (item.status === WishlistStatus.ACTIVE_COOLING && isExpired)) &&
    isActiveTab;

  const formatTime = (h: number, m: number, s: number) => {
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleAction = (action: () => void) => {
    setIsOpen(false);
    action();
  };

  const getStatusBadge = () => {
    if (item.status === WishlistStatus.ACTIVE_COOLING && !isExpired) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-sky-50 text-sky-600 whitespace-nowrap min-w-[140px] justify-center">
          Unlocks in: {formatTime(hours, minutes, seconds)}
        </span>
      );
    }
    if (
      item.status === WishlistStatus.ACTIVE_AVAILABLE ||
      (item.status === WishlistStatus.ACTIVE_COOLING && isExpired)
    ) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-50 text-emerald-600 whitespace-nowrap min-w-[140px] justify-center">
          Ready to Buy
        </span>
      );
    }
    if (item.status === WishlistStatus.COMPLETED) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-50 text-green-700 whitespace-nowrap min-w-[140px] justify-center">
          Completed
        </span>
      );
    }
    if (item.status === WishlistStatus.CANCELED) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-amber-50 text-amber-700 whitespace-nowrap min-w-[140px] justify-center">
          Canceled
        </span>
      );
    }
    if (item.status === WishlistStatus.ARCHIVED) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-slate-100 text-slate-600 whitespace-nowrap min-w-[140px] justify-center">
          Archived
        </span>
      );
    }
    return null;
  };

  if (isEditing) {
    return (
      <div className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-white rounded-2xl border border-blue-200 shadow-sm gap-4">
        <div className="flex-1 flex flex-col md:flex-row gap-3 w-full">
          <div className="flex-1 flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500">Item Name</label>
            <Input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full bg-slate-50 border-slate-200"
              placeholder="Item name"
            />
          </div>
          <div className="w-full md:w-36 flex flex-col gap-1.5 relative">
            <label className="text-xs font-semibold text-slate-500">Price</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">₴</span>
              <Input
                type="number"
                step="0.01"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                className="w-full pl-7 bg-slate-50 border-slate-200"
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-row gap-2 w-full md:w-auto md:self-end">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setIsEditing(false);
              setEditTitle(item.title);
              setEditPrice(item.price);
            }}
            className="flex-1 md:flex-initial shrink-0 rounded-xl h-11"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!editTitle.trim() || !editPrice || parseFloat(editPrice) <= 0}
            onClick={() => {
              onEditSave?.(item.id, {
                title: editTitle,
                price: parseFloat(editPrice),
              });
              setIsEditing(false);
            }}
            className="flex-1 md:flex-initial shrink-0 bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-11 px-6"
          >
            Save
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative flex flex-col md:flex-row md:items-center justify-between p-5 md:p-4 bg-white rounded-2xl border border-slate-200 shadow-sm gap-4 transition-opacity',
        isInactive && 'opacity-60'
      )}
    >
      <div className="flex-1 min-w-0 pr-8 md:pr-0">
        <h3 className="text-slate-900 font-semibold md:font-medium truncate text-lg">{item.title}</h3>
        <p className="text-slate-500 text-sm mt-1">₴{item.price}</p>
      </div>

      <div className="flex flex-row flex-wrap items-center gap-2 md:gap-3">
        {/* Time Value Badge */}
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs md:text-sm font-medium bg-blue-50 text-blue-600 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 md:w-4 md:h-4 mr-1.5" />
          {item.hoursRequired} hours of work
        </span>

        {/* Countdown / Status Badge */}
        {getStatusBadge()}

        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <button className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors md:static md:ml-2">
              <MoreVertical className="w-5 h-5" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-48 p-1">
            <div className="flex flex-col gap-1">
              <button
                onClick={() => handleAction(() => onUpdateStatus(item.id, WishlistStatus.COMPLETED))}
                disabled={!canComplete}
                className="flex items-center w-full px-3 py-2 text-sm text-left text-slate-700 hover:bg-slate-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" />
                Mark as complete
              </button>

              <button
                onClick={() => handleAction(() => setIsEditing(true))}
                disabled={isInactive}
                className="flex items-center w-full px-3 py-2 text-sm text-left text-slate-700 hover:bg-slate-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Pencil className="w-4 h-4 mr-2" />
                Edit
              </button>

              <button
                onClick={() => handleAction(() => onUpdateStatus(item.id, WishlistStatus.ARCHIVED))}
                disabled={item.status === WishlistStatus.ARCHIVED}
                className="flex items-center w-full px-3 py-2 text-sm text-left text-slate-700 hover:bg-slate-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Archive className="w-4 h-4 mr-2" />
                Archive
              </button>

              <button
                onClick={() => handleAction(() => onUpdateStatus(item.id, WishlistStatus.CANCELED))}
                disabled={isInactive}
                className="flex items-center w-full px-3 py-2 text-sm text-left text-slate-700 hover:bg-slate-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <XCircle className="w-4 h-4 mr-2 text-amber-500" />
                Cancel
              </button>
              
              <div className="h-px bg-slate-100 my-1" />

              <button
                onClick={() => handleAction(() => onDelete(item.id))}
                className="flex items-center w-full px-3 py-2 text-sm text-left text-red-600 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
