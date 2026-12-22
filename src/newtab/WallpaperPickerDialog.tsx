import { WallpaperWidget } from '@/newtab/widgets'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { WallpaperId } from '@/shared/types'

export function WallpaperPickerDialog({
  open,
  onOpenChange,
  wallpaperId,
  onWallpaper,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  wallpaperId: WallpaperId
  onWallpaper: (id: WallpaperId) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="desk-settings-dialog wallpaper-picker-dialog max-h-[min(88vh,720px)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>پس‌زمینه</DialogTitle>
          <DialogDescription>یکی را انتخاب کن. تغییر همان لحظه روی صفحه دیده می‌شود.</DialogDescription>
        </DialogHeader>
        <WallpaperWidget embedded wallpaperId={wallpaperId} onChange={onWallpaper} hideTitle hideHint />
      </DialogContent>
    </Dialog>
  )
}
