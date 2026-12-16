// Camera and controls share one layout contract, so neither can cover the other.
export const isWideInspection = () => matchMedia('(min-width:1100px) and (min-height:801px)').matches;

export function inspectionLayout(width: number, height: number, titleBottom: number, film = false, wide = width >= 1100 && height > 800) {
  const controlsWidth = wide ? (film ? 400 : 340) : Math.min(film ? 720 : 440, width - 32);
  const stageWidth = wide ? width - controlsWidth - 96 : width - 40;
  const top = Math.max(wide ? 150 : 130, titleBottom + 24);
  const stageHeight = wide ? Math.min(620, Math.max(420, height - top - 130)) : Math.min(520, Math.max(360, height * .58));
  return { wide, controlsWidth, stageWidth, stageHeight, top, centerX: wide ? 24 + stageWidth / 2 : width / 2 };
}
