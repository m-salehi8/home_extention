import { publicAsset } from '@/shared/assets'

/** Theme-specific ambient layers; visibility from CSS per `data-theme`. */
export function ThemeDecor() {
  return (
    <>
      <img
        className="desk-ornament-tide"
        src={publicAsset('themes/tide-engraving.svg')}
        alt=""
        aria-hidden
      />
      <div className="desk-ornament-slidecraft" aria-hidden />
      <div className="desk-bokeh-slidecraft" aria-hidden />
      <div className="desk-dune-aurora desk-dune-aurora-a" aria-hidden />
      <div className="desk-dune-aurora desk-dune-aurora-b" aria-hidden />
    </>
  )
}