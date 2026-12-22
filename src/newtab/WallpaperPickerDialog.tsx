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
  paletteId,
  onWallpaper,
  onPalette,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  wallpaperId: WallpaperId
  paletteId: string
  onWallpaper: (id: WallpaperId) => void
  onPalette: (id: string) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="desk-settings-dialog wallpaper-picker-dialog max-h-[min(92vh,820px)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>پس‌زمینه و رنگ</DialogTitle>
          <DialogDescription>
            عکس را انتخاب کن؛ رنگ‌های همان پس‌زمینه همان لحظه روی صفحه دیده می‌شوند.
          </DialogDescription>
        </DialogHeader>
        <WallpaperWidget
          embedded
          wallpaperId={wallpaperId}
          paletteId={paletteId}
          onChange={onWallpaper}
          onPalette={onPalette}
          hideTitle
          hideHint
        />
      </DialogContent>
    </Dialog>
  )
}
