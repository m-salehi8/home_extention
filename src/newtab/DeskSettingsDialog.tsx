import { Personalize } from './Personalize'
import type { Desk } from '@/shared/desk'
import { Backup } from './Backup'
import { ThemePickerWidget, WallpaperWidget, SearchEngineSettings } from '@/newtab/widgets'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { UiThemeId } from '@/shared/themes'
import type { SearchEngine, WallpaperId } from '@/shared/types'

export function DeskSettingsDialog({
  desk,
  onDesk,
  open,
  onOpenChange,
  themeId,
  wallpaperId,
  searchEngine,
  onTheme,
  onWallpaper,
  onSearchEngine,
}: {
  desk?: Desk
  onDesk: (value: Desk) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  themeId: UiThemeId
  wallpaperId: WallpaperId
  searchEngine: SearchEngine
  onTheme: (id: UiThemeId) => void
  onWallpaper: (id: WallpaperId) => void
  onSearchEngine: (engine: SearchEngine) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="desk-settings-dialog max-h-[min(88vh,720px)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>تنظیمات شب‌تاب</DialogTitle>
          <DialogDescription>ظاهر، جست‌وجو و پشتیبان‌گیری از اطلاعاتت.</DialogDescription>
        </DialogHeader>
        <div className="desk-settings-sections">
          <Personalize desk={desk} onSave={onDesk} />
          <ThemePickerWidget embedded themeId={themeId} onChange={onTheme} />
          <WallpaperWidget embedded wallpaperId={wallpaperId} onChange={onWallpaper} />
          <SearchEngineSettings engine={searchEngine} onEngine={onSearchEngine} />
          <Backup />
        </div>
      </DialogContent>
    </Dialog>
  )
}
