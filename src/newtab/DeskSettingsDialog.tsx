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
  paletteId,
  searchEngine,
  onTheme,
  onWallpaper,
  onPalette,
  onSearchEngine,
}: {
  desk?: Desk
  onDesk: (value: Desk) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  themeId: UiThemeId
  wallpaperId: WallpaperId
  paletteId: string
  searchEngine: SearchEngine
  onTheme: (id: UiThemeId) => void
  onWallpaper: (id: WallpaperId) => void
  onPalette: (id: string) => void
  onSearchEngine: (engine: SearchEngine) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="desk-settings-dialog max-h-[min(88vh,760px)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>تنظیمات شب‌تاب</DialogTitle>
          <DialogDescription>ظاهر، جست‌وجو و پشتیبان‌گیری از اطلاعاتت.</DialogDescription>
        </DialogHeader>
        <nav className="settings-jump" aria-label="بخش‌های تنظیمات">
          <a href="#settings-layout">چیدمان</a>
          <a href="#settings-theme">ظاهر</a>
          <a href="#settings-wallpaper">پس‌زمینه</a>
          <a href="#settings-search">جست‌وجو</a>
          <a href="#settings-backup">پشتیبان</a>
        </nav>
        <div className="desk-settings-sections">
          <Personalize desk={desk} onSave={onDesk} />
          <div id="settings-theme">
            <ThemePickerWidget embedded themeId={themeId} onChange={onTheme} />
          </div>
          <div id="settings-wallpaper">
            <WallpaperWidget
              embedded
              wallpaperId={wallpaperId}
              paletteId={paletteId}
              onChange={onWallpaper}
              onPalette={onPalette}
            />
          </div>
          <div id="settings-search">
            <SearchEngineSettings engine={searchEngine} onEngine={onSearchEngine} />
          </div>
          <Backup />
        </div>
      </DialogContent>
    </Dialog>
  )
}
